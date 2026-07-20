-- Création de la table des restaurants
CREATE TABLE IF NOT EXISTS restaurants (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  quartier VARCHAR(100) NOT NULL,
  specialite VARCHAR(100),
  image VARCHAR(255)
);

-- Insertion de quelques restaurants de test à Bamako
INSERT INTO restaurants (nom, quartier, specialite, image) VALUES 
('Le Loft', 'Badalabougou', 'Européenne / Grillades', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4'),
('La Pinta', 'ACI 2000', 'Fast-Food / Pizzeria', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5'),
('Badala Grill', 'Badalabougou', 'Africaine / Locale', 'https://images.unsplash.com/photo-1552566626-52f8b828add9');