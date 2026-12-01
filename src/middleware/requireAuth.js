// Protège une route : il faut être connecté. À placer avant le contrôleur :
//   router.post("/", requireAuth, create);
export function requireAuth(req, res, next) {
  if (!req.session.userId) return res.redirect("../../public/pages/login.html");
  next();
}