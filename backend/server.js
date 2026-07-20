const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Route pour récupérer tous les restaurants
app.get('/api/restaurants', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM restaurants');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erreur serveur lors de la récupération des restaurants");
  }
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
// Récupérer le menu d'un restaurant spécifique
app.get('/api/restaurants/:id/menu', async (req, res) => {
  try {
    const { id } = req.params;
    const menu = await pool.query('SELECT * FROM menus WHERE restaurant_id = $1', [id]);
    res.json(menu.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erreur serveur");
  }
});

// Enregistrer une réservation avec choix de places et de nourriture
app.post('/api/reservations', async (req, res) => {
  try {
    const { restaurant_id, nom_client, telephone, date_reservation, nombre_places, plats_choisis } = req.body;
    
    const nouvelleResa = await pool.query(
      'INSERT INTO reservations (restaurant_id, nom_client, telephone, date_reservation, nombre_places, plats_choisis) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [restaurant_id, nom_client, telephone, date_reservation, nombre_places, plats_choisis]
    );

    res.json({ message: "Réservation enregistrée avec succès !", reservation: nouvelleResa.rows[0] });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erreur serveur");
  }
});
// --- ROUTES ADMINISTRATEUR ---

// 1. Voir toutes les réservations
app.get('/api/admin/reservations', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT reservations.*, restaurants.nom AS restaurant_nom 
      FROM reservations 
      JOIN restaurants ON reservations.restaurant_id = restaurants.id 
      ORDER BY date_reservation DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erreur serveur");
  }
});

// 2. Changer le statut d'une réservation (Accepter / Refuser)
app.put('/api/admin/reservations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body; // 'confirme' ou 'refuse'
    
    const updateResa = await pool.query(
      'UPDATE reservations SET statut = $1 WHERE id = $2 RETURNING *',
      [statut, id]
    );
    res.json({ message: "Statut mis à jour avec succès", reservation: updateResa.rows[0] });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erreur serveur");
  }
});

// 3. Ajouter un plat au menu
app.post('/api/admin/menus', async (req, res) => {
  try {
    const { restaurant_id, nom_plat, description, prix, image_plat } = req.body;
    const newPlat = await pool.query(
      'INSERT INTO menus (restaurant_id, nom_plat, description, prix, image_plat) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [restaurant_id, nom_plat, description, prix, image_plat]
    );
    res.json(newPlat.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erreur serveur");
  }
});

// 4. Supprimer un plat du menu
app.delete('/api/admin/menus/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM menus WHERE id = $1', [id]);
    res.json({ message: "Plat supprimé avec succès" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Erreur serveur");
  }
});