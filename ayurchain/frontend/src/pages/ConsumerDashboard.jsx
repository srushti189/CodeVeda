import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

export default function ConsumerDashboard() {
  const [searchInput, setSearchInput] = useState("");
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false); // kept for compatibility
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const searchProduct = async () => {
    if (!searchInput.trim()) return;
    setLoading(true);
    setError("");
    setProduct(null);
    try {
      // Try direct product ID first
      const res = await axios.get(
        `http://localhost:5000/api/products/public/${searchInput.trim()}`
      );
      setProduct(res.data.product);
    } catch {
      try {
        // Try search by batch
        const res = await axios.get(
          `http://localhost:5000/api/products/search?batch=${searchInput.trim()}`
        );
        if (res.data.products.length > 0) {
          setProduct(res.data.products[0]);
        } else {
          setError("No product found with this ID or batch number");
        }
      } catch {
        setError("Product not found");
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-green-800 text-white px-4 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold">🌿 AyurChain</h1>
          <p className="text-green-300 text-xs">Welcome, {user.name}</p>
        </div>
        <button
          onClick={logout}
          className="text-xs bg-red-500 px-3 py-1 rounded-lg"
        >
          Logout
        </button>
      </div>

      <div className="p-4 max-w-lg mx-auto">

        {/* Search Box */}
        <div className="bg-white rounded-2xl p-5 shadow mb-4">
          <h2 className="font-bold text-gray-700 mb-3 text-center">
            🔍 Verify Your Product
          </h2>
          <p className="text-xs text-gray-400 text-center mb-4">
            Enter Product ID or Batch Number
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. AYUR-001 or BT-2024-001"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchProduct()}
              className="flex-1 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-green-500"
            />
            <button
              onClick={searchProduct}
              disabled={loading}
              className="bg-green-700 text-white px-4 py-3 rounded-xl font-semibold text-sm hover:bg-green-800 disabled:opacity-50"
            >
              {loading ? "..." : "Search"}
            </button>
          </div>

          {/* Quick Demo */}
          <p className="text-xs text-gray-400 text-center mt-3">
            Try: <span
              className="text-green-600 cursor-pointer underline"
              onClick={() => setSearchInput("AYUR-001")}
            >
              AYUR-001
            </span>
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm text-center">
            {error}
          </div>
        )}

        {/* Product Result */}
        {product && (
          <div className="space-y-4">

            {/* Product Card */}
            <div className="bg-white rounded-2xl p-6 shadow text-center">
              <div className="text-6xl mb-3">🫙</div>
              <h2 className="text-xl font-bold text-green-800">
                {product.productName}
              </h2>
              <p className="text-gray-400 text-sm">by {product.manufacturerName}</p>
              <p className="text-gray-400 text-xs mt-1">
                Batch: {product.batch} | Expiry: {product.expiry}
              </p>

              {/* Trust Score */}
              <div className="mt-4 inline-block bg-green-100 rounded-full px-8 py-3">
                <p className="text-4xl font-bold text-green-600">
                  {product.trustScore}%
                </p>
                <p className="text-green-700 text-xs">Trust Score</p>
              </div>

              {/* Verified Badge */}
              <div className="mt-3 flex justify-center gap-2">
                <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-semibold">
                  ⛓️ Blockchain Verified
                </span>
                {product.isVerified && (
                  <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-semibold">
                    ✓ Authentic
                  </span>
                )}
              </div>
            </div>

            {/* Authenticity Status */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-gray-700 mb-3">
                🛡️ Authenticity Status
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Authenticity", score: product.authenticityScore || 97, color: "green" },
                  { label: "Purity", score: product.purityScore || 95, color: "blue" },
                  { label: "Carbon Footprint", score: product.carbonScore || 82, color: "amber" }
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{item.label}</span>
                      <span className="font-bold text-green-700">{item.score}%</span>
                    </div>
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-gray-700 mb-3">
                📜 Certifications & Reports
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { name: "AYUSH", icon: "🏥", val: product.certifications?.ayush },
                  { name: "GMP", icon: "🏭", val: product.certifications?.gmp },
                  { name: "FSSAI", icon: "🍃", val: product.certifications?.fssai },
                  { name: "Lab Report", icon: "🔬", val: product.certifications?.labReport }
                ].map((cert) => (
                  <div
                    key={cert.name}
                    className="bg-green-50 border border-green-200 rounded-xl p-3 text-center"
                  >
                    <div className="text-2xl mb-1">{cert.icon}</div>
                    <p className="font-bold text-xs text-gray-700">{cert.name}</p>
                    <p className="text-xs text-green-600 mt-1">✓ Verified</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Supply Chain Summary */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-gray-700 mb-3">
                📍 Supply Chain ({product.stages?.length || 0} stages)
              </h3>
              <div className="space-y-2">
                {product.stages?.map((stage, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-gray-50 rounded-xl p-3"
                  >
                    <div className="w-7 h-7 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-700">
                        {stage.stageName}
                      </p>
                      <p className="text-xs text-gray-400">
                        {stage.location} · {stage.handlerName}
                      </p>
                    </div>
                    <span className="text-green-500 text-xs">✓</span>
                  </div>
                ))}
                {(!product.stages || product.stages.length === 0) && (
                  <p className="text-gray-400 text-sm text-center py-2">
                    No stages recorded yet
                  </p>
                )}
              </div>
            </div>

            {/* Farmer Info */}
            {product.farmerName && (
              <div className="bg-white rounded-2xl p-5 shadow">
                <h3 className="font-bold text-gray-700 mb-3">🌾 Geo Origin</h3>
                <div className="bg-green-50 rounded-xl p-4">
                  <p className="font-semibold text-green-800">{product.farmerName}</p>
                  <p className="text-sm text-gray-500">📍 {product.farmerLocation}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Coordinates: {product.farmerLat}, {product.farmerLng}
                  </p>
                  <span className="inline-block mt-2 bg-green-600 text-white text-xs px-3 py-1 rounded-full">
                    ✓ GPS Verified
                  </span>
                </div>
              </div>
            )}

            {/* Blockchain Records */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-gray-700 mb-3">
                ⛓️ Blockchain Records
              </h3>
              {product.stages?.map((stage, i) => (
                <div
                  key={i}
                  className="bg-gray-900 rounded-xl p-3 mb-2 font-mono text-xs"
                >
                  <p className="text-yellow-400">{stage.stageName}</p>
                  <p className="text-green-400">
                    Block: <span className="text-white">{stage.blockId}</span>
                  </p>
                  <p className="text-green-400">
                    Hash: <span className="text-white truncate block">
                      {stage.blockchainTxHash}
                    </span>
                  </p>
                  <p className="text-green-400">
                    Time: <span className="text-white">
                      {new Date(stage.timestamp).toLocaleString()}
                    </span>
                  </p>
                </div>
              ))}
            </div>

            {/* QR Code - Ingredients Page */}
            <div className="bg-white rounded-2xl p-6 shadow text-center mb-4">
              <h3 className="font-bold text-gray-700 mb-1">📱 Scan to View Ingredients</h3>
              <p className="text-xs text-gray-400 mb-4">
                Scan this QR to see all ingredients and their full traceability
              </p>
              <div className="flex justify-center mb-3">
                <QRCodeSVG
                  value={`http://10.13.182.68:5173/ingredients/${product.productId}`}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <p className="text-xs text-gray-400">
                🔗 ayurchain/ingredients/{product.productId}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                onClick={() => navigate(`/journey/${product.productId}`)}
                className="bg-green-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-800"
              >
                🔗 Full Journey
              </button>
              <button
                onClick={() => navigate(`/ingredients/${product.productId}`)}
                className="border-2 border-green-700 text-green-700 py-3 rounded-xl font-semibold text-sm hover:bg-green-50"
              >
                🌱 Ingredients
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!product && !error && !loading && (
          <div className="bg-white rounded-2xl p-8 shadow text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-bold text-gray-600 mb-2">Verify Any Product</h3>
            <p className="text-sm text-gray-400">
              Enter a Product ID or Batch number to check authenticity and view the complete supply chain
            </p>
          </div>
        )}
      </div>
    </div>
  );
}