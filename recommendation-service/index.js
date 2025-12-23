import express from "express";
import cors from "cors";
import { Client } from "@gradio/client";
import mysql from "mysql2";

const app = express();
const PORT = 5003;

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "recommendation_db"
});

db.connect(err => {
  if (err) {
    console.error("DB connection error:", err);
    process.exit();
  }
  console.log("✅ Connected to recommendation_db");
});

let client;
const setup = async () => {
  client = await Client.connect("Jpremium/fitness-coach-app");
  console.log("🤖 Gradio client connected.");
};

app.post("/recommend", async (req, res) => {
  const { name, goal } = req.body;

  try {
    const result = await client.predict("/predict", { name, goal });
    const recommendation = result.data;

    db.query(
      "INSERT INTO recommendations (name, goal, recommendation) VALUES (?, ?, ?)",
      [name, goal, recommendation],
      (err) => {
        if (err) {
          console.error("❌ Insert failed:", err);
          return res.status(500).json({ error: "DB insert failed" });
        }
        res.json({ recommendation });
      }
    );
  } catch (err) {
    console.error("⚠️ Gradio error:", err);
    res.status(500).json({ error: "Gradio API failed", detail: err.message });
  }
});

app.get("/recommendations", (req, res) => {
  db.query("SELECT * FROM recommendations ORDER BY created_at DESC", (err, results) => {
    if (err) {
      console.error("❌ Fetch failed:", err);
      return res.status(500).json({ error: "DB fetch failed" });
    }
    res.json(results);
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Recommendation service running on port ${PORT}`);
  setup();
});
