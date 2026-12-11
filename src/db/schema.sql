-- Where is it ? : schéma de la base SQLite
-- Exécuté à chaque démarrage : "IF NOT EXISTS" évite de recréer les tables.

-- 1) Les comptes
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nom           TEXT NOT NULL,
  prenom        TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,            -- un seul compte par e-mail
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
); 

-- 2) Les annonces (objets perdus ou trouvés)
CREATE TABLE IF NOT EXISTS items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type_id     INTEGER NOT NULL REFERENCES itemType(id),
  title       TEXT NOT NULL,
  description TEXT,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  color_id    INTEGER NOT NULL REFERENCES colors(id),
  place       TEXT NOT NULL,
  city_id     INTEGER NOT NULL REFERENCES cities(id),
  date        TEXT NOT NULL,                     -- format AAAA-MM-JJ
  photo       TEXT,                              -- chemin du fichier (phase 5)
  status_id   INTEGER NOT NULL DEFAULT 1 REFERENCES itemStatus(id),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3) Les réclamations ("cet objet est à moi")
CREATE TABLE IF NOT EXISTS claims (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id    INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  claimant_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status_id  INTEGER NOT NULL DEFAULT 1 REFERENCES claimStatus(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (item_id, claimant_id)
);

-- 4) Les catégories 
CREATE TABLE IF NOT EXISTS categories (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  label_fr TEXT NOT NULL UNIQUE,
  label_en TEXT NOT NULL
);

-- 5) Les couleurs
CREATE TABLE IF NOT EXISTS colors (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  label_fr TEXT NOT NULL UNIQUE,
  label_en TEXT NOT NULL,
  hex      TEXT NOT NULL                 -- couleur d'affichage
);

-- 6) les types d'objets (perdu ou trouvé)
CREATE TABLE IF NOT EXISTS itemType (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  label_fr TEXT NOT NULL UNIQUE,
  label_en TEXT NOT NULL,
  hex      TEXT NOT NULL                -- couleur d'affichage
);

-- 7) les statuts des objets (ouvert ou rendu)
CREATE TABLE IF NOT EXISTS itemStatus (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  label_fr TEXT NOT NULL UNIQUE,
  label_en TEXT NOT NULL,
  hex      TEXT NOT NULL                -- couleur d'affichage
);

-- 8) les statuts des réclamations
CREATE TABLE IF NOT EXISTS claimStatus (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  label_fr TEXT NOT NULL UNIQUE,
  label_en TEXT NOT NULL,
  hex      TEXT NOT NULL                -- couleur d'affichage
);

-- 9) les messages entre le propriétaire de l'objet et le réclamant
CREATE TABLE IF NOT EXISTS messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  claim_id   INTEGER NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
  sender_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body       TEXT NOT NULL,
  read_at    TEXT,                                -- NULL = pas encore lu
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 10) les villes
CREATE TABLE IF NOT EXISTS cities (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  UNIQUE (name, postal_code)
);


-- Données initiales pour les tables de référence
INSERT OR IGNORE INTO itemType (label_fr, label_en, hex) 
VALUES
  ('Perdu', 'Lost', '#D6382F'), 
  ('Trouvé', 'Found', '#0E7C66');

INSERT OR IGNORE INTO itemStatus (label_fr, label_en, hex) 
VALUES
  ('Ouvert', 'Open', '#3B6EA5'), 
  ('Rendu', 'Returned', '#6B7280');

INSERT OR IGNORE INTO claimStatus (label_fr, label_en, hex) 
VALUES
  ('En attente', 'Pending', '#9A6700'), 
  ('Acceptée', 'Accepted', '#2F7D4F'),
  ('Refusée', 'Refused', '#B3382C'), 
  ('Clôturée', 'Closed', '#6B7280');

INSERT OR IGNORE INTO cities (name, postal_code) 
VALUES
  ('Brest', '29200'), 
  ('Quimper', '29000'), 
  ('Morlaix', '29600'), 
  ('Lorient', '56100'), 
  ('Rennes', '35000');

INSERT OR IGNORE INTO categories (label_fr, label_en) 
VALUES 
  ('Clés', 'Keys'),
  ('Téléphones', 'Phones'),
  ('Ordinateurs et tablettes', 'Laptops and tablets'),
  ('Écouteurs et casques', 'Earbuds and headphones'),
  ('Chargeurs et câbles', 'Chargers and cables'),
  ('Clés USB et disques', 'USB drives and disks'),
  ('Calculatrices', 'Calculators'),
  ('Appareils photo', 'Cameras'),
  ('Sacs', 'Bags'),
  ('Portefeuilles et porte-monnaie', 'Wallets and purses'),
  ('Cartes et papiers', 'Cards and papers'),
  ('Livres et cahiers', 'Books and notebooks'),
  ('Trousses et fournitures', 'Pencil cases and stationery'),
  ('Vêtements', 'Clothing'),
  ('Chaussures', 'Shoes'),
  ('Accessoires (écharpes, gants, bonnets)', 'Accessories (scarves, gloves, hats)'),
  ('Lunettes', 'Glasses'),
  ('Montres et bijoux', 'Watches and jewellery'),
  ('Parapluies', 'Umbrellas'),
  ('Gourdes et bouteilles', 'Water bottles and flasks'),
  ('Vélos et trottinettes', 'Bikes and scooters'),
  ('Matériel de sport', 'Sports gear'),
  ('Instruments de musique', 'Musical instruments'),
  ('Autre', 'Other');

INSERT OR IGNORE INTO colors (label_fr, label_en, hex) VALUES
  ('Noir', 'Black', '#222222'),
  ('Blanc', 'White', '#FFFFFF'),
  ('Gris', 'Grey', '#8a8f94'),
  ('Beige', 'Beige', '#D9C5A0'),
  ('Marron', 'Brown', '#7a5232'),
  ('Rouge', 'Red', '#b3382c'),
  ('Rose', 'Pink', '#E88AA8'),
  ('Orange', 'Orange', '#E8892B'),
  ('Jaune', 'Yellow', '#F2C230'),
  ('Vert', 'Green', '#4c8a5a'),
  ('Turquoise', 'Turquoise', '#2BB3B1'),
  ('Bleu clair', 'Light blue', '#8CC4EC'),
  ('Bleu', 'Blue', '#3b6ea5'),
  ('Violet', 'Purple', '#7B4FA3'),
  ('Doré', 'Gold', '#C9A227'),
  ('Argenté', 'Silver', '#C0C0C0'),
  ('Transparent', 'Clear', '#DDEBF0'),
  ('Multicolore', 'Multicolour', 'linear-gradient(90deg,#b3382c,#F2C230,#4c8a5a,#3b6ea5)');


-- Index : accélèrent la recherche par catégorie, type et date
CREATE INDEX IF NOT EXISTS idx_items_user ON items (user_id);
CREATE INDEX IF NOT EXISTS idx_claims_claimant ON claims (claimant_id);
CREATE INDEX IF NOT EXISTS idx_items_search ON items (category_id, type_id, date);
CREATE INDEX IF NOT EXISTS idx_messages_claim ON messages (claim_id, created_at);
CREATE INDEX IF NOT EXISTS idx_items_city ON items (city_id);


-- donnes de test
INSERT OR IGNORE INTO users (nom, prenom, email, password_hash)
VALUES
('Martin', 'Lucas', 'lucas.martin@test.fr', '$2b$10$.yd.8f9qJGvYRxeyDHQH7emiRb7c.iT/gHXMREJ4rFxIMc2dEdFsa'),
('Le Goff', 'Emma', 'emma.legoff@test.fr', '$2b$10$.yd.8f9qJGvYRxeyDHQH7emiRb7c.iT/gHXMREJ4rFxIMc2dEdFsa'),
('Bernard', 'Adam', 'adam.bernard@test.fr', '$2b$10$.yd.8f9qJGvYRxeyDHQH7emiRb7c.iT/gHXMREJ4rFxIMc2dEdFsa'),
('Moreau', 'Sarah', 'sarah.moreau@test.fr', '$2b$10$.yd.8f9qJGvYRxeyDHQH7emiRb7c.iT/gHXMREJ4rFxIMc2dEdFsa'),
('Petit', 'Thomas', 'thomas.petit@test.fr', '$2b$10$.yd.8f9qJGvYRxeyDHQH7emiRb7c.iT/gHXMREJ4rFxIMc2dEdFsa'),
('Dubois', 'Lina', 'lina.dubois@test.fr', '$2b$10$.yd.8f9qJGvYRxeyDHQH7emiRb7c.iT/gHXMREJ4rFxIMc2dEdFsa');


-- 1 : Lunettes de soleil noires
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lucas.martin@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Lunettes de soleil noires',
    'Lunettes de soleil à monture noire épaisse.',
    (SELECT id FROM categories WHERE label_fr = 'Lunettes'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Bibliothèque universitaire',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-10',
    'lunettes de soleil.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Lunettes de soleil noires'
);

-- 2 : Chargeur de téléphone blanc et câble rouge
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'emma.legoff@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Chargeur de téléphone blanc et câble rouge',
    'Adaptateur secteur blanc avec câble rouge branché.',
    (SELECT id FROM categories WHERE label_fr = 'Chargeurs et câbles'),
    (SELECT id FROM colors WHERE label_fr = 'Blanc'),
    'Salle informatique 204',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-11',
    'chargeur de téléphone.webp'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Chargeur de téléphone blanc et câble rouge'
);

-- 3 : Parapluie pliant bleu marine
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'adam.bernard@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Parapluie pliant bleu marine',
    'Parapluie pliant bleu avec poignée noire et dragonne.',
    (SELECT id FROM categories WHERE label_fr = 'Parapluies'),
    (SELECT id FROM colors WHERE label_fr = 'Bleu'),
    'Amphithéâtre A',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-12',
    'parapluie pliant.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Parapluie pliant bleu marine'
);

-- 4 : Écouteurs sans fil noirs
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'sarah.moreau@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Écouteurs sans fil noirs',
    'Écouteurs sans fil noirs avec leur boîtier de charge ouvert.',
    (SELECT id FROM categories WHERE label_fr = 'Écouteurs et casques'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Cafétéria',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-13',
    'écouteurs sans fil.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Écouteurs sans fil noirs'
);

-- 5 : Sac à dos noir
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'thomas.petit@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Sac à dos noir',
    'Petit sac à dos noir avec fermeture éclair et poche avant.',
    (SELECT id FROM categories WHERE label_fr = 'Sacs'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Hall du bâtiment C',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-14',
    'sac à dos noir.webp'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Sac à dos noir'
);

-- 6 : Gourde en inox verte
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lina.dubois@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Gourde en inox verte',
    'Gourde en inox vert clair avec bouchon à anse.',
    (SELECT id FROM categories WHERE label_fr = 'Gourdes et bouteilles'),
    (SELECT id FROM colors WHERE label_fr = 'Vert'),
    'Terrain de sport',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-15',
    'gourde en inox.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Gourde en inox verte'
);

-- 7 : Trousse de clés et effets personnels
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lucas.martin@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Trousse de clés et effets personnels',
    'Trousseau de clés avec porte-clés tressé posé sur un bureau.',
    (SELECT id FROM categories WHERE label_fr = 'Clés'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Couloir bâtiment A',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-16',
    'trousses de cles.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Trousse de clés et effets personnels'
);

-- 8 : Correspondance forte avec "Lunettes de soleil noires" (100/100)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'emma.legoff@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Lunettes de soleil noires trouvées',
    'Lunettes de soleil à monture noire épaisse posées sur une table.',
    (SELECT id FROM categories WHERE label_fr = 'Lunettes'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Bibliothèque universitaire',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-11',
    'lunettes de soleil.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Lunettes de soleil noires trouvées'
);

-- 9 : Correspondance forte avec "Parapluie pliant bleu marine" (100/100)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'sarah.moreau@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Parapluie pliant bleu marine trouvé',
    'Parapluie pliant bleu avec poignée noire et dragonne.',
    (SELECT id FROM categories WHERE label_fr = 'Parapluies'),
    (SELECT id FROM colors WHERE label_fr = 'Bleu'),
    'Amphithéâtre A',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-13',
    'parapluie pliant.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Parapluie pliant bleu marine trouvé'
);

-- 10 : Correspondance forte avec "Sac à dos noir" (100/100)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lina.dubois@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Sac à dos noir trouvé',
    'Petit sac à dos noir avec fermeture éclair et poche avant.',
    (SELECT id FROM categories WHERE label_fr = 'Sacs'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Hall du bâtiment C',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-15',
    'sac à dos noir.webp'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Sac à dos noir trouvé'
);

-- 11 : Annonce PERDUE "Écouteurs sans fil noirs" (match avec annonce 4 : 90/100)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lucas.martin@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Écouteurs sans fil noirs perdus',
    'Écouteurs sans fil noirs avec leur boîtier de charge.',
    (SELECT id FROM categories WHERE label_fr = 'Écouteurs et casques'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Cafétéria',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-14',
    'écouteurs sans fil.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Écouteurs sans fil noirs perdus'
);

-- 12 : Annonce PERDUE "Chargeur de téléphone blanc et câble rouge" (match avec annonce 2 : 90/100)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'thomas.petit@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Chargeur de téléphone blanc et câble rouge perdu',
    'Adaptateur secteur blanc avec câble rouge.',
    (SELECT id FROM categories WHERE label_fr = 'Chargeurs et câbles'),
    (SELECT id FROM colors WHERE label_fr = 'Blanc'),
    'Salle informatique 204',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-12',
    'chargeur de téléphone.webp'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Chargeur de téléphone blanc et câble rouge perdu'
);

-- 13 : Annonce PERDUE "Gourde en inox verte" (match avec annonce 6 : 90/100)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'adam.bernard@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Gourde en inox verte perdue',
    'Gourde en inox vert clair avec bouchon à anse.',
    (SELECT id FROM categories WHERE label_fr = 'Gourdes et bouteilles'),
    (SELECT id FROM colors WHERE label_fr = 'Vert'),
    'Terrain de sport',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-16',
    'gourde en inox.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Gourde en inox verte perdue'
);

-- 14 : Annonce PERDUE "Trousse de clés et effets personnels" (match avec annonce 7 : 90/100)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'emma.legoff@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Trousse de clés et effets personnels perdue',
    'Trousseau de clés avec porte-clés tressé.',
    (SELECT id FROM categories WHERE label_fr = 'Clés'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Couloir bâtiment A',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-17',
    'trousses de cles.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Trousse de clés et effets personnels perdue'
);

-- 15 : Score 70/100 avec "Lunettes de soleil noires" (10/11/2026, Lunettes, Noir, BU)
-- Catégorie (40) + Couleur (20) + Mot-clé "lunettes" (10) ; lieu différent + écart > 3j
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lina.dubois@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Paire de lunettes trouvée',
    'Monture sombre laissée sur un banc.',
    (SELECT id FROM categories WHERE label_fr = 'Lunettes'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Cafétéria',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-20',
    'lunettes de soleil.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Paire de lunettes trouvée'
);

-- 16 : Score 60/100 avec "Parapluie pliant bleu marine" (12/11/2026, Parapluies, Bleu, Amphi A)
-- Catégorie (40) + Couleur (20) ; lieu différent, écart > 3j, pas de mot-clé commun
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'emma.legoff@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Modèle trouvé près du parking',
    'Oublié après un cours du matin.',
    (SELECT id FROM categories WHERE label_fr = 'Parapluies'),
    (SELECT id FROM colors WHERE label_fr = 'Bleu'),
    'Parking nord',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-22',
    'parapluie pliant.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Modèle trouvé près du parking'
);

-- 17 : Score 50/100 avec "Sac à dos noir" (14/11/2026, Sacs, Noir, Hall bâtiment C)
-- Catégorie (40) + Date < 3j (10) ; couleur différente, lieu différent, pas de mot-clé commun
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'sarah.moreau@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Affaire trouvée au gymnase',
    'Posée près des vestiaires en fin de journée.',
    (SELECT id FROM categories WHERE label_fr = 'Sacs'),
    (SELECT id FROM colors WHERE label_fr = 'Gris'),
    'Gymnase',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-15',
    'sac à dos noir.webp'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Affaire trouvée au gymnase'
);

-- 18 : Score 80/100 avec "Écouteurs sans fil noirs perdus" (14/11/2026, Écouteurs et casques, Noir, Cafétéria)
-- Catégorie (40) + Couleur (20) + Lieu (20) ; écart > 3j, pas de mot-clé commun
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'thomas.petit@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Matériel audio trouvé',
    'Déposé au comptoir en fin de service.',
    (SELECT id FROM categories WHERE label_fr = 'Écouteurs et casques'),
    (SELECT id FROM colors WHERE label_fr = 'Noir'),
    'Cafétéria',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-25',
    'écouteurs sans fil.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Matériel audio trouvé'
);

-- 19 : Score 70/100 avec "Gourde en inox verte perdue" (16/11/2026, Gourdes et bouteilles, Vert, Terrain de sport)
-- Catégorie (40) + Lieu (20) + Mot-clé "gourde" (10) ; couleur différente, écart > 3j
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lucas.martin@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Trouvé'),
    'Gourde oubliée après entraînement',
    'Laissée sur le banc du stade.',
    (SELECT id FROM categories WHERE label_fr = 'Gourdes et bouteilles'),
    (SELECT id FROM colors WHERE label_fr = 'Bleu'),
    'Terrain de sport',
    (SELECT id FROM cities WHERE name = 'Brest' AND postal_code = '29200'),
    '2026-11-28',
    'gourde en inox.jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Gourde oubliée après entraînement'
);


-- 20 : Camping Car (Perdu)
INSERT INTO items (user_id, type_id, title, description, category_id, color_id, place, city_id, date, photo)
SELECT
    (SELECT id FROM users WHERE email = 'lucas.martin@test.fr'),
    (SELECT id FROM itemType WHERE label_fr = 'Perdu'),
    'Camping Car',
    'Normalement il est rose ...',
    (SELECT id FROM categories WHERE label_fr = 'Autre'),
    (SELECT id FROM colors WHERE label_fr = 'Rose'),
    'sur le parking du théâtre',
    (SELECT id FROM cities WHERE name = 'Quimper' AND postal_code = '29000'),
    '2026-12-11',
    'OIP (1).jpg'
WHERE NOT EXISTS (
    SELECT 1 FROM items WHERE title = 'Camping Car'
);

UPDATE items SET photo = 'OIP (1).jpg' WHERE title = 'Camping Car';


-- Assure les noms de photos :
UPDATE items SET photo = 'lunettes de soleil.jpg' WHERE title = 'Paire de lunettes trouvée';
UPDATE items SET photo = 'parapluie pliant.jpg' WHERE title = 'Modèle trouvé près du parking';
UPDATE items SET photo = 'sac à dos noir.webp' WHERE title = 'Affaire trouvée au gymnase';
UPDATE items SET photo = 'écouteurs sans fil.jpg' WHERE title = 'Matériel audio trouvé';
UPDATE items SET photo = 'gourde en inox.jpg' WHERE title = 'Gourde oubliée après entraînement';

-- Assure les noms de photos sur ces annonces :
UPDATE items SET photo = 'lunettes de soleil.jpg' WHERE title = 'Lunettes de soleil noires trouvées';
UPDATE items SET photo = 'parapluie pliant.jpg' WHERE title = 'Parapluie pliant bleu marine trouvé';
UPDATE items SET photo = 'sac à dos noir.webp' WHERE title = 'Sac à dos noir trouvé';
UPDATE items SET photo = 'écouteurs sans fil.jpg' WHERE title = 'Écouteurs sans fil noirs perdus';
UPDATE items SET photo = 'chargeur de téléphone.webp' WHERE title = 'Chargeur de téléphone blanc et câble rouge perdu';
UPDATE items SET photo = 'gourde en inox.jpg' WHERE title = 'Gourde en inox verte perdue';
UPDATE items SET photo = 'trousses de cles.jpg' WHERE title = 'Trousse de clés et effets personnels perdue';

UPDATE items SET photo = 'lunettes de soleil.jpg' WHERE title = 'Lunettes de soleil noires';
UPDATE items SET photo = 'chargeur de téléphone.webp' WHERE title = 'Chargeur de téléphone blanc et câble rouge';
UPDATE items SET photo = 'parapluie pliant.jpg' WHERE title = 'Parapluie pliant bleu marine';
UPDATE items SET photo = 'écouteurs sans fil.jpg' WHERE title = 'Écouteurs sans fil noirs';
UPDATE items SET photo = 'sac à dos noir.webp' WHERE title = 'Sac à dos noir';
UPDATE items SET photo = 'gourde en inox.jpg' WHERE title = 'Gourde en inox verte';
UPDATE items SET photo = 'trousses de cles.jpg' WHERE title = 'Trousse de clés et effets personnels';


-- Mise à jour si les annonces existent déjà :
UPDATE items SET photo = '/uploads/lunettes de soleil.jpg' WHERE title = 'Lunettes de soleil noires';
UPDATE items SET photo = '/uploads/chargeur de téléphone.webp' WHERE title = 'Chargeur de téléphone blanc et câble rouge';
UPDATE items SET photo = '/uploads/parapluie pliant.jpg' WHERE title = 'Parapluie pliant bleu marine';
UPDATE items SET photo = '/uploads/écouteurs sans fil.jpg' WHERE title = 'Écouteurs sans fil noirs';
UPDATE items SET photo = '/uploads/sac à dos noir.webp' WHERE title = 'Sac à dos noir';
UPDATE items SET photo = '/uploads/gourde en inox.jpg' WHERE title = 'Gourde en inox verte';
UPDATE items SET photo = '/uploads/trousses de cles.jpg' WHERE title = 'Trousse de clés et effets personnels';


-- Réclamations de test (adaptées aux annonces créées)
INSERT OR IGNORE INTO claims (item_id, claimant_id, status_id)
VALUES (
    (SELECT id FROM items WHERE title = 'Écouteurs sans fil noirs'),
    (SELECT id FROM users WHERE email = 'lucas.martin@test.fr'),
    (SELECT id FROM claimStatus WHERE label_fr = 'En attente')
);

INSERT OR IGNORE INTO claims (item_id, claimant_id, status_id)
VALUES (
    (SELECT id FROM items WHERE title = 'Chargeur de téléphone blanc et câble rouge'),
    (SELECT id FROM users WHERE email = 'adam.bernard@test.fr'),
    (SELECT id FROM claimStatus WHERE label_fr = 'Acceptée')
);

INSERT OR IGNORE INTO claims (item_id, claimant_id, status_id)
VALUES (
    (SELECT id FROM items WHERE title = 'Gourde en inox verte'),
    (SELECT id FROM users WHERE email = 'thomas.petit@test.fr'),
    (SELECT id FROM claimStatus WHERE label_fr = 'Refusée')
);

INSERT OR IGNORE INTO claims (item_id, claimant_id, status_id)
VALUES (
    (SELECT id FROM items WHERE title = 'Trousse de clés et effets personnels'),
    (SELECT id FROM users WHERE email = 'emma.legoff@test.fr'),
    (SELECT id FROM claimStatus WHERE label_fr = 'Clôturée')
);


-- Messages de test
INSERT INTO messages (claim_id, sender_id, body)
SELECT
    c.id,
    u.id,
    'Bonjour, je pense que ces écouteurs noirs sont les miens.'
FROM claims c
JOIN items i ON i.id = c.item_id
JOIN users u ON u.email = 'lucas.martin@test.fr'
WHERE i.title = 'Écouteurs sans fil noirs'
AND NOT EXISTS (
    SELECT 1 FROM messages m
    WHERE m.claim_id = c.id AND m.body = 'Bonjour, je pense que ces écouteurs noirs sont les miens.'
);

INSERT INTO messages (claim_id, sender_id, body)
SELECT
    c.id,
    u.id,
    'Bonjour, pouvez-vous me préciser où vous les avez laissés ?'
FROM claims c
JOIN items i ON i.id = c.item_id
JOIN users u ON u.email = 'sarah.moreau@test.fr'
WHERE i.title = 'Écouteurs sans fil noirs'
AND NOT EXISTS (
    SELECT 1 FROM messages m
    WHERE m.claim_id = c.id AND m.body = 'Bonjour, pouvez-vous me préciser où vous les avez laissés ?'
);