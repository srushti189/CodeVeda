import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

const STAGE_OPTIONS = [
  "Herb Collection",
  "Collector",
  "Processor",
  "Manufacturer",
  "Quality Testing",
  "Distributor",
  "Retailer"
];

export default function ManufacturerDashboard() {
  const [products, setProducts] = useState([]);
  const [showRegister, setShowRegister] = useState(false);
  const [showStageForm, setShowStageForm] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const [productForm, setProductForm] = useState({
    productId: "",
    productName: "",
    batch: "",
    expiry: "",
    farmerName: "",
    farmerLocation: "",
    farmerLat: "",
    farmerLng: "",
    ingredients: [{ name: "", source: "", purity: "", farmId: "" }]
  });

  const [stageForm, setStageForm] = useState({
    stageName: "",
    location: "",
    handlerName: ""
  });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const fetchMyProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products/my", { headers });
      setProducts(res.data.products || []);
    } catch (err) {
      console.error(err);
    }
  };

  const showMessage = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const registerProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://localhost:5000/api/products/register",
        {
          ...productForm,
          farmerLat: parseFloat(productForm.farmerLat) || 22.3039,
          farmerLng: parseFloat(productForm.farmerLng) || 70.8022
        },
        { headers }
      );
      showMessage("Product registered successfully!");
      setShowRegister(false);
      setProductForm({
        productId: "",
        productName: "",
        batch: "",
        expiry: "",
        farmerName: "",
        farmerLocation: "",
        farmerLat: "",
        farmerLng: "",
        ingredients: [{ name: "", source: "", purity: "", farmId: "" }]
      });
      fetchMyProducts();
    } catch (err) {
      showMessage(err.response?.data?.error || "Failed to register", "error");
    }
  };

  const addStage = async (productId) => {
    if (!stageForm.stageName || !stageForm.location || !stageForm.handlerName) {
      showMessage("Please fill all stage fields", "error");
      return;
    }
    try {
      await axios.post(
        `http://localhost:5000/api/products/${productId}/stage`,
        stageForm,
        { headers }
      );
      showMessage("Stage added successfully!");
      setShowStageForm(null);
      setStageForm({ stageName: "", location: "", handlerName: "" });
      fetchMyProducts();
    } catch (err) {
      showMessage(err.response?.data?.error || "Failed to add stage", "error");
    }
  };

  const addIngredient = () => {
    setProductForm({
      ...productForm,
      ingredients: [
        ...productForm.ingredients,
        { name: "", source: "", purity: "", farmId: "" }
      ]
    });
  };

  const updateIngredient = (index, field, value) => {
    const updated = [...productForm.ingredients];
    updated[index][field] = value;
    setProductForm({ ...productForm, ingredients: updated });
  };

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ── Header ── */}
      <div className="bg-blue-800 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">🏭 Manufacturer Dashboard</h1>
          <p className="text-blue-300 text-sm">{user.companyName || user.name}</p>
        </div>
        <button
          onClick={logout}
          className="bg-red-500 px-4 py-2 rounded-lg text-sm hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      {/* ── Stats ── */}
      <div className="p-6 grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-blue-700">{products.length}</p>
          <p className="text-gray-500 text-sm">My Products</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-green-700">
            {products.reduce((acc, p) => acc + p.stages.length, 0)}
          </p>
          <p className="text-gray-500 text-sm">Total Stages</p>
        </div>
      </div>

      <div className="px-6">

        {/* ── Message ── */}
        {message.text && (
          <div
            className={`px-4 py-3 rounded-xl mb-4 ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border border-green-300"
                : "bg-red-50 text-red-700 border border-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* ── Register Button ── */}
        <button
          onClick={() => setShowRegister(!showRegister)}
          className="w-full bg-blue-700 text-white font-bold py-3 rounded-xl mb-4 hover:bg-blue-800"
        >
          {showRegister ? "✕ Close Form" : "+ Register New Product"}
        </button>

        {/* ── Register Product Form ── */}
        {showRegister && (
          <div className="bg-white rounded-xl p-6 shadow mb-6">
            <h3 className="font-bold text-blue-800 text-lg mb-4">
              Register New Product
            </h3>
            <form onSubmit={registerProduct} className="space-y-3">

              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600">
                    Product ID *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. AYUR-001"
                    value={productForm.productId}
                    onChange={(e) =>
                      setProductForm({ ...productForm, productId: e.target.value })
                    }
                    required
                    className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ashwagandha Gold"
                    value={productForm.productName}
                    onChange={(e) =>
                      setProductForm({ ...productForm, productName: e.target.value })
                    }
                    required
                    className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">
                    Batch Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. BT-2024-001"
                    value={productForm.batch}
                    onChange={(e) =>
                      setProductForm({ ...productForm, batch: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2026-12"
                    value={productForm.expiry}
                    onChange={(e) =>
                      setProductForm({ ...productForm, expiry: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Farmer Info */}
              <div className="border-t pt-3">
                <p className="text-xs font-semibold text-gray-600 mb-2">
                  Farmer Information
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Farmer Name"
                    value={productForm.farmerName}
                    onChange={(e) =>
                      setProductForm({ ...productForm, farmerName: e.target.value })
                    }
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Farmer Location"
                    value={productForm.farmerLocation}
                    onChange={(e) =>
                      setProductForm({ ...productForm, farmerLocation: e.target.value })
                    }
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Latitude (e.g. 22.3039)"
                    value={productForm.farmerLat}
                    onChange={(e) =>
                      setProductForm({ ...productForm, farmerLat: e.target.value })
                    }
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Longitude (e.g. 70.8022)"
                    value={productForm.farmerLng}
                    onChange={(e) =>
                      setProductForm({ ...productForm, farmerLng: e.target.value })
                    }
                    className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Ingredients */}
              <div className="border-t pt-3">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs font-semibold text-gray-600">Ingredients</p>
                  <button
                    type="button"
                    onClick={addIngredient}
                    className="text-blue-600 text-xs underline"
                  >
                    + Add More
                  </button>
                </div>
                {productForm.ingredients.map((ing, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Ingredient Name"
                      value={ing.name}
                      onChange={(e) => updateIngredient(i, "name", e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Source Location"
                      value={ing.source}
                      onChange={(e) => updateIngredient(i, "source", e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Purity % (e.g. 98%)"
                      value={ing.purity}
                      onChange={(e) => updateIngredient(i, "purity", e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Farm ID"
                      value={ing.farmId}
                      onChange={(e) => updateIngredient(i, "farmId", e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-700 text-white py-3 rounded-xl hover:bg-blue-800 font-semibold"
                >
                  ✓ Register on Blockchain
                </button>
                <button
                  type="button"
                  onClick={() => setShowRegister(false)}
                  className="px-6 bg-gray-200 rounded-xl hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── Products List ── */}
        <div className="space-y-4 mb-10">
          {products.length === 0 && !showRegister && (
            <div className="bg-white rounded-xl p-8 text-center text-gray-400">
              <p className="text-4xl mb-3">📦</p>
              <p>No products yet.</p>
              <p className="text-sm">Register your first product above.</p>
            </div>
          )}

          {products.map((product) => (
            <div key={product._id} className="bg-white rounded-xl p-5 shadow">

              {/* Product Header */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-blue-800 text-lg">
                    {product.productName}
                  </h3>
                  <p className="text-xs text-gray-400">ID: {product.productId}</p>
                  <p className="text-xs text-gray-400">
                    Batch: {product.batch} | Expiry: {product.expiry}
                  </p>
                </div>

                {/* QR Code */}
                <div className="text-center ml-3">
                  <QRCodeSVG
                    value={`http://localhost:5173/product/${product.productId}`}
                    size={75}
                  />
                  <p className="text-xs text-gray-400 mt-1">Scan QR</p>
                </div>
              </div>

              {/* Stages */}
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-500 mb-2">
                  SUPPLY CHAIN STAGES ({product.stages.length})
                </p>

                {product.stages.length === 0 && (
                  <p className="text-xs text-gray-400 italic">
                    No stages added yet
                  </p>
                )}

                <div className="space-y-2">
                  {product.stages.map((stage, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 bg-gray-50 rounded-lg p-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold flex-shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-xs text-gray-700">
                          {stage.stageName}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {stage.location} — {stage.handlerName}
                        </p>
                      </div>
                      <span className="text-xs text-green-600 flex-shrink-0">
                        ✓
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Stage Form */}
              {showStageForm === product.productId ? (
                <div className="border-2 border-blue-200 rounded-xl p-4 bg-blue-50">
                  <p className="font-semibold text-blue-800 text-sm mb-3">
                    Add New Stage
                  </p>
                  <div className="space-y-2">
                    <select
                      value={stageForm.stageName}
                      onChange={(e) =>
                        setStageForm({ ...stageForm, stageName: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="">Select Stage Type</option>
                      {STAGE_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Location (e.g. Bangalore, Karnataka)"
                      value={stageForm.location}
                      onChange={(e) =>
                        setStageForm({ ...stageForm, location: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Handler Name / Company"
                      value={stageForm.handlerName}
                      onChange={(e) =>
                        setStageForm({ ...stageForm, handlerName: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => addStage(product.productId)}
                        className="flex-1 bg-green-700 text-white py-2 rounded-lg hover:bg-green-800 text-sm font-semibold"
                      >
                        ✓ Add to Blockchain
                      </button>
                      <button
                        onClick={() => setShowStageForm(null)}
                        className="px-4 bg-gray-200 rounded-lg hover:bg-gray-300 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowStageForm(product.productId);
                      setStageForm({ stageName: "", location: "", handlerName: "" });
                    }}
                    className="flex-1 border-2 border-blue-700 text-blue-700 py-2 rounded-xl hover:bg-blue-50 text-sm font-semibold"
                  >
                    + Add Stage
                  </button>
                  <button
                    onClick={() =>
                      window.open(`/product/${product.productId}`, "_blank")
                    }
                    className="px-4 border-2 border-green-600 text-green-600 rounded-xl hover:bg-green-50 text-sm"
                  >
                    View
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}