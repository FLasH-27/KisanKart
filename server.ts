import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "kisankart-secret-key-2024";

// Database Initialization
const db = new Database("kisankart.db");
db.pragma("journal_mode = WAL");

// Create Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('farmer', 'consumer', 'delivery', 'admin')),
    name TEXT NOT NULL,
    lat REAL,
    lng REAL,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS farmers (
    user_id INTEGER PRIMARY KEY,
    wallet_balance REAL DEFAULT 0,
    rating REAL DEFAULT 5.0,
    trust_score INTEGER DEFAULT 100,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS produce (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    price_per_kg REAL NOT NULL,
    quantity_kg REAL NOT NULL,
    image_url TEXT,
    harvest_date TEXT,
    tag TEXT,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY(farmer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    consumer_id INTEGER NOT NULL,
    farmer_id INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    delivery_fee REAL NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'dispatched', 'delivered', 'rejected')),
    otp TEXT,
    delivery_partner_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(consumer_id) REFERENCES users(id),
    FOREIGN KEY(farmer_id) REFERENCES users(id),
    FOREIGN KEY(delivery_partner_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    produce_id INTEGER NOT NULL,
    quantity_kg REAL NOT NULL,
    price_at_purchase REAL NOT NULL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(produce_id) REFERENCES produce(id)
  );

  CREATE TABLE IF NOT EXISTS wallet_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('recharge', 'commission', 'payout')),
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(farmer_id) REFERENCES users(id)
  );
`);

app.use(express.json());

// Auth Middleware
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// --- API Routes ---

// Auth
app.post("/api/auth/register", async (req, res) => {
  const { phone, password, role, name, lat, lng, address } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare("INSERT INTO users (phone, password, role, name, lat, lng, address) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const result = stmt.run(phone, hashedPassword, role, name, lat, lng, address);
    const userId = result.lastInsertRowid;

    if (role === 'farmer') {
      db.prepare("INSERT INTO farmers (user_id) VALUES (?)").run(userId);
    }

    const token = jwt.sign({ id: userId, role, name }, JWT_SECRET);
    res.json({ token, user: { id: userId, role, name } });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { phone, password } = req.body;
  const user: any = db.prepare("SELECT * FROM users WHERE phone = ?").get(phone);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET);
  res.json({ token, user: { id: user.id, role: user.role, name: user.name } });
});

// Produce
app.get("/api/produce", (req, res) => {
  const { lat, lng, radius = 10 } = req.query;
  // Simple distance filtering if lat/lng provided, otherwise all active
  let produce;
  if (lat && lng) {
    // In a real app, use Haversine formula in SQL or spatial extension
    // For demo, we'll just return all active produce with farmer info
    produce = db.prepare(`
      SELECT p.*, u.name as farmer_name, u.lat, u.lng, u.address
      FROM produce p
      JOIN users u ON p.farmer_id = u.id
      WHERE p.is_active = 1
    `).all();
  } else {
    produce = db.prepare(`
      SELECT p.*, u.name as farmer_name, u.lat, u.lng, u.address
      FROM produce p
      JOIN users u ON p.farmer_id = u.id
      WHERE p.is_active = 1
    `).all();
  }
  res.json(produce);
});

app.post("/api/produce", authenticate, (req: any, res) => {
  if (req.user.role !== 'farmer') return res.status(403).json({ error: "Forbidden" });
  const { name, description, category, price_per_kg, quantity_kg, image_url, tag } = req.body;
  const stmt = db.prepare("INSERT INTO produce (farmer_id, name, description, category, price_per_kg, quantity_kg, image_url, tag) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  const result = stmt.run(req.user.id, name, description, category, price_per_kg, quantity_kg, image_url, tag);
  res.json({ id: result.lastInsertRowid });
});

// Orders
app.post("/api/orders", authenticate, (req: any, res) => {
  const { farmer_id, items, total_amount, delivery_fee } = req.body;
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  
  const transaction = db.transaction(() => {
    const orderStmt = db.prepare("INSERT INTO orders (consumer_id, farmer_id, total_amount, delivery_fee, otp) VALUES (?, ?, ?, ?, ?)");
    const orderResult = orderStmt.run(req.user.id, farmer_id, total_amount, delivery_fee, otp);
    const orderId = orderResult.lastInsertRowid;

    const itemStmt = db.prepare("INSERT INTO order_items (order_id, produce_id, quantity_kg, price_at_purchase) VALUES (?, ?, ?, ?)");
    for (const item of items) {
      itemStmt.run(orderId, item.produce_id, item.quantity, item.price);
      // Update inventory
      db.prepare("UPDATE produce SET quantity_kg = quantity_kg - ? WHERE id = ?").run(item.quantity, item.produce_id);
    }
    return orderId;
  });

  try {
    const orderId = transaction();
    res.json({ orderId, otp });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/orders/my", authenticate, (req: any, res) => {
  let orders;
  if (req.user.role === 'consumer') {
    orders = db.prepare("SELECT * FROM orders WHERE consumer_id = ? ORDER BY created_at DESC").all(req.user.id);
  } else if (req.user.role === 'farmer') {
    orders = db.prepare("SELECT * FROM orders WHERE farmer_id = ? ORDER BY created_at DESC").all(req.user.id);
  } else if (req.user.role === 'delivery') {
    orders = db.prepare("SELECT * FROM orders WHERE delivery_partner_id = ? OR status = 'confirmed' ORDER BY created_at DESC").all(req.user.id);
  }
  res.json(orders);
});

// Wallet
app.get("/api/wallet", authenticate, (req: any, res) => {
  const farmer = db.prepare("SELECT * FROM farmers WHERE user_id = ?").get(req.user.id);
  const transactions = db.prepare("SELECT * FROM wallet_transactions WHERE farmer_id = ? ORDER BY created_at DESC").all(req.user.id);
  res.json({ balance: farmer?.wallet_balance || 0, transactions });
});

// Admin
app.get("/api/admin/stats", authenticate, (req: any, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
  const totalFarmers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'farmer'").get().count;
  const totalConsumers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'consumer'").get().count;
  const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get().count;
  const totalRevenue = db.prepare("SELECT SUM(total_amount) as sum FROM orders WHERE status = 'delivered'").get().sum || 0;
  res.json({ totalFarmers, totalConsumers, totalOrders, totalRevenue });
});

// Vite Integration
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
