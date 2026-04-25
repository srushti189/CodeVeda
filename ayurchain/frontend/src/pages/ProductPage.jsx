import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

export default function ProductPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`http://localhost:5000/api/products/public/${productId}`)
      .then(res => {
        setProduct(res.data.product);
        setLoading(false);
      })
      .catch(() => {
        setError("Product not found");
        setLoading(false);
      });
  }, [productId]);

  if (loading) return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center">
      <p className="text-green-700 text-lg">Loading product...</p>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-red-50 flex items-center justify-center">
      <p className="text-red-700 text-lg">{error}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-amber-50">

      {/* Header */}
      <div className="bg-green-800 text-white p-4 text-center">
        <p className="text-sm opacity-75">🔗 AyurChain Verified Product</p>
      </div>

      <div className="p-4 max-w-lg mx-auto">

        {/* Hero - Jar + Trust Score */}
        <div className="bg-white rounded-2xl p-8 text-center shadow-lg mb-4">
          <div className="text-7xl mb-3">🫙</div>
          <h1 className="text-2xl font-bold text-green-800">{product.productName}</h1>
          <p className="text-gray-400 text-sm">by {product.manufacturerName}</p>
          <p className="text-gray-400 text-sm">Batch: {product.batch} | Expiry: {product.expiry}</p>

          {/* Trust Score */}
          <div className="mt-4 inline-block bg-green-100 rounded-full px-8 py-3">
            <p className="text-4xl font-bold text-green-600">{product.trustScore}%</p>
            <p className="text-green-700 text-sm">Trust Score</p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="bg-green-700 text-white px-3 py-1 rounded-full text-sm">✓ AYUSH Verified</span>
          <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm">✓ GMP Certified</span>
          <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm">✓ FSSAI Approved</span>
          <span className="bg-amber-500 text-white px-3 py-1 rounded-full text-sm">🌿 Organic</span>
        </div>

        {/* Ingredient Cards */}
        {product.ingredients.length > 0 && (
          <div className="mb-4">
            <h2 className="text-lg font-bold text-green-800 mb-3">🌱 Ingredients</h2>
            <p className="text-xs text-gray-400 mb-2 text-center">Tap any ingredient for full traceability</p>
            <div className="space-y-3">
              {product.ingredients.map((ing, i) => (
                <button
                  key={i}
                  onClick={() => navigate(`/ingredients/${productId}/${i}`)}
                  className="w-full bg-white rounded-xl p-4 shadow border-l-4 border-green-500 text-left hover:shadow-md hover:border-green-700 transition-all active:scale-95"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-green-800">{ing.name}</h3>
                      <p className="text-sm text-gray-500">📍 Source: {ing.source}</p>
                      <p className="text-sm text-gray-500">🔬 Purity: {ing.purity}</p>
                      <p className="text-sm text-gray-500">🏡 Farm ID: {ing.farmId}</p>
                    </div>
                    <span className="text-green-600 font-bold text-xl">›</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Farmer Card */}
        {product.farmerName && (
          <div className="bg-white rounded-xl p-4 shadow mb-4 border-l-4 border-amber-500">
            <h2 className="font-bold text-amber-700 mb-2">🌾 Farmer Details</h2>
            <p className="text-gray-700 font-semibold">{product.farmerName}</p>
            <p className="text-gray-500 text-sm">📍 {product.farmerLocation}</p>
            <span className="inline-block mt-2 bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">
              ✓ Verified Farmer
            </span>
          </div>
        )}

        {/* CTA Button */}
        <button
          onClick={() => navigate(`/journey/${productId}`)}
          className="w-full bg-green-700 text-white text-lg font-bold py-4 rounded-2xl shadow-lg hover:bg-green-800 mb-4"
        >
          🔗 View Full Supply Chain Journey →
        </button>
      </div>
    </div>
  );
}