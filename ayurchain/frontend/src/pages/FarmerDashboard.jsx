import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const HERB_OPTIONS = [
  "Ashwagandha", "Brahmi", "Shatavari", "Neem", "Tulsi",
  "Turmeric", "Ginger", "Amla", "Guduchi", "Triphala",
  "Arjuna", "Licorice", "Cardamom", "Fenugreek", "Moringa"
];

const QUALITY_GRADES = ["A+", "A", "B", "C"];
const UNITS = ["kg", "g", "quintal", "tonne"];

export default function FarmerDashboard() {
  const [profile, setProfile] = useState(null);
  const [entries, setEntries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [gps, setGps] = useState({ lat: null, lng: null, address: "Detecting location...", loading: true, error: null });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    herbName: "",
    quantity: "",
    unit: "kg",
    qualityGrade: "A",
    harvestDate: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // Auto-detect GPS on load
  useEffect(() => {
    if (!navigator.geolocation) {
      setGps(g => ({ ...g, loading: false, error: "Geolocation not supported" }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          if (data.display_name) {
            const parts = data.display_name.split(",");
            address = parts.slice(0, 3).join(",").trim();
          }
        } catch { /* fallback to coords */ }
        setGps({ lat: latitude, lng: longitude, address, loading: false, error: null });
      },
      (err) => {
        setGps({ lat: null, lng: null, address: "Unable to detect", loading: false, error: err.message });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    axios.get("http://localhost:5000/api/farmers/profile", { headers })
      .then(res => setProfile(res.data.farmer))
      .catch(() => {});
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/produce/my", { headers });
      setEntries(res.data.entries || []);
    } catch { /* endpoint may not exist yet */ }
  };

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 4000);
  };

  const submitEntry = async (e) => {
    e.preventDefault();
    if (!form.herbName || !form.quantity) {
      showMsg("Please fill all required fields", "error");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(
        "http://localhost:5000/api/produce",
        {
          ...form,
          farmerName: user.name,
          location: gps.address,
          lat: gps.lat,
          lng: gps.lng,
        },
        { headers }
      );
      showMsg("Produce entry recorded successfully!");
      setShowForm(false);
      setForm({ herbName: "", quantity: "", unit: "kg", qualityGrade: "A", harvestDate: new Date().toISOString().split("T")[0], notes: "" });
      fetchEntries();
    } catch (err) {
      showMsg(err.response?.data?.error || "Failed to submit entry", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const logout = () => { localStorage.clear(); navigate("/"); };

  return (
    <div className="min-h-screen bg-amber-50">

      {/* Header */}
      <div className="bg-gradient-to-r from-amber-800 to-amber-600 text-white px-4 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold">🌾 Farmer Dashboard</h1>
            <p className="text-amber-200 text-xs">{user.name}</p>
          </div>
          <button onClick={logout} className="text-xs bg-red-500 px-3 py-1.5 rounded-lg hover:bg-red-600">Logout</button>
        </div>

        {/* GPS bar */}
        <div className="mt-3 bg-amber-900 bg-opacity-40 rounded-xl px-3 py-2 flex items-center gap-2">
          {gps.loading ? (
            <><span className="animate-pulse text-sm">📡</span><span className="text-amber-200 text-xs">Detecting your location...</span></>
          ) : gps.error ? (
            <><span className="text-sm">⚠️</span><span className="text-amber-200 text-xs">Location unavailable</span></>
          ) : (
            <>
              <span className="text-sm">📍</span>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{gps.address}</p>
                <p className="text-amber-300 text-xs">{gps.lat?.toFixed(5)}, {gps.lng?.toFixed(5)}</p>
              </div>
              <span className="text-green-400 text-xs font-bold flex-shrink-0">GPS ✓</span>
            </>
          )}
        </div>
      </div>

      <div className="p-4 max-w-lg mx-auto">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4 mt-1">
          {[
            { label: "Entries", value: entries.length, icon: "📋" },
            { label: "Herbs", value: new Set(entries.map(e => e.herbName)).size || 0, icon: "🌿" },
            { label: "Rating", value: profile?.rating ? `${profile.rating}★` : "4.5★", icon: "⭐" }
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl p-3 shadow text-center">
              <p className="text-xl">{stat.icon}</p>
              <p className="font-bold text-gray-700">{stat.value}</p>
              <p className="text-xs text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Farm Profile */}
        <div className="bg-white rounded-2xl p-4 shadow mb-4">
          <h2 className="font-bold text-amber-700 mb-3">🏡 Farm Profile</h2>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Farmer</span>
              <span className="text-sm font-semibold">{user.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">GPS Location</span>
              <span className="text-sm font-semibold text-green-700">
                {gps.loading ? "Detecting..." : gps.error ? "Not available" : "Auto-tagged ✓"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Verified</span>
              <span className="text-sm font-semibold text-blue-600">⛓️ Blockchain</span>
            </div>
          </div>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`px-4 py-3 rounded-xl mb-4 text-sm ${
            message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
          }`}>{message.text}</div>
        )}

        {/* Add Entry Button */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full bg-amber-700 hover:bg-amber-800 text-white font-bold py-3 rounded-xl mb-4 transition-colors"
        >
          {showForm ? "✕ Cancel" : "+ Log Produce Entry"}
        </button>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-2xl p-5 shadow mb-4 border-2 border-amber-200">
            <h3 className="font-bold text-amber-800 mb-4">🌱 New Produce Entry</h3>

            {/* GPS preview inside form - read only, no input */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 flex items-center gap-2">
              <span>📍</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-amber-800">Location (Auto-detected, cannot be changed)</p>
                <p className="text-xs text-amber-600">
                  {gps.loading ? "Detecting..." : gps.error ? "Unavailable" : gps.address}
                </p>
              </div>
              <span className="ml-auto text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full font-semibold">
                {gps.error ? "No GPS" : "GPS ✓"}
              </span>
            </div>

            <form onSubmit={submitEntry} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Herb Name *</label>
                <select
                  value={form.herbName}
                  onChange={e => setForm({ ...form, herbName: e.target.value })}
                  required
                  className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500 bg-white"
                >
                  <option value="">Select herb...</option>
                  {HERB_OPTIONS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-gray-600 block mb-1">Quantity *</label>
                  <input
                    type="number" min="0" step="0.1" placeholder="e.g. 250"
                    value={form.quantity}
                    onChange={e => setForm({ ...form, quantity: e.target.value })}
                    required
                    className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 block mb-1">Unit</label>
                  <select
                    value={form.unit}
                    onChange={e => setForm({ ...form, unit: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500 bg-white"
                  >
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-gray-600 block mb-1">Quality Grade</label>
                  <select
                    value={form.qualityGrade}
                    onChange={e => setForm({ ...form, qualityGrade: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500 bg-white"
                  >
                    {QUALITY_GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 block mb-1">Harvest Date</label>
                  <input
                    type="date"
                    value={form.harvestDate}
                    onChange={e => setForm({ ...form, harvestDate: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Notes (optional)</label>
                <textarea
                  rows={2} placeholder="Any notes about this batch..."
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full bg-amber-700 hover:bg-amber-800 disabled:bg-amber-400 text-white font-bold py-3 rounded-xl transition-colors"
              >
                {submitting ? "Submitting..." : "✓ Submit Entry"}
              </button>
            </form>
          </div>
        )}

        {/* Entries list */}
        <div className="bg-white rounded-2xl p-4 shadow mb-6">
          <h2 className="font-bold text-amber-700 mb-3">📋 My Produce Entries</h2>
          {entries.length === 0 ? (
            <div className="text-center py-6 text-gray-400">
              <p className="text-3xl mb-2">🌱</p>
              <p className="text-sm">No entries yet. Log your first produce above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry, i) => (
                <div key={entry._id || i} className="bg-amber-50 rounded-xl p-3 border border-amber-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800">{entry.herbName}</p>
                      <p className="text-xs text-gray-500">{entry.quantity} {entry.unit} · Grade {entry.qualityGrade}</p>
                      {entry.location && <p className="text-xs text-amber-700 mt-0.5">📍 {entry.location}</p>}
                      <p className="text-xs text-gray-400 mt-0.5">{new Date(entry.createdAt || entry.harvestDate).toLocaleDateString()}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full font-semibold bg-green-100 text-green-700">
                      {entry.status || "Available"}
                    </span>
                  </div>
                  {entry.notes && <p className="text-xs text-gray-500 italic mt-1.5">"{entry.notes}"</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Blockchain */}
        <div className="bg-gray-900 rounded-2xl p-4 font-mono text-xs mb-6">
          <p className="text-amber-400 font-bold mb-2">⛓️ Blockchain Record</p>
          <p className="text-green-400">Farmer ID: <span className="text-white">{user.id}</span></p>
          <p className="text-green-400">GPS: <span className="text-white">{gps.loading ? "Detecting..." : gps.error ? "N/A" : "Live Tracked ✓"}</span></p>
          <p className="text-green-400">Entries: <span className="text-white">{entries.length} recorded</span></p>
        </div>

      </div>
    </div>
  );
}
