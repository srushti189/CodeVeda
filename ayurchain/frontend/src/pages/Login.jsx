import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      const role = res.data.user.role;
      if (role === "admin") navigate("/admin");
      else if (role === "manufacturer") navigate("/manufacturer");
      else if (role === "farmer") navigate("/farmer");
      else navigate("/consumer");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // Quick login helper
  const quickLogin = (e, p) => { setEmail(e); setPassword(p); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🌿</div>
          <h1 className="text-3xl font-bold text-green-800">AyurChain</h1>
          <p className="text-gray-400 text-sm mt-1">Blockchain Ayurvedic Traceability</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            required
            className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-green-500"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-green-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 text-white font-bold py-3 rounded-xl hover:bg-green-800 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          New user?{" "}
          <Link to="/register" className="text-green-700 font-semibold underline">
            Register as Consumer / Farmer
          </Link>
        </p>

        {/* Quick Login Buttons */}
        <div className="mt-6 border-t pt-4">
          <p className="text-xs text-gray-400 text-center mb-3">
            Quick Demo Login:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "👑 Admin", e: "admin@ayurchain.com", p: "admin123" },
              { label: "🏭 Manufacturer", e: "mfr@ayurchain.com", p: "mfr123" },
              { label: "🌾 Farmer", e: "farmer@ayurchain.com", p: "farmer123" },
              { label: "🛒 Consumer", e: "consumer@ayurchain.com", p: "consumer123" }
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => quickLogin(item.e, item.p)}
                className="text-xs bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 hover:bg-gray-100 text-gray-600"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}