/**
 * Mes annonces (GET /api/items/mine, PUT /api/items/:id, DELETE /api/items/:id, GET /api/items/:id/matches)
 */
const API = window.API || "/api";
let userAnnonces = null;
let mesItems = [];
let activeMatchItemId = null;

function escText(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function construireSrcPhoto(photo) {
    if (!photo) return "";
    const s = String(photo).trim().replace(/\\/g, "/");
    if (s.startsWith("http://") || s.startsWith("https://")) return s;
    const filename = s.split("/").pop();
    return filename ? "/uploads/" + encodeURIComponent(filename) : "";
}

function afficherMessage(message, type) {
    const messageContainer = document.getElementById("messageContainer");
    if (!messageContainer) return;
    messageContainer.innerHTML = `<div class="text-center alert alert-${type}" role="alert">${message}</div>`;
    messageContainer.classList.remove("d-none");
}

function fermerSuggestions() {
    const section = document.getElementById("suggestionsSection");
    if (section) section.classList.add("d-none");
    activeMatchItemId = null;
}

function rendreMesAnnonces() {
    const container = document.getElementById("mesAnnoncesListe");
    if (!container) return;

    if (!mesItems.length) {
        container.innerHTML = `<p class="col-12 text-center text-muted mb-0">Aucune annonce publiée pour le moment.</p>`;
        return;
    }

    const lang = document.documentElement.lang === "en" ? "en" : "fr";

    container.innerHTML = mesItems.map(item => {
        const isFound = Number(item.type_id) === 2;
        const badgeTypeClass = isFound ? "bg-success" : "bg-danger";
        const badgeTypeText = lang === "en"
            ? (item.type_en || (isFound ? "Found" : "Lost"))
            : (item.type_fr || (isFound ? "Trouvé" : "Perdu"));

        const isReturned = Number(item.status_id) === 2;
        const badgeStatutClass = isReturned ? "bg-secondary" : "bg-primary";
        const badgeStatutText = lang === "en"
            ? (item.status_en || (isReturned ? "Returned" : "Open"))
            : (item.status_fr || (isReturned ? "Rendu" : "Ouvert"));

        const nextStatusId = isReturned ? 1 : 2;
        const actionLabel = isReturned
            ? (lang === "en" ? "Mark open" : "Marquer ouvert")
            : (lang === "en" ? "Mark returned" : "Marquer rendu");

        const villeTxt = item.city
            ? `${item.city}${item.postal_code ? ` (${item.postal_code})` : ""}`
            : "";
        const metaLigne = [villeTxt, item.place, item.date].filter(Boolean).join(" • ");

        const srcPhoto = construireSrcPhoto(item.photo);
        const imgHtml = srcPhoto
            ? `<img src="${escText(srcPhoto)}" class="card-img-top w-100" alt="${escText(item.title)}" style="height: 200px; object-fit: cover;" onerror="this.onerror=null;this.src='/img/default-item.svg'">`
            : `<div class="d-flex align-items-center justify-content-center bg-light text-muted small border-bottom" style="height: 200px;">Aucune photo</div>`;

        const matchBtnHtml = !isFound
            ? `<button type="button" class="btn btn-sm btn-outline-primary" onclick="voirSuggestions(${item.id})">${lang === "en" ? "Matches" : "Suggestions"}</button>`
            : "";

        return `
          <div class="col-12 col-md-6 col-lg-4">
            <article class="card h-100 border-0 shadow-sm overflow-hidden">
              ${imgHtml}
              <div class="card-body d-flex flex-column p-3">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <span class="badge ${badgeTypeClass}">${escText(badgeTypeText)}</span>
                  <span class="badge ${badgeStatutClass}">${escText(badgeStatutText)}</span>
                </div>
                <h2 class="h5 card-title mb-1">${escText(item.title)}</h2>
                <p class="text-muted small mb-2">${escText(metaLigne)}</p>
                <p class="card-text small mb-3 flex-grow-1">${escText(item.description || "Aucune description détaillée.")}</p>
                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2 border-top">
                  <div class="d-flex gap-2">
                    <button type="button" class="btn btn-sm btn-outline-dark" onclick="changerStatutItem(${item.id}, ${nextStatusId})">${escText(actionLabel)}</button>
                    ${matchBtnHtml}
                  </div>
                  <button type="button" class="btn btn-sm btn-outline-danger" onclick="supprimerAnnonce(${item.id})">${lang === "en" ? "Delete" : "Supprimer"}</button>
                </div>
              </div>
            </article>
          </div>
        `;
    }).join("");
}

async function voirSuggestions(itemId) {
    const section = document.getElementById("suggestionsSection");
    const liste = document.getElementById("suggestionsListe");
    const titleEl = document.getElementById("suggestionsTitle");
    const subEl = document.getElementById("suggestionsSub");
    if (!section || !liste) return;

    const lang = document.documentElement.lang === "en" ? "en" : "fr";
    activeMatchItemId = itemId;

    section.classList.remove("d-none");
    liste.innerHTML = `<p class="col-12 text-muted small mb-0">${lang === "en" ? "Searching matching items…" : "Recherche des annonces correspondantes…"}</p>`;
    section.scrollIntoView({ behavior: "smooth", block: "nearest" });

    try {
        const res = await fetch(`${API}/items/${itemId}/matches`, { credentials: "include" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const { source, matches = [] } = await res.json();

        if (titleEl) {
            titleEl.textContent = lang === "en"
                ? `Matches for: ${source.title}`
                : `Suggestions pour : ${source.title}`;
        }
        if (subEl) {
            subEl.textContent = lang === "en"
                ? "Opposite items with a compatibility score of at least 50 / 100."
                : "Annonces trouvées avec un score de correspondance d’au moins 50 / 100.";
        }

        if (!matches.length) {
            liste.innerHTML = `<p class="col-12 text-muted small mb-0">${
                lang === "en"
                    ? "No matching found items (score ≥ 50) at the moment."
                    : "Aucune annonce trouvée avec un score d’au moins 50 pour le moment."
            }</p>`;
            return;
        }

        liste.innerHTML = matches.map(m => {
            const srcPhoto = construireSrcPhoto(m.photo);
            const imgHtml = srcPhoto
                ? `<img src="${escText(srcPhoto)}" class="card-img-top w-100" alt="${escText(m.title)}" style="height: 170px; object-fit: cover;" onerror="this.onerror=null;this.src='/img/default-item.svg'">`
                : `<div class="d-flex align-items-center justify-content-center bg-light text-muted small border-bottom" style="height: 170px;">Aucune photo</div>`;

            const villeTxt = m.city ? `${m.city}${m.postal_code ? ` (${m.postal_code})` : ""}` : "";
            const metaLigne = [villeTxt, m.place, m.date].filter(Boolean).join(" • ");
            const catLabel = lang === "en" ? (m.category_en || m.category_fr) : m.category_fr;
            const colLabel = lang === "en" ? (m.color_en || m.color_fr) : m.color_fr;

            return `
              <div class="col-12 col-md-6 col-lg-4">
                <article class="card h-100 border shadow-sm overflow-hidden">
                  ${imgHtml}
                  <div class="card-body d-flex flex-column p-3">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                      <span class="badge bg-success">${lang === "en" ? "Found" : "Trouvé"}</span>
                      <span class="badge bg-dark">${m.match_score} / 100</span>
                    </div>
                    <h3 class="h5 card-title mb-1">${escText(m.title)}</h3>
                    <p class="text-muted small mb-1">${escText(metaLigne)}</p>
                    <p class="text-muted small mb-2">
                      <span class="dot_annonce" style="background:${escText(m.color_hex)}" aria-hidden="true"></span>
                      ${escText(catLabel)} • ${escText(colLabel)}
                    </p>
                    <p class="card-text small mb-0 flex-grow-1">${escText(m.description || "")}</p>
                  </div>
                </article>
              </div>
            `;
        }).join("");
    } catch (err) {
        console.error("Erreur matching :", err);
        liste.innerHTML = `<p class="col-12 text-danger small mb-0">${
            lang === "en" ? "Unable to load suggestions." : "Impossible de charger les suggestions."
        }</p>`;
    }
}

async function chargerMesAnnonces() {
    try {
        const res = await fetch(`${API}/items/mine`, { credentials: "include" });
        if (res.status === 401) {
            location.href = "/pages/login.html";
            return;
        }
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        mesItems = Array.isArray(data) ? data : (data.items || []);
        rendreMesAnnonces();
    } catch (err) {
        console.error("Erreur chargement mes annonces :", err);
        afficherMessage("Impossible de charger tes annonces.", "danger");
    }
}

async function changerStatutItem(id, status_id) {
    try {
        const res = await fetch(`${API}/items/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ status_id })
        });
        if (!res.ok) {
            afficherMessage("Erreur lors de la mise à jour du statut.", "danger");
            return;
        }
        await chargerMesAnnonces();
        afficherMessage("Statut mis à jour.", "success");
    } catch (err) {
        console.error("Erreur PUT item :", err);
        afficherMessage("Erreur réseau.", "danger");
    }
}

async function supprimerAnnonce(id) {
    if (!confirm("Supprimer définitivement cette annonce ?")) return;
    try {
        const res = await fetch(`${API}/items/${id}`, {
            method: "DELETE",
            credentials: "include"
        });
        if (!res.ok) {
            afficherMessage("Erreur lors de la suppression.", "danger");
            return;
        }
        if (activeMatchItemId === id) fermerSuggestions();
        await chargerMesAnnonces();
        afficherMessage("Annonce supprimée.", "success");
    } catch (err) {
        console.error("Erreur DELETE item :", err);
        afficherMessage("Erreur réseau.", "danger");
    }
}

document.addEventListener("langchange", () => {
    if (mesItems.length) rendreMesAnnonces();
    if (activeMatchItemId !== null) voirSuggestions(activeMatchItemId);
});

(async () => {
    try {
        userAnnonces = await getUser();
        if (!userAnnonces) { location.href = "/pages/login.html"; return; }
        await chargerMesAnnonces();
    } catch (err) {
        console.error("Erreur init mes-annonces :", err);
    } finally {
        document.getElementById("main").classList.remove("invisible");
    }
})();

applyI18n();