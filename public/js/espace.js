// espace.js
// Accueil de l'espace privé. Ce contrôle sert au confort (redirection) ;
// la vraie protection des données est faite côté serveur (requireAuth).
let user = null;

function afficherBienvenue() {
  document.getElementById("userName").textContent = user.prenom;
}

(async () => {
  user = await getUser();
  if (!user) { location.href = "/pages/login.html"; return; }
  afficherBienvenue();
  document.getElementById("main").classList.remove("invisible");
})();

applyI18n();
document.addEventListener("langchange", () => user && afficherBienvenue());