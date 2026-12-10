/**
 * Publication d'un objet avec photo obligatoire (FormData -> POST /api/items)
 */
const API = window.API || "/api";
let userPublier = null;

function texteLisible(hex) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#000" : "#fff";
}

function afficherMessage(message, type) {
    const messageContainer = document.getElementById("messageContainer");
    if (!messageContainer) return;
    messageContainer.innerHTML = `<div class="text-center alert alert-${type}" role="alert">${message}</div>`;
    messageContainer.classList.remove("d-none");
}

function listerCategories(appliLanguage) {
    const lang = appliLanguage || document.documentElement.lang || "fr";
    return fetch(API + "/categories")
        .then(r => r.json())
        .then(data => {
            const select = document.getElementById("categorie");
            if (!select) return;
            data.forEach(cat => {
                const opt = document.createElement("option");
                opt.value = cat.id;
                opt.textContent = lang === "en" ? cat.label_en : cat.label_fr;
                select.appendChild(opt);
            });
        })
        .catch(err => console.error("Erreur catégories :", err));
}

function listerCouleurs(appliLanguage) {
    const lang = appliLanguage || document.documentElement.lang || "fr";
    return fetch(API + "/colors")
        .then(r => r.json())
        .then(data => {
            const select = document.getElementById("couleurs");
            if (!select) return;
            data.forEach(col => {
                const opt = document.createElement("option");
                opt.value = col.id;
                opt.textContent = lang === "en" ? col.label_en : col.label_fr;
                if (col.hex && col.hex.startsWith("#")) {
                    opt.style.backgroundColor = col.hex;
                    opt.style.color = texteLisible(col.hex);
                }
                select.appendChild(opt);
            });
        })
        .catch(err => console.error("Erreur couleurs :", err));
}

function listerVilles() {
    return fetch(API + "/cities")
        .then(r => r.json())
        .then(data => {
            const select = document.getElementById("villes");
            if (!select) return;
            data.forEach(ville => {
                const opt = document.createElement("option");
                opt.value = ville.id;
                opt.textContent = `${ville.name} (${ville.postal_code})`;
                select.appendChild(opt);
            });
        })
        .catch(err => console.error("Erreur villes :", err));
}

document.getElementById("couleurs").addEventListener("change", e => {
    const o = e.target.selectedOptions[0];
    if (!o) return;
    e.target.style.backgroundColor = o.style.backgroundColor || "";
    e.target.style.color = o.style.color || "";
});

document.getElementById("publishForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!userPublier) return;

    const userId = userPublier.id || userPublier.user?.id;
    const typeRadio = document.querySelector('input[name="type_id"]:checked');
    const type_id = typeRadio ? Number(typeRadio.value) : 1;
    const title = document.getElementById("title").value.trim();
    const category_id = document.getElementById("categorie").value;
    const color_id = document.getElementById("couleurs").value;
    const city_id = document.getElementById("villes").value;
    const place = document.getElementById("place").value.trim();
    const date = document.getElementById("date").value;
    const photoInput = document.getElementById("photo");
    const photoFile = photoInput && photoInput.files ? photoInput.files[0] : null;
    const description = document.getElementById("description").value.trim();

    if (!title || !category_id || !color_id || !city_id || !place || !date || !photoFile) {
        afficherMessage("Veuillez remplir tous les champs obligatoires et ajouter une photo.", "danger");
        return;
    }

    const formData = new FormData();
    if (userId) formData.append("user_id", String(userId));
    formData.append("type_id", String(type_id));
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category_id", String(category_id));
    formData.append("color_id", String(color_id));
    formData.append("city_id", String(city_id));
    formData.append("place", place);
    formData.append("date", date);
    formData.append("status_id", "1");
    formData.append("photo", photoFile);

    try {
        const res = await fetch(API + "/items", {
            method: "POST",
            credentials: "include",
            body: formData
        });

        const rawText = await res.text();
        let data = {};
        try {
            data = rawText ? JSON.parse(rawText) : {};
        } catch {
            data = { error: rawText || "Réponse serveur invalide" };
        }

        if (!res.ok) {
            afficherMessage(data.error || `Erreur lors de la publication (${res.status}).`, "danger");
            return;
        }

        afficherMessage("Annonce publiée avec succès.", "success");
        document.getElementById("publishForm").reset();
        document.getElementById("couleurs").style.backgroundColor = "";
        document.getElementById("couleurs").style.color = "";
    } catch (err) {
        console.error("Erreur publication :", err);
        afficherMessage("Impossible de contacter le serveur.", "danger");
    }
});

(async () => {
    try {
        userPublier = await getUser();
        if (!userPublier) { location.href = "/pages/login.html"; return; }
        await Promise.all([
            listerCategories(document.documentElement.lang),
            listerCouleurs(document.documentElement.lang),
            listerVilles()
        ]);
    } catch (err) {
        console.error("Erreur init publier :", err);
    } finally {
        document.getElementById("main").classList.remove("invisible");
    }
})();

const SVG_CHECK_TYPE = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-check2" viewBox="0 0 16 16">
  <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0"/>
</svg>`;

function majCheckTypeAnnonce() {
  const checked = document.querySelector('input[name="type_id"]:checked');
  const val = checked ? Number(checked.value) : 1;
  const checkLost = document.getElementById("check_lost");
  const checkFound = document.getElementById("check_found");
  const labelLost = document.querySelector('label[for="typeLost"]');
  const labelFound = document.querySelector('label[for="typeFound"]');

  if (checkLost) checkLost.innerHTML = val === 1 ? SVG_CHECK_TYPE : "";
  if (checkFound) checkFound.innerHTML = val === 2 ? SVG_CHECK_TYPE : "";

  if (labelLost) labelLost.classList.toggle("active", val === 1);
  if (labelFound) labelFound.classList.toggle("active", val === 2);
}

document.querySelectorAll('input[name="type_id"]').forEach(radio => {
  radio.addEventListener("change", majCheckTypeAnnonce);
});

majCheckTypeAnnonce();

applyI18n();