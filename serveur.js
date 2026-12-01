import express from "express";
import session from "express-session";
import { fileURLToPath } from "node:url";
import SqliteStoreFactory from "better-sqlite3-session-store";
import db from "./src/db/database.js";

import usersRoutes from "./src/routes/users.routes.js";
import itemsRoutes from "./src/routes/items.routes.js";
import referenceRoutes from "./src/routes/reference.routes.js";


const app = express();
const PORT = process.env.PORT || 3000;
const SqliteStore = SqliteStoreFactory(session);

app.set("trust proxy", 1);   // Render est derrière un proxy HTTPS : sans ça, le cookie "secure" n'est jamais envoyé

app.use(express.json());                                              // lit le JSON des requêtes (avant les routes)
app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));  // sert le site (HTML, CSS, JS)
app.use(session({
  store: new SqliteStore({ client: db, expired: { clear: true, intervalMs: 15 * 60 * 1000 } }),
  secret: process.env.SESSION_SECRET || "secret-de-dev-a-changer",   // en production : variable d'environnement
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 24 * 3600 * 1000 }
}));

app.use("/api/users", usersRoutes);
app.use("/api/items", itemsRoutes);
app.use("/api", referenceRoutes);

// URL inconnue sous /api
app.use("/api", (req, res) => res.status(404).json({ error: "Route introuvable" }));

// Toute erreur non prévue arrive ici (JSON invalide, bug...)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? "Requête invalide" : "Erreur serveur" });
});

app.listen(PORT, () => console.log(`Serveur lancé : http://localhost:${PORT}`));