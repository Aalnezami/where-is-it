import { createUser, verifyLogin, getUserById } from "../services/users.service.js";

export function register(req, res) {
  const { nom, prenom, email, password } = req.body;
  if (!nom || !prenom || !email || !password || password.length < 8)
    return res.status(400).json({ error: "nom, prenom, email et password (8 caractères min.) sont requis" });

  try {
    res.status(201).json(createUser({ nom, prenom, email, password }));
  } catch (e) {
    if (e.code === "SQLITE_CONSTRAINT_UNIQUE")
      return res.status(409).json({ error: "Cet e-mail est déjà utilisé" });
    throw e;
  }
}

export function login(req, res) {
  const { email, password, remember } = req.body;
  const user = typeof email === "string" && typeof password === "string" ? verifyLogin(email.trim(), password) : null;
  if (!user) return res.status(401).json({ error: "Identifiants incorrects" });

  req.session.regenerate(err => {                        // nouvelle session : évite la fixation de session
    if (err) return res.status(500).json({ error: "Erreur serveur" });
    req.session.userId = user.id;
    if (remember) req.session.cookie.maxAge = 30 * 24 * 3600 * 1000;   // 30 jours, sinon expire à la fermeture
    res.json(user);
  });
}

export function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.status(204).end();
  });
}

// "Qui suis-je ?" : renvoie l'utilisateur, ou null pour un visiteur (pas d'erreur dans la console)
export function me(req, res) {
  res.json(req.session.userId ? getUserById(req.session.userId) ?? null : null);
}