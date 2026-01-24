const express = require("express");
const app = express();

app.use(express.json());

// Log de todas as requests (pra descobrir as rotas que o web pede)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// CORS básico
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// ✅ /auth/type
app.get("/auth/type", (req, res) => {
  res.json({
    auth_type: "DISABLED",
    requires_verification: false,
    anonymous_user_enabled: true,
    password_min_length: 8,
    has_users: false,
  });
});

// ✅ /me
app.get("/me", (req, res) => {
  res.status(401).json({ detail: "Not authenticated" });
});

// ✅ /settings (bem provável)
app.get("/settings", (req, res) => {
  res.json({
    settings: { application_status: "ACTIVE" },
    customAnalyticsScript: "",
  });
});

// fallback: não quebrar SSR e ainda logar o caminho
app.use((req, res) => {
  res.status(200).json({});
});

app.listen(8080, "127.0.0.1", () => {
  console.log("Mock backend ON: http://127.0.0.1:8080");
});
