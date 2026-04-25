import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    name: "", email: "", password: "",
    role: "consumer", companyName: "", location: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/register", form
      );
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      const role = res.data.user.role;
      navigate(role === "farmer" ? "/farmer" : "/consumer");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🌿</div>
          <h1 className="text-2xl font-bold text-green-800">Join AyurChain</h1>
          <p className="text-gray-400 text-sm">Create your account</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-green-500 text-sm"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-green-500 text-sm"
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-green-500 text-sm"
          />

          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-2">
            {["consumer", "farmer"].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ ...form, role })}
                className={`py-3 rounded-xl border-2 font-semibold text-sm capitalize transition ${
                  form.role === role
                    ? "border-green-600 bg-green-50 text-green-700"
                    : "border-gray-200 text-gray-500"
                }`}
              >
                {role === "consumer" ? "🛒 Consumer" : "🌾 Farmer"}
              </button>
            ))}
          </div>

          {form.role === "farmer" && (
            <>
              <input
                type="text"
                placeholder="Farm Name"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-green-500 text-sm"
              />
              <input
                type="text"
                placeholder="Farm Location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-green-500 text-sm"
              />
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 text-white font-bold py-3 rounded-xl hover:bg-green-800 disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{" "}
          <Link to="/" className="text-green-700 font-semibold underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
