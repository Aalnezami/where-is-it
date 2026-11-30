import bcrypt from "bcryptjs";
import db from "../db/database.js";

// Crée un compte. Le mot de passe est haché (empreinte), jamais stocké en clair.
export function createUser({ nom, prenom, email, password }) {
  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare("INSERT INTO users (nom, prenom, email, password_hash) VALUES (?, ?, ?, ?)")
    .run(nom, prenom, email, hash);
  return { id: info.lastInsertRowid, nom, prenom, email };   // on ne renvoie jamais le hash
}

// Renvoie l'utilisateur si e-mail et mot de passe sont bons, sinon null (sans dire lequel est faux)
export function verifyLogin(email, password) {
  const u = db.prepare("SELECT id, nom, prenom, email, password_hash FROM users WHERE email = ? COLLATE NOCASE").get(email);
  if (!u || !bcrypt.compareSync(password, u.password_hash)) return null;
  return { id: u.id, nom: u.nom, prenom: u.prenom, email: u.email };
}

export const getUserById = id =>
  db.prepare("SELECT id, nom, prenom, email FROM users WHERE id = ?").get(id);