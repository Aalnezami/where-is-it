import * as items from "../services/items.service.js";

const notFound = res => res.status(404).json({ error: "Annonce introuvable" });
const forbidden = res => res.status(403).json({ error: "Action non autorisée sur cette annonce" });
const toInt = v => { const n = Number.parseInt(v, 10); return n > 0 ? n : undefined; };
const getAuthUserId = req =>
  req.session?.userId ||
  req.session?.user?.id ||
  req.user?.id ||
  req.userId;

export function list(req, res) {
  const { type_id, category_id, city_id, color_id, q, page, limit } = req.query;
  res.json(items.searchItems({
    type_id: toInt(type_id), category_id: toInt(category_id),
    city_id: toInt(city_id), color_id: toInt(color_id),
    q: typeof q === "string" && q.trim() ? q.trim() : undefined,
    page: toInt(page) ?? 1,
    limit: Math.min(toInt(limit) ?? 9, 50)
  }));
}

export function mine(req, res) {
  const userId = getAuthUserId(req);
  if (!userId) return res.status(401).json({ error: "Non authentifié" });
  res.json(items.listUserItems(userId));
}

export function get(req, res) {
  const item = items.getItem(req.params.id);
  item ? res.json(item) : notFound(res);
}

export const first3 = (req, res) => res.json(items.first3());

export function create(req, res) {
  const userId = getAuthUserId(req);
  const b = req.body || {};

  const type_id = toInt(b.type_id);
  const category_id = toInt(b.category_id);
  const color_id = toInt(b.color_id);
  const city_id = toInt(b.city_id);
  const title = typeof b.title === "string" ? b.title.trim() : "";
  const place = typeof b.place === "string" ? b.place.trim() : "";
  const date = typeof b.date === "string" ? b.date.trim() : "";
  const description = typeof b.description === "string" && b.description.trim() ? b.description.trim() : null;

  if (!userId) {
    return res.status(401).json({ error: "Utilisateur non authentifié" });
  }
  if (!title || !place || !date || !type_id || !category_id || !color_id || !city_id || !req.file) {
    return res.status(400).json({ error: "Champs manquants, invalides ou photo absente" });
  }

  const photo = req.file.filename;

  try {
    const created = items.createItem({
      user_id: userId,
      type_id,
      title,
      description,
      category_id,
      color_id,
      place,
      city_id,
      date,
      photo
    });
    res.status(201).json(created);
  } catch (e) {
    if (e.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.status(400).json({ error: "Référence invalide (utilisateur, catégorie, couleur ou ville)" });
    }
    throw e;
  }
}

export function update(req, res) {
  const existing = items.getItem(req.params.id);
  if (!existing) return notFound(res);
  if (existing.user_id !== getAuthUserId(req)) return forbidden(res);

  const b = req.body || {};
  try {
    const updated = items.updateItem(req.params.id, {
      title: typeof b.title === "string" && b.title.trim() ? b.title.trim() : null,
      description: typeof b.description === "string" ? b.description.trim() : null,
      category_id: toInt(b.category_id) ?? null,
      color_id: toInt(b.color_id) ?? null,
      place: typeof b.place === "string" && b.place.trim() ? b.place.trim() : null,
      city_id: toInt(b.city_id) ?? null,
      date: typeof b.date === "string" && b.date.trim() ? b.date.trim() : null,
      status_id: toInt(b.status_id) ?? null
    });
    res.json(updated);
  } catch (e) {
    if (e.code === "SQLITE_CONSTRAINT_FOREIGNKEY" || e.code === "SQLITE_CONSTRAINT_CHECK") {
      return res.status(400).json({ error: "Valeur non autorisée" });
    }
    throw e;
  }
}

export function remove(req, res) {
  const existing = items.getItem(req.params.id);
  if (!existing) return notFound(res);
  if (existing.user_id !== getAuthUserId(req)) return forbidden(res);

  items.deleteItem(req.params.id) ? res.status(204).end() : notFound(res);
}

export function matches(req, res) {
  const userId = getAuthUserId(req);
  if (!userId) return res.status(401).json({ error: "Non authentifié" });

  const existing = items.getItem(req.params.id);
  if (!existing) return notFound(res);
  if (existing.user_id !== userId) return forbidden(res);

  res.json(items.getMatchingItems(req.params.id, 50));
}