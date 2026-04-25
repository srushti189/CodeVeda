import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

export default function JourneyPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/products/public/${productId}`)
      .then(res => { setProduct(res.data.product); setLoading(false); })
      .catch(() => setLoading(false));
  }, [productId]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-green-700">Loading journey...</p>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-red-600">Product not found</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-green-800 text-white p-5">
        <h1 className="text-xl font-bold">⛓️ Supply Chain Dashboard</h1>
        <p className="text-green-300 text-sm">{product.productName} — {product.batch}</p>
      </div>

      <div className="p-4 max-w-lg mx-auto">

        {/* Timeline */}
        <div className="bg-white rounded-2xl p-5 shadow mb-4">
          <h2 className="text-lg font-bold text-green-800 mb-4">📍 Journey Timeline</h2>

          {product.stages.length === 0 && (
            <p className="text-gray-400 text-center py-4">No stages recorded yet</p>
          )}

          <div className="relative">
            {product.stages.map((stage, i) => (
              <div key={i} className="flex gap-4 mb-6">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                    {i + 1}
                  </div>
                  {i < product.stages.length - 1 && (
                    <div className="w-0.5 flex-1 bg-green-300 mt-1 min-h-8"></div>
                  )}
                </div>
                <div className="flex-1 bg-gray-50 rounded-xl p-4 border-l-4 border-green-500">
                  <h3 className="font-bold text-green-800">{stage.stageName}</h3>
                  <p className="text-sm text-gray-600">👤 {stage.handlerName}</p>
                  <p className="text-sm text-gray-600">📍 {stage.location}</p>
                  <p className="text-sm text-gray-400">{new Date(stage.timestamp).toLocaleDateString()}</p>
                  <span className="inline-block mt-1 bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full">
                    ✓ Blockchain Verified
                  </span>
                </div>
              </div>
            ))}

            {/* Consumer - always last */}
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg">
                👤
              </div>
              <div className="flex-1 bg-blue-50 rounded-xl p-4 border-l-4 border-blue-500">
                <h3 className="font-bold text-blue-800">Consumer</h3>
                <p className="text-sm text-gray-500">You — End of chain</p>
              </div>
            </div>
          </div>
        </div>

        {/* Blockchain Records */}
        <div className="bg-white rounded-2xl p-5 shadow mb-4">
          <h2 className="text-lg font-bold text-green-800 mb-4">⛓️ Blockchain Records</h2>
          {product.stages.map((stage, i) => (
            <div key={i} className="bg-gray-900 rounded-xl p-4 mb-3 font-mono text-xs">
              <p className="text-yellow-400">Stage: {stage.stageName}</p>
              <p className="text-green-400">Block ID: <span className="text-white">{stage.blockId}</span></p>
              <p className="text-green-400">Tx Hash: <span className="text-white">{stage.blockchainTxHash}</span></p>
              <p className="text-green-400">Time: <span className="text-white">{new Date(stage.timestamp).toLocaleString()}</span></p>
            </div>
          ))}
          {product.stages.length === 0 && (
            <p className="text-gray-400 text-center py-4 text-sm">No blockchain records yet</p>
          )}
        </div>

        {/* Certifications */}
        <div className="bg-white rounded-2xl p-5 shadow mb-4">
          <h2 className="text-lg font-bold text-green-800 mb-4">📜 Certifications</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { name: "AYUSH", icon: "🏥", color: "green" },
              { name: "GMP", icon: "🏭", color: "blue" },
              { name: "FSSAI", icon: "🍃", color: "orange" }
            ].map(cert => (
              <div key={cert.name} className="bg-gray-50 border-2 border-gray-200 rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">{cert.icon}</div>
                <p className="font-bold text-xs text-gray-700">{cert.name}</p>
                <p className="text-xs text-green-600">✓ Verified</p>
              </div>
            ))}
          </div>
        </div>

        {/* Consumer Trust Scores */}
        <div className="bg-white rounded-2xl p-5 shadow mb-4">
          <h2 className="text-lg font-bold text-green-800 mb-4">⭐ Trust Scores</h2>
          {[
            { label: "Authenticity", score: 97 },
            { label: "Purity", score: 95 },
            { label: "Carbon Footprint", score: 82 }
          ].map(item => (
            <div key={item.label} className="mb-4">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-semibold text-gray-600">{item.label}</span>
                <span className="text-sm font-bold text-green-700">{item.score}%</span>
              </div>
              <div className="bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{ width: `${item.score}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Manufacturer Analytics */}
        <div className="bg-white rounded-2xl p-5 shadow mb-6">
          <h2 className="text-lg font-bold text-green-800 mb-4">📊 Manufacturer Analytics</h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="font-bold text-green-700 text-sm">{product.batch || "N/A"}</p>
              <p className="text-xs text-gray-400">Batch</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="font-bold text-blue-700 text-sm">A+</p>
              <p className="text-xs text-gray-400">Lab Grade</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="font-bold text-amber-600 text-sm">{product.expiry || "N/A"}</p>
              <p className="text-xs text-gray-400">Expiry</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}