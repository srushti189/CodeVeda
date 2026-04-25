import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [farmerEntries, setFarmerEntries] = useState([]);
  const [activeTab, setActiveTab] = useState("products");
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "manufacturer", companyName: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchProducts();
    fetchUsers();
    fetchFarmerEntries();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products", { headers });
      setProducts(res.data.products || []);
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/auth/users", { headers });
      setUsers(res.data.users || []);
    } catch (err) { console.error(err); }
  };

  const fetchFarmerEntries = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/produce", { headers });
      setFarmerEntries(res.data.entries || []);
    } catch { /* endpoint may not exist yet */ }
  };

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/auth/create-user", newUser, { headers });
      setMessage("User created successfully!");
      setShowCreateUser(false);
      setNewUser({ name: "", email: "", password: "", role: "manufacturer", companyName: "" });
      fetchUsers();
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to create user");
    }
  };

  const logout = () => { localStorage.clear(); navigate("/"); };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-green-800 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">🌿 AyurChain Admin Dashboard</h1>
          <p className="text-green-300 text-sm">Welcome, {user.name}</p>
        </div>
        <button onClick={logout} className="bg-red-500 px-4 py-2 rounded-lg text-sm hover:bg-red-600">
          Logout
        </button>
      </div>

      {/* Stats */}
      <div className="p-6 grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-green-700">{products.length}</p>
          <p className="text-gray-500 text-sm">Total Products</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-blue-700">{users.filter(u => u.role === "manufacturer").length}</p>
          <p className="text-gray-500 text-sm">Manufacturers</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-amber-600">{users.filter(u => u.role === "farmer").length}</p>
          <p className="text-gray-500 text-sm">Farmers</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow text-center">
          <p className="text-3xl font-bold text-purple-600">{products.reduce((acc, p) => acc + p.stages.length, 0)}</p>
          <p className="text-gray-500 text-sm">Total Stages</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab("products")}
            className={`px-4 py-2 rounded-lg font-semibold ${activeTab === "products" ? "bg-green-700 text-white" : "bg-white text-gray-600"}`}
          >
            All Products
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 rounded-lg font-semibold ${activeTab === "users" ? "bg-green-700 text-white" : "bg-white text-gray-600"}`}
          >
            Manage Users
          </button>
          <button
            onClick={() => setActiveTab("farmer-entries")}
            className={`px-4 py-2 rounded-lg font-semibold ${activeTab === "farmer-entries" ? "bg-green-700 text-white" : "bg-white text-gray-600"}`}
          >
            🌾 Farmer Entries
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded-xl mb-4">
            {message}
          </div>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="space-y-4">
            {products.length === 0 && (
              <div className="bg-white rounded-xl p-8 text-center text-gray-400">
                No products registered yet
              </div>
            )}
            {products.map((product) => (
              <div key={product._id} className="bg-white rounded-xl p-5 shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-green-800 text-lg">{product.productName}</h3>
                    <p className="text-sm text-gray-500">ID: {product.productId} | Batch: {product.batch}</p>
                    <p className="text-sm text-gray-500">Manufacturer: {product.manufacturerName}</p>
                    <p className="text-sm text-gray-500">Expiry: {product.expiry}</p>
                  </div>
                  <div className="text-right">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                      Trust: {product.trustScore}%
                    </span>
                    <p className="text-xs text-gray-400 mt-1">{product.stages.length} stages</p>
                  </div>
                </div>
                {product.stages.length > 0 && (
                  <div className="mt-4 border-t pt-4">
                    <p className="text-sm font-semibold text-gray-600 mb-2">Supply Chain Stages:</p>
                    <div className="flex flex-wrap gap-2">
                      {product.stages.map((stage, i) => (
                        <span key={i} className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full border border-blue-200">
                          {i + 1}. {stage.stageName}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  onClick={() => window.open(`/product/${product.productId}`, "_blank")}
                  className="mt-3 text-sm text-green-700 underline"
                >
                  View Consumer Page →
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-700">All Users</h2>
              <button
                onClick={() => setShowCreateUser(!showCreateUser)}
                className="bg-green-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-800"
              >
                + Create User
              </button>
            </div>

            {showCreateUser && (
              <div className="bg-white rounded-xl p-6 shadow mb-4">
                <h3 className="font-bold text-gray-700 mb-4">Create New User</h3>
                <form onSubmit={createUser} className="space-y-3">
                  <input
                    type="text" placeholder="Full Name" value={newUser.name} required
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-green-500"
                  />
                  <input
                    type="email" placeholder="Email" value={newUser.email} required
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-green-500"
                  />
                  <input
                    type="password" placeholder="Password" value={newUser.password} required
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-green-500"
                  />
                  <input
                    type="text" placeholder="Company / Farm Name" value={newUser.companyName}
                    onChange={(e) => setNewUser({ ...newUser, companyName: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-green-500"
                  />
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-green-500"
                  >
                    <option value="manufacturer">Manufacturer</option>
                    <option value="farmer">Farmer</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button type="submit" className="w-full bg-green-700 text-white py-2 rounded-lg hover:bg-green-800">
                    Create User
                  </button>
                </form>
              </div>
            )}

            <div className="space-y-3">
              {users.map((u) => (
                <div key={u._id} className="bg-white rounded-xl p-4 shadow flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-700">{u.name}</p>
                    <p className="text-sm text-gray-500">{u.email}</p>
                    {u.companyName && <p className="text-sm text-gray-500">{u.companyName}</p>}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    u.role === "admin" ? "bg-red-100 text-red-700" :
                    u.role === "farmer" ? "bg-amber-100 text-amber-700" :
                    "bg-blue-100 text-blue-700"
                  }`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Farmer Entries Tab */}
        {activeTab === "farmer-entries" && (
          <div className="space-y-4">
            {farmerEntries.length === 0 && (
              <div className="bg-white rounded-xl p-8 text-center text-gray-400">
                <p className="text-4xl mb-3">🌾</p>
                <p>No farmer produce entries yet.</p>
              </div>
            )}
            {farmerEntries.map((entry) => (
              <div key={entry._id} className="bg-white rounded-xl p-5 shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-amber-800 text-lg">{entry.herbName}</h3>
                    <p className="text-sm text-gray-500">Farmer: {entry.farmerName}</p>
                    <p className="text-sm text-gray-500">Quantity: {entry.quantity} {entry.unit}</p>
                    <p className="text-sm text-gray-500">Quality Grade: {entry.qualityGrade}</p>
                    {entry.location && <p className="text-sm text-gray-500">📍 {entry.location}</p>}
                    <p className="text-xs text-gray-400 mt-1">{new Date(entry.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    entry.status === "available" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {entry.status}
                  </span>
                </div>
                {entry.notes && <p className="text-sm text-gray-600 mt-2 italic">"{entry.notes}"</p>}
              </div>
            ))}
          </div>
        )}

      </div>
      <div className="h-10"></div>
    </div>
  );
}
