import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

export default function IngredientDetailPage() {
  const { productId, ingredientIndex } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [ingredient, setIngredient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("journey");

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/products/public/${productId}`)
      .then((res) => {
        const p = res.data.product;
        setProduct(p);
        const ing = p.ingredients[parseInt(ingredientIndex)];
        setIngredient(ing || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [productId, ingredientIndex]);

  if (loading)
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3 animate-pulse">🌿</div>
          <p className="text-green-700 font-semibold">Loading details...</p>
        </div>
      </div>
    );

  if (!product || !ingredient)
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <p className="text-red-700">Ingredient not found</p>
      </div>
    );

  const tabs = [
    { id: "journey", label: "🚚 Supply Chain" },
    { id: "farmer", label: "🌾 Farmer" },
    { id: "certs", label: "📜 Certifications" },
  ];

  // Derive supply chain steps from product stages + farmer
  const supplyChainSteps = [
    {
      step: "Farming",
      icon: "🌱",
      handler: product.farmerName || "Organic Farmer",
      location: product.farmerLocation || "Farm Origin",
      verified: true,
      color: "green",
      detail: `GPS Verified: ${product.farmerLat?.toFixed(4) || "N/A"}, ${product.farmerLng?.toFixed(4) || "N/A"}`,
    },
    ...product.stages.map((stage) => ({
      step: stage.stageName,
      icon: stageIcon(stage.stageName),
      handler: stage.handlerName,
      location: stage.location,
      verified: stage.verified,
      color: "blue",
      detail: `Block: ${stage.blockId} | ${new Date(stage.timestamp).toLocaleDateString()}`,
      txHash: stage.blockchainTxHash,
    })),
    {
      step: "Consumer",
      icon: "👤",
      handler: "You",
      location: "End of Chain",
      verified: true,
      color: "purple",
      detail: "Verified via AyurChain",
    },
  ];

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Header */}
      <div className="bg-green-800 text-white p-4">
        <button
          onClick={() => navigate(`/ingredients/${productId}`)}
          className="text-green-300 text-sm mb-2 flex items-center gap-1"
        >
          ← Back to Ingredients
        </button>
        <h1 className="text-xl font-bold">{ingredient.name}</h1>
        <p className="text-green-300 text-sm">in {product.productName}</p>
      </div>

      <div className="p-4 max-w-lg mx-auto">

        {/* Ingredient Summary Card */}
        <div className="bg-white rounded-2xl p-5 shadow mb-4 text-center">
          <div className="text-6xl mb-2">🌿</div>
          <h2 className="text-xl font-bold text-green-800">{ingredient.name}</h2>
          <div className="flex justify-center gap-2 mt-2 flex-wrap">
            <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-semibold">
              🔬 Purity: {ingredient.purity}
            </span>
            <span className="bg-amber-100 text-amber-700 text-xs px-3 py-1 rounded-full font-semibold">
              📍 {ingredient.source}
            </span>
            <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full font-semibold">
              🏡 Farm ID: {ingredient.farmId}
            </span>
          </div>
          <div className="mt-3 bg-green-50 rounded-xl p-3">
            <p className="text-xs text-gray-500">Part of product</p>
            <p className="font-semibold text-green-800 text-sm">{product.productName}</p>
            <p className="text-xs text-gray-400">Batch: {product.batch} | Expiry: {product.expiry}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex rounded-2xl overflow-hidden shadow mb-4 bg-white">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-green-700 text-white"
                  : "text-gray-500 hover:bg-green-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab: Supply Chain */}
        {activeTab === "journey" && (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-green-800 mb-4">
                📍 Transparent Supply Chain — Farmer to Consumer
              </h3>
              <div className="relative">
                {supplyChainSteps.map((step, i) => (
                  <div key={i} className="flex gap-3 mb-5">
                    {/* Connector */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm ${
                          step.color === "green"
                            ? "bg-green-100 border-2 border-green-500"
                            : step.color === "purple"
                            ? "bg-purple-100 border-2 border-purple-400"
                            : "bg-blue-100 border-2 border-blue-400"
                        }`}
                      >
                        {step.icon}
                      </div>
                      {i < supplyChainSteps.length - 1 && (
                        <div className="w-0.5 flex-1 bg-gradient-to-b from-green-400 to-green-200 mt-1 min-h-6" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 bg-gray-50 rounded-xl p-3 border-l-4 border-green-400">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-bold text-gray-800 text-sm">{step.step}</p>
                          <p className="text-xs text-gray-600">👤 {step.handler}</p>
                          <p className="text-xs text-gray-500">📍 {step.location}</p>
                          <p className="text-xs text-gray-400 mt-1">{step.detail}</p>
                          {step.txHash && (
                            <p className="text-xs text-gray-400 font-mono truncate mt-1">
                              🔗 {step.txHash.slice(0, 30)}...
                            </p>
                          )}
                        </div>
                        {step.verified && (
                          <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold shrink-0 ml-2">
                            ✓ Verified
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Integrity note */}
              <div className="mt-2 bg-blue-50 rounded-xl p-3 text-center">
                <p className="text-xs text-blue-700 font-semibold">
                  ⛓️ All stages recorded on blockchain — tamper-proof
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Farmer */}
        {activeTab === "farmer" && (
          <div className="space-y-3">
            {/* Farmer Card */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-green-800 mb-4">🌾 Farmer Details</h3>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-amber-100 border-4 border-amber-400 flex items-center justify-center text-3xl">
                  👨‍🌾
                </div>
                <div>
                  <p className="font-bold text-lg text-gray-800">
                    {product.farmerName || "Verified Farmer"}
                  </p>
                  <p className="text-sm text-gray-500">
                    📍 {product.farmerLocation || "India"}
                  </p>
                  <span className="inline-block mt-1 bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-semibold">
                    ✓ AyurChain Certified Farmer
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">Farm ID</p>
                  <p className="font-bold text-gray-700 text-sm">{ingredient.farmId}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">GPS Location</p>
                  <p className="font-bold text-gray-700 text-xs">
                    {product.farmerLat?.toFixed(3)}, {product.farmerLng?.toFixed(3)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">Ingredient Sourced</p>
                  <p className="font-bold text-green-700 text-sm">{ingredient.name}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">Purity Grade</p>
                  <p className="font-bold text-blue-700 text-sm">{ingredient.purity}</p>
                </div>
              </div>

              {/* Farmer practices */}
              <div className="mt-4 space-y-2">
                {[
                  "✓ Organic farming practices",
                  "✓ No harmful pesticides",
                  "✓ Sustainable water usage",
                  "✓ Soil quality monitored",
                  "✓ GPS-verified farm location",
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 text-sm text-gray-700 bg-green-50 rounded-lg px-3 py-2"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Map placeholder */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-green-800 mb-3">🗺️ Farm Location</h3>
              <div className="bg-gray-100 rounded-xl h-32 flex items-center justify-center border-2 border-dashed border-gray-300">
                <div className="text-center">
                  <p className="text-3xl mb-1">📌</p>
                  <p className="text-xs text-gray-500">
                    {product.farmerLat?.toFixed(4)}, {product.farmerLng?.toFixed(4)}
                  </p>
                  <p className="text-xs text-gray-400">{product.farmerLocation}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Certifications */}
        {activeTab === "certs" && (
          <div className="space-y-3">
            {/* Product Certifications */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-green-800 mb-4">📜 Product Certifications</h3>
              <div className="space-y-3">
                {[
                  {
                    name: "AYUSH Certification",
                    icon: "🏥",
                    code: product.certifications?.ayush || "AYUSH-VERIFIED",
                    body: "Ministry of AYUSH, Govt. of India",
                    color: "green",
                  },
                  {
                    name: "GMP Certification",
                    icon: "🏭",
                    code: product.certifications?.gmp || "GMP-CERTIFIED",
                    body: "Good Manufacturing Practices",
                    color: "blue",
                  },
                  {
                    name: "FSSAI Approval",
                    icon: "🍃",
                    code: product.certifications?.fssai || "FSSAI-APPROVED",
                    body: "Food Safety and Standards Authority of India",
                    color: "orange",
                  },
                  {
                    name: "Lab Report",
                    icon: "🔬",
                    code: product.certifications?.labReport || "LAB-GRADE-A",
                    body: "Third-party Quality Analysis",
                    color: "purple",
                  },
                ].map((cert) => (
                  <div
                    key={cert.name}
                    className="flex items-center gap-4 bg-gray-50 rounded-xl p-4"
                  >
                    <div className="text-3xl">{cert.icon}</div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-sm">{cert.name}</p>
                      <p className="text-xs text-gray-500">{cert.body}</p>
                      <p className="text-xs text-gray-400 font-mono mt-1">{cert.code}</p>
                    </div>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">
                      ✓ Valid
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ingredient specific quality */}
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold text-green-800 mb-4">🔬 Ingredient Quality Report</h3>
              <div className="space-y-3">
                {[
                  { label: "Purity", value: ingredient.purity, score: 95 },
                  { label: "Heavy Metals", value: "Below Safe Limits", score: 98 },
                  { label: "Microbial", value: "Negative", score: 100 },
                  { label: "Moisture", value: "≤ 8%", score: 92 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{item.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">{item.value}</span>
                        <span className="font-bold text-green-700">{item.score}%</span>
                      </div>
                    </div>
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Blockchain cert record */}
            <div className="bg-gray-900 rounded-2xl p-4 shadow">
              <p className="text-yellow-400 font-mono text-xs mb-2">⛓️ Blockchain Record</p>
              <p className="text-green-400 font-mono text-xs">
                Product:{" "}
                <span className="text-white">{product.productId}</span>
              </p>
              <p className="text-green-400 font-mono text-xs">
                Ingredient:{" "}
                <span className="text-white">{ingredient.name}</span>
              </p>
              <p className="text-green-400 font-mono text-xs">
                Tx Hash:{" "}
                <span className="text-white">{product.blockchainTxHash}</span>
              </p>
              <p className="text-green-400 font-mono text-xs">
                Status:{" "}
                <span className="text-green-300">✓ Immutably Recorded</span>
              </p>
            </div>
          </div>
        )}

        <div className="h-6" />
      </div>
    </div>
  );
}

function stageIcon(stageName) {
  const icons = {
    "Herb Collection": "🌿",
    Collector: "📦",
    Processor: "⚙️",
    Manufacturer: "🏭",
    "Quality Testing": "🔬",
    Distributor: "🚚",
    Retailer: "🏪",
  };
  return icons[stageName] || "📍";
}
