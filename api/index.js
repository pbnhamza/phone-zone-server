const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const port = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:3000",
  })
);
app.use(express.json());

// MongoDB Connection
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.3r2qvfc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // await client.connect();
    const db = client.db("phone-zone-db");
    const phoneCollection = db.collection("phones");

    console.log("MongoDB Connected Successfully!");

    // 1. Add Phone (POST)
    app.post("/phones", async (req, res) => {
      try {
        const phone = req.body;
        const result = await phoneCollection.insertOne(phone);
        res.status(201).json({
          success: true,
          insertedId: result.insertedId,
        });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // 2. Get All Phones (GET)
    app.get("/phones", async (req, res) => {
      try {
        const phones = await phoneCollection.find({}).toArray();
        res.json(phones);
      } catch (error) {
        res.status(500).json({ error: "Failed to fetch phones" });
      }
    });

    // 3. Get Single Phone by ID (GET /phones/:id)
    app.get("/phones/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const phone = await phoneCollection.findOne({ _id: new ObjectId(id) });

        if (!phone) {
          return res.status(404).json({ message: "Phone not found" });
        }
        res.json(phone);
      } catch (error) {
        res.status(400).json({ message: "Invalid ID format" });
      }
    });

    // 4. Delete Phone (DELETE)
    app.delete("/phones/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const result = await phoneCollection.deleteOne({
          _id: new ObjectId(id),
        });

        if (result.deletedCount === 0) {
          return res
            .status(404)
            .json({ success: false, message: "Phone not found" });
        }

        res.json({ success: true, message: "Phone deleted successfully" });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Test Route
    app.get("/", (req, res) => {
      res.send("<h1>PhoneZone Server is Running Perfectly!</h1>");
    });
  } catch (error) {
    console.error("MongoDB Connection Failed:", error);
  }
}

run().catch(console.dir);

// Start Server
// app.listen(port, () => {
//   console.log(`PhoneZone Server is running on http://localhost:${port}`);
// });
