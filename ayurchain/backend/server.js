const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/farmers", require("./routes/farmerRoutes"));
app.use("/api/herbs", require("./routes/herbRoutes"));
app.use("/api/produce", require("./routes/produceRoutes"));

app.get("/", (req, res) => {
  res.json({ status: "AyurChain API Running" });
});

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected");
    await seedDefaultData();
    app.listen(5000, () => console.log("Server: http://localhost:5000"));
  })
  .catch(err => console.error("MongoDB Error:", err.message));

async function seedDefaultData() {
  const User = require("./models/User");
  const existing = await User.findOne({ email: "admin@ayurchain.com" });
  if (!existing) {
    await User.create({
      name: "Admin",
      email: "admin@ayurchain.com",
      password: "admin123",
      role: "admin",
      companyName: "AyurChain HQ"
    });
    console.log("Admin created: admin@ayurchain.com / admin123");
  }
}