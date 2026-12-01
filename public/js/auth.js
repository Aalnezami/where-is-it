// auth.js
// Partagé par toutes les pages. L'état réel de la connexion est sur le serveur (session) :
// ici on ne fait que le demander, pour adapter l'affichage.
async function getUser() {
  const res = await fetch("/api/users/me").catch(() => null);
  return res && res.ok ? res.json() : null;          // null = visiteur non connecté
}

async function logout() {
  await fetch("/api/users/logout", { method: "POST" });
  location.href = "/index.html";
}

// Barre de navigation : "Connexion" devient "Mon espace" et le bouton "Déconnexion" apparaît
async function majNavbar() {
  const lien = document.getElementById("authLink");
  if (!lien || !(await getUser())) return;
  lien.href = "/pages/espace.html";
  lien.dataset.i18n = "nav.space";
  lien.textContent = t("nav.space");
  document.getElementById("logoutBtn")?.classList.remove("d-none");
}

document.getElementById("logoutBtn")?.addEventListener("click", logout);
majNavbar();