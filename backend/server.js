require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const pool = require("./config/db");

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "error", database: "unavailable" });
  }
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/stores", require("./routes/storeRoutes"));

app.use((req, res) => res.status(404).json({ message: "API endpoint not found." }));

app.use((error, req, res, next) => {
  console.error(error);
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ message: "A record with the supplied unique value already exists." });
  }
  res.status(500).json({
    message: process.env.NODE_ENV === "production"
      ? "An unexpected server error occurred."
      : error.message
  });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`API server running at http://localhost:${port}`));
