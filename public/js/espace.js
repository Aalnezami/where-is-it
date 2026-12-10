/**
 * Espace privé : bienvenue, filtres préremplis (catégories, villes, couleurs) et recherche
 */
const API = window.API || "/api";
let user = null;
var objetRecherche = -1;

function afficherBienvenue() {
    const el = document.getElementById("userName");
    if (el && user) {
        el.textContent = user.prenom;
    }
}

function afficherMessage(message, type) {
    const messageContainer = document.getElementById("messageContainer");
    if (!messageContainer) return;
    messageContainer.innerHTML = `<div class="text-center alert alert-${type}" role="alert">${message}</div>`;
    messageContainer.classList.remove("d-none");
}

function selectObjetRecherche(id) {
    const iconObjPerdu = document.getElementById("icon_check_perdu");
    const iconObjTrouve = document.getElementById("icon_check_trouve");
    const iconObjSelectionne = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" class="bi bi-check2" viewBox="0 0 16 16">
                            <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0"/>
                        </svg>`;
    if (id === 1) {
        if (iconObjPerdu) iconObjPerdu.innerHTML = iconObjSelectionne;
        if (iconObjTrouve) iconObjTrouve.innerHTML = "";
        objetRecherche = 1;
    } else if (id === 2) {
        if (iconObjTrouve) iconObjTrouve.innerHTML = iconObjSelectionne;
        if (iconObjPerdu) iconObjPerdu.innerHTML = "";
        objetRecherche = 2;
    }
}

function texteLisible(hex) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#000" : "#fff";
}

function resetSelectOptions(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return null;
    const firstOption = select.querySelector("option");
    select.innerHTML = "";
    if (firstOption) select.appendChild(firstOption);
    return select;
}

function listerCategories(appliLanguage) {
    const selectCategorie = resetSelectOptions("categorie");
    if (!selectCategorie) return Promise.resolve();
    const lang = appliLanguage || document.documentElement.lang || "fr";

    return fetch(API + "/categories")
        .then(response => response.json())
        .then(data => {
            data.forEach(categorie => {
                const option = document.createElement("option");
                option.value = categorie.id;
                option.textContent = lang === "en" ? categorie.label_en : categorie.label_fr;
                selectCategorie.appendChild(option);
            });
        })
        .catch(error => console.error("Erreur lors de la récupération des catégories :", error));
}

function listerCouleurs(appliLanguage) {
    const selectCouleur = resetSelectOptions("couleurs");
    if (!selectCouleur) return Promise.resolve();
    const lang = appliLanguage || document.documentElement.lang || "fr";

    return fetch(API + "/colors")
        .then(response => response.json())
        .then(data => {
            data.forEach(couleur => {
                const option = document.createElement("option");
                option.value = couleur.id;
                option.textContent = lang === "en" ? couleur.label_en : couleur.label_fr;
                if (couleur.hex && couleur.hex.startsWith("#")) {
                    option.style.backgroundColor = couleur.hex;
                    option.style.color = texteLisible(couleur.hex);
                }
                selectCouleur.appendChild(option);
            });
        })
        .catch(error => console.error("Erreur lors de la récupération des couleurs :", error));
}

function listerVilles() {
    const selectVille = resetSelectOptions("villes");
    if (!selectVille) return Promise.resolve();

    return fetch(API + "/cities")
        .then(response => response.json())
        .then(data => {
            data.forEach(ville => {
                const option = document.createElement("option");
                option.value = ville.id;
                option.textContent = `${ville.name} (${ville.postal_code})`;
                selectVille.appendChild(option);
            });
        })
        .catch(error => console.error("Erreur lors de la récupération des villes :", error));
}

const selectCouleurEl = document.getElementById("couleurs");
if (selectCouleurEl) {
    selectCouleurEl.addEventListener("change", e => {
        const o = e.target.selectedOptions[0];
        if (!o) return;
        e.target.style.backgroundColor = o.style.backgroundColor || "";
        e.target.style.color = o.style.color || "";
    });
}

const formRecherche = document.getElementById("form");
if (formRecherche) {
    formRecherche.addEventListener("submit", e => {
        e.preventDefault();
        searchItems();
    });
}

async function searchItems() {
    if (objetRecherche === -1) {
        afficherMessage("Veuillez sélectionner si vous avez perdu ou trouvé un objet.", "danger");
        return;
    }

    const motcle = document.getElementById("q").value.trim();
    const ville = document.getElementById("villes").value;
    const categorie = document.getElementById("categorie").value;
    const couleur = document.getElementById("couleurs").value;

    if (!motcle && !ville && !categorie && !couleur) {
        afficherMessage("Veuillez saisir au moins un critère de recherche.", "danger");
        return;
    }

    const params = new URLSearchParams({ type_id: String(objetRecherche), page: "1", limit: "9" });
    if (categorie) params.append("category_id", categorie);
    if (ville) params.append("city_id", ville);
    if (couleur) params.append("color_id", couleur);
    if (motcle) params.append("q", motcle);

    location.href = "../index.html?" + params.toString() + "#recherche";
}

function rafraichirListesLangue() {
    const lang = document.documentElement.lang || "fr";
    const catVal = document.getElementById("categorie")?.value || "";
    const colVal = document.getElementById("couleurs")?.value || "";

    Promise.all([listerCategories(lang), listerCouleurs(lang)]).then(() => {
        const catEl = document.getElementById("categorie");
        const colEl = document.getElementById("couleurs");
        if (catEl && catVal) catEl.value = catVal;
        if (colEl && colVal) {
            colEl.value = colVal;
            const o = colEl.selectedOptions[0];
            if (o) {
                colEl.style.backgroundColor = o.style.backgroundColor || "";
                colEl.style.color = o.style.color || "";
            }
        }
    });
}

document.addEventListener("langchange", () => {
    if (user) afficherBienvenue();
    rafraichirListesLangue();
});

(async () => {
    try {
        user = await getUser();
        if (!user) {
            location.href = "/pages/login.html";
            return;
        }
        afficherBienvenue();
        await Promise.all([
            listerCategories(document.documentElement.lang),
            listerCouleurs(document.documentElement.lang),
            listerVilles()
        ]);
    } catch (err) {
        console.error("Erreur initialisation espace :", err);
    } finally {
        document.getElementById("main").classList.remove("invisible");
    }
})();

applyI18n();