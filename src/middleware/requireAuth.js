// Protège une route : il faut être connecté. À placer avant le contrôleur :
//   router.post("/", requireAuth, create);
export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    if (req.originalUrl.startsWith("/api") || req.xhr || req.headers.accept?.includes("application/json")) {
      return res.status(401).json({ error: "Non authentifié" });
    }
    return res.redirect("/pages/login.html");
  }
  next();
}