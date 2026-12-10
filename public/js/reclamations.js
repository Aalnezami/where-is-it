/**
 * Réclamations et messages (claims, claimStatus 1..4, messages.body)
 */
const API = window.API || "/api";
let userReclamations = null;
let ongletActif = "received";

const STATUT_CLAIM = {
    1: { label: "En attente", cls: "bg-warning text-dark" },
    2: { label: "Acceptée", cls: "bg-success" },
    3: { label: "Refusée", cls: "bg-danger" },
    4: { label: "Clôturée", cls: "bg-secondary" }
};

function afficherMessage(message, type) {
    const messageContainer = document.getElementById("messageContainer");
    messageContainer.innerHTML = `<div class="text-center alert alert-${type}" role="alert">${message}</div>`;
    messageContainer.classList.remove("d-none");
}

async function chargerReclamations(mode = "received") {
    ongletActif = mode;
    const liste = document.getElementById("reclamationsListe");
    try {
        const res = await fetch(`${API}/claims?user_id=${userReclamations.id}&role=${mode}`);
        if (!res.ok) {
            liste.innerHTML = `<p class="text-center text-muted mb-0">Aucune réclamation pour le moment.</p>`;
            return;
        }
        const claims = await res.json();
        if (!Array.isArray(claims) || !claims.length) {
            liste.innerHTML = `<p class="text-center text-muted mb-0">${mode === "received" ? "Aucune demande reçue sur tes annonces." : "Aucune demande envoyée pour le moment."}</p>`;
            return;
        }

        liste.innerHTML = claims.map(c => {
            const st = STATUT_CLAIM[Number(c.status_id)] || STATUT_CLAIM[1];
            const dernierMessage = c.last_message || c.body || "";

            return `
              <div class="p-3 border rounded bg-white">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <strong>${c.item_title || "Annonce #" + c.item_id}</strong>
                  <span class="badge ${st.cls}">${c.status_label_fr || st.label}</span>
                </div>
                <p class="mb-2 small text-muted">${dernierMessage}</p>
                ${mode === "received" && Number(c.status_id) === 1 ? `
                  <div class="d-flex gap-2">
                    <button type="button" class="btn btn-sm btn-success" onclick="majStatutClaim(${c.id}, 2)">Accepter</button>
                    <button type="button" class="btn btn-sm btn-outline-danger" onclick="majStatutClaim(${c.id}, 3)">Refuser</button>
                  </div>
                ` : ""}
              </div>
            `;
        }).join("");
    } catch (err) {
        console.error("Erreur chargement réclamations :", err);
        liste.innerHTML = `<p class="text-center text-muted mb-0">Aucune réclamation disponible pour l'instant.</p>`;
    }
}

async function majStatutClaim(id, status_id) {
    try {
        const res = await fetch(`${API}/claims/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status_id })
        });
        if (!res.ok) {
            afficherMessage("Impossible de mettre à jour la réclamation.", "danger");
            return;
        }
        await chargerReclamations(ongletActif);
        afficherMessage("Statut de la réclamation mis à jour.", "success");
    } catch (err) {
        console.error("Erreur PUT claim :", err);
        afficherMessage("Erreur réseau.", "danger");
    }
}

document.getElementById("tabRecues").addEventListener("click", () => chargerReclamations("received"));
document.getElementById("tabEnvoyees").addEventListener("click", () => chargerReclamations("sent"));

(async () => {
    try {
        userReclamations = await getUser();
        if (!userReclamations) { location.href = "/pages/login.html"; return; }
        await chargerReclamations("received");
    } catch (err) {
        console.error("Erreur init reclamations :", err);
    } finally {
        document.getElementById("main").classList.remove("invisible");
    }
})();

applyI18n();