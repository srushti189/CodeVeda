import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

export default function IngredientsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/products/public/${productId}`)
      .then((res) => {
        setProduct(res.data.product);
        setLoading(false);
      })
      .catch(() => {
        setError("Product not found");
        setLoading(false);
      });
  }, [productId]);

  if (loading)
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3 animate-pulse">🌿</div>
          <p className="text-green-700 font-semibold">Loading ingredients...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <p className="text-red-700">{error}</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Header */}
      <div className="bg-green-800 text-white p-4">
        <button
          onClick={() => navigate(`/product/${productId}`)}
          className="text-green-300 text-sm mb-2 flex items-center gap-1"
        >
          ← Back to Product
        </button>
        <h1 className="text-xl font-bold">🌱 Ingredients</h1>
        <p className="text-green-300 text-sm">{product.productName}</p>
      </div>

      <div className="p-4 max-w-lg mx-auto">
        {/* Product badge */}
        <div className="bg-white rounded-2xl p-4 shadow mb-4 flex items-center gap-4">
          <div className="text-5xl">🫙</div>
          <div>
            <p className="font-bold text-green-800">{product.productName}</p>
            <p className="text-xs text-gray-400">by {product.manufacturerName}</p>
            <p className="text-xs text-gray-400">Batch: {product.batch}</p>
          </div>
          <div className="ml-auto bg-green-100 rounded-full px-3 py-2 text-center">
            <p className="text-lg font-bold text-green-600">{product.trustScore}%</p>
            <p className="text-xs text-green-700">Trust</p>
          </div>
        </div>

        {/* Instruction */}
        <p className="text-xs text-gray-500 text-center mb-4">
          Tap any ingredient to view full traceability details
        </p>

        {/* Ingredients List */}
        {product.ingredients && product.ingredients.length > 0 ? (
          <div className="space-y-3">
            {product.ingredients.map((ing, i) => (
              <button
                key={i}
                onClick={() =>
                  navigate(`/ingredients/${productId}/${i}`)
                }
                className="w-full bg-white rounded-2xl p-4 shadow text-left border-l-4 border-green-500 hover:shadow-md hover:border-green-700 transition-all active:scale-95"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-xl">
                      🌿
                    </div>
                    <div>
                      <h3 className="font-bold text-green-800 text-sm">{ing.name}</h3>
                      <p className="text-xs text-gray-500">📍 {ing.source}</p>
                      <p className="text-xs text-gray-400">
                        🔬 Purity: {ing.purity} &nbsp;|&nbsp; 🏡 Farm: {ing.farmId}
                      </p>
                    </div>
                  </div>
                  <div className="text-green-600 font-bold text-lg">›</div>
                </div>

                {/* Mini supply chain indicator */}
                <div className="mt-3 flex gap-1 flex-wrap">
                  {["Farmer", "Processor", "Manufacturer", "You"].map((step, si) => (
                    <span
                      key={si}
                      className="text-xs bg-green-50 border border-green-200 text-green-700 px-2 py-0.5 rounded-full"
                    >
                      ✓ {step}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 shadow text-center">
            <div className="text-5xl mb-3">🌾</div>
            <p className="text-gray-500 font-semibold">No ingredients listed</p>
            <p className="text-gray-400 text-sm mt-1">
              The manufacturer hasn't added ingredient details yet.
            </p>
          </div>
        )}

        {/* Certifications strip */}
        <div className="bg-white rounded-2xl p-4 shadow mt-4">
          <p className="font-bold text-gray-700 mb-3 text-sm">📜 Product Certifications</p>
          <div className="grid grid-cols-4 gap-2">
            {[
              { name: "AYUSH", icon: "🏥" },
              { name: "GMP", icon: "🏭" },
              { name: "FSSAI", icon: "🍃" },
              { name: "Lab A+", icon: "🔬" },
            ].map((cert) => (
              <div
                key={cert.name}
                className="bg-green-50 border border-green-200 rounded-xl p-2 text-center"
              >
                <div className="text-xl mb-1">{cert.icon}</div>
                <p className="font-bold text-xs text-gray-700">{cert.name}</p>
                <p className="text-xs text-green-600">✓</p>
              </div>
            ))}
          </div>
        </div>

        {/* Full journey CTA */}
        <button
          onClick={() => navigate(`/journey/${productId}`)}
          className="w-full mt-4 mb-6 bg-green-700 text-white py-3 rounded-2xl font-semibold text-sm hover:bg-green-800"
        >
          ⛓️ View Full Supply Chain Journey →
        </button>
      </div>
    </div>
  );
}
