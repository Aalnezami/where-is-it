import db from "../db/database.js";

const SELECT = `SELECT items.id, items.user_id,
  items.type_id, itemType.label_fr AS type_fr, itemType.label_en AS type_en, itemType.hex AS type_hex,
  items.title, items.description,
  items.category_id, categories.label_fr AS category_fr, categories.label_en AS category_en,
  items.color_id, colors.label_fr AS color_fr, colors.label_en AS color_en, colors.hex AS color_hex,
  items.place, items.city_id, cities.name AS city, cities.postal_code,
  items.date, items.photo,
  items.status_id, itemStatus.label_fr AS status_fr, itemStatus.label_en AS status_en, itemStatus.hex AS status_hex,
  items.created_at
  FROM items
  JOIN itemType ON itemType.id = items.type_id
  JOIN categories ON categories.id = items.category_id
  JOIN colors ON colors.id = items.color_id
  JOIN cities ON cities.id = items.city_id
  JOIN itemStatus ON itemStatus.id = items.status_id`;

export function searchItems({ type_id, category_id, city_id, color_id, q, page = 1, limit = 9 }) {
  const where = ["items.status_id = 1"];
  const params = {};
  if (type_id)     { where.push("items.type_id = @type_id");         params.type_id = type_id; }
  if (category_id) { where.push("items.category_id = @category_id"); params.category_id = category_id; }
  if (city_id)     { where.push("items.city_id = @city_id");         params.city_id = city_id; }
  if (color_id)    { where.push("items.color_id = @color_id");       params.color_id = color_id; }
  if (q)           { where.push("(items.title LIKE @q OR items.description LIKE @q)"); params.q = `%${q}%`; }

  const clause = "WHERE " + where.join(" AND ");
  const total = db.prepare(`SELECT COUNT(*) AS n FROM items ${clause}`).get(params).n;
  const items = db.prepare(`${SELECT} ${clause} ORDER BY items.date DESC, items.id DESC LIMIT @limit OFFSET @offset`)
                  .all({ ...params, limit, offset: (page - 1) * limit });

  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export const listUserItems = userId =>
  db.prepare(`${SELECT} WHERE items.user_id = ? ORDER BY items.created_at DESC, items.id DESC`).all(userId);

export const getItem = id =>
  db.prepare(`${SELECT} WHERE items.id = ?`).get(id);

export const first3 = () =>
  db.prepare(`${SELECT} WHERE items.status_id = 1 ORDER BY items.date DESC, items.id DESC LIMIT 3`).all();

export function createItem(i) {
  const { user_id, type_id, title, description = null, category_id, color_id, place, city_id, date, photo } = i;
  const info = db.prepare(
    `INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
     VALUES (@user_id, @type_id, @title, @description, @category_id, @color_id, @place, @city_id, @date, @photo)`
  ).run({ user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo });
  return getItem(info.lastInsertRowid);
}

export function updateItem(id, f) {
  const {
    title = null,
    description = null,
    category_id = null,
    color_id = null,
    place = null,
    city_id = null,
    date = null,
    status_id = null
  } = f;

  db.prepare(
    `UPDATE items SET
       title = COALESCE(@title, title),
       description = COALESCE(@description, description),
       category_id = COALESCE(@category_id, category_id),
       color_id = COALESCE(@color_id, color_id),
       place = COALESCE(@place, place),
       city_id = COALESCE(@city_id, city_id),
       date = COALESCE(@date, date),
       status_id = COALESCE(@status_id, status_id)
     WHERE id = @id`
  ).run({ title, description, category_id, color_id, place, city_id, date, status_id, id });

  return getItem(id);
}

export const deleteItem = id =>
  db.prepare("DELETE FROM items WHERE id = ?").run(id).changes > 0;

// regles de matching : 40% catégorie, 20% couleur, 20% lieu, 10% date, 10% mots-clés
const STOP_WORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "d", "et", "ou", "a", "à",
  "en", "dans", "sur", "avec", "sans", "pour", "par", "au", "aux", "ce", "cet",
  "cette", "ces", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses",
  "qui", "que", "quoi", "dont", "est", "sont", "été", "etre", "être",
  "objet", "perdu", "perdue", "trouve", "trouvé", "trouvee", "trouvée"
]);

function extraireMotsCles(texte) {
  if (!texte) return new Set();
  const tokens = String(texte)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(m => m.length >= 3 && !STOP_WORDS.has(m));
  return new Set(tokens);
}

function normaliserLieu(place) {
  return String(place || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function ecartJours(dateA, dateB) {
  if (!dateA || !dateB) return Infinity;
  const msA = Date.parse(`${dateA}T00:00:00Z`);
  const msB = Date.parse(`${dateB}T00:00:00Z`);
  if (Number.isNaN(msA) || Number.isNaN(msB)) return Infinity;
  return Math.abs(msA - msB) / (1000 * 60 * 60 * 24);
}

export function getMatchingItems(itemId, minScore = 50) {
  const source = getItem(itemId);
  if (!source) return null;

  // On ne cherche que sur les annonces opposées (Perdu <-> Trouvé : type 1 <-> 2)
  const oppositeTypeId = Number(source.type_id) === 1 ? 2 : 1;

  const candidates = db.prepare(`
    SELECT
      i.*,
      t.label_fr AS type_fr, t.label_en AS type_en, t.hex AS type_hex,
      c.label_fr AS category_fr, c.label_en AS category_en,
      col.label_fr AS color_fr, col.label_en AS color_en, col.hex AS color_hex,
      s.label_fr AS status_fr, s.label_en AS status_en, s.hex AS status_hex,
      ci.name AS city, ci.postal_code
    FROM items i
    JOIN itemType t ON t.id = i.type_id
    JOIN categories c ON c.id = i.category_id
    JOIN colors col ON col.id = i.color_id
    JOIN itemStatus s ON s.id = i.status_id
    JOIN cities ci ON ci.id = i.city_id
    WHERE i.id != ?
      AND i.type_id = ?
      AND i.status_id = 1
  `).all(Number(itemId), oppositeTypeId);

  const srcLieu = normaliserLieu(source.place);
  const srcMots = extraireMotsCles(`${source.title || ""} ${source.description || ""}`);

  const matches = [];

  for (const cand of candidates) {
    let score = 0;
    const details = [];

    if (Number(cand.category_id) === Number(source.category_id)) {
      score += 40;
      details.push("category");
    }
    if (Number(cand.color_id) === Number(source.color_id)) {
      score += 20;
      details.push("color");
    }
    if (srcLieu && normaliserLieu(cand.place) === srcLieu) {
      score += 20;
      details.push("place");
    }
    if (ecartJours(source.date, cand.date) < 3) {
      score += 10;
      details.push("date");
    }

    const candMots = extraireMotsCles(`${cand.title || ""} ${cand.description || ""}`);
    let communs = 0;
    for (const mot of srcMots) {
      if (candMots.has(mot)) communs++;
    }
    if (communs > 0) {
      score += 10;
      details.push("keywords");
    }

    if (score >= minScore) {
      matches.push({
        ...cand,
        match_score: score,
        match_reasons: details
      });
    }
  }

  matches.sort((a, b) => b.match_score - a.match_score || b.date.localeCompare(a.date));
  return { source, matches };
}