const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// 🔐 Secret Key
const SECRET = "fitfinitysecret";

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect("mongodb+srv://akumar39_db_user:xaHO4AfaUknE8JcH@cluster0.xac3q8t.mongodb.net/?appName=Cluster0")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// Import Models
const Product = require("./models/Product");
const Admin = require("./models/Admin");

// Home Route
app.get("/", (req, res) => {
  res.send("FITFINITY API Running...");
});


// ================== AUTH ROUTES ==================

// REGISTER ADMIN (run once)
app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new Admin({
      email,
      password: hashedPassword,
    });

    await admin.save();

    res.json({ message: "Admin registered successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN ADMIN
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ message: "Wrong password" });

    const token = jwt.sign({ id: admin._id }, SECRET);

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================== PRODUCT ROUTES ==================

// GET all products
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADD product (Admin Panel)
app.post("/products", async (req, res) => {
  try {
    const { name, price } = req.body;

    const newProduct = new Product({ name, price });
    await newProduct.save();

    res.json(newProduct);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SEED data (optional)
app.get("/seed", async (req, res) => {
  try {
    await Product.deleteMany();

    await Product.insertMany([
      { name: "Whey Protein", price: 2499 },
      { name: "Creatine", price: 1199 },
      { name: "Mass Gainer", price: 2999 },
    ]);

    res.send("Data Seeded Successfully");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Start Server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});