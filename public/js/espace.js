// espace.js
// Accueil de l'espace privé. Ce contrôle sert au confort (redirection) ;
// la vraie protection des données est faite côté serveur (requireAuth).
let user = null;

function afficherBienvenue() {
  document.getElementById("hello").textContent = t("space.hello", { name: user.prenom });
}

(async () => {
  user = await getUser();
  if (!user) { location.href = "/pages/login.html"; return; }
  //document.getElementById("email").textContent = user.email;
  afficherBienvenue();
  document.getElementById("main").classList.remove("invisible");
})();

applyI18n();
document.addEventListener("langchange", () => user && afficherBienvenue());