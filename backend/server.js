const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ======================
// Middleware
// ======================
app.use(cors());
app.use(express.json());

// ======================
// Routes
// ======================
const f03Routes = require("./routes/f03-routes");
const f04Routes = require("./routes/f04-routes");
const f05Routes = require("./routes/f05-routes");
const f06Routes = require("./routes/f06-routes");
const f07Routes = require("./routes/f07-routes");
const f08Routes = require("./routes/f08-routes");
const f09Routes = require("./routes/f09-routes");
const f10Routes = require("./routes/f10-routes");

// ======================
// TEST ROUTE
// ======================
app.get("/", (req, res) => {
  res.send("SenseHire Backend is running 🚀");
});

// Mount routes
app.use("/api", f03Routes);
app.use("/api", f04Routes);
app.use("/api", f05Routes);
app.use("/api", f06Routes);
app.use("/api", f07Routes);
app.use("/api", f08Routes);
app.use("/api", f09Routes);
app.use("/api", f10Routes);

// ======================
// Error handling
// ======================
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});

// ======================
// START SERVER
// ======================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});