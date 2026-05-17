import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import debateRoutes from "./routes/debateRoutes.js";

dotenv.config();

const app = express();

/* Middleware */
app.use(cors());
app.use(express.json());

/* Routes */
app.use("/api/debates", debateRoutes);

app.get("/", (req, res) => {
  res.send("Debatix API running");
});

/* Start Server ONLY after MongoDB connects */
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB connected");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (err) {
    console.log("❌ MongoDB Connection Error:", err);
  }
};

startServer();