require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const express = require("express");
const cors = require("cors");
const path = require("path");
const { initDb } = require("./db");
const { seedData } = require("./seed");
const publicRoutes = require("./routes/public");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.SERVER_PORT || 3002;

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.use("/api", publicRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "村声·眷村口述史平台 API 运行正常" });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "服务器内部错误" });
});

initDb();
seedData();

app.listen(PORT, () => {
  console.log(`\n🚀 村声·眷村口述史平台 API 已启动`);
  console.log(`📍 服务地址: http://localhost:${PORT}`);
  console.log(`🔑 默认编辑账号: admin / admin123\n`);
});
