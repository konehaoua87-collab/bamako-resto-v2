import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [view, setView] = useState('client'); // 'client' ou 'admin'
  const [restaurants, setRestaurants] = useState([]);
  const [selectedResto, setSelectedResto] = useState(null);
  const [menu, setMenu] = useState([]);
  
  // États pour la réservation client
  const [nomClient, setNomClient] = useState('');
  const [telephone, setTelephone] = useState('');
  const [dateResa, setDateResa] = useState('');
  const [nombrePlaces, setNombrePlaces] = useState(1);
  const [platsChoisis, setPlatsChoisis] = useState('');

  // États pour l'admin
  const [adminResas, setAdminResas] = useState([]);
  const [nouveauPlat, setNouveauPlat] = useState({ nom_plat: '', description: '', prix: '', image_plat: '' });

  // Charger les restaurants au démarrage
  useEffect(() => {
    fetch('http://172.20.10.13:5000/api/restaurants')
      .then((res) => res.json())
      .then((data) => setRestaurants(data))
      .catch((err) => console.error("Erreur restaurants:", err));
  }, []);

  // Charger les réservations pour l'admin
  useEffect(() => {
    if (view === 'admin') {
      chargerAdminData();
    }
  }, [view]);

  const chargerAdminData = () => {
    fetch('http://localhost:5000/api/admin/reservations')
      .then((res) => res.json())
      .then((data) => setAdminResas(data))
      .catch((err) => console.error("Erreur admin resas:", err));
  };

  // Voir le menu d'un restaurant
  const voirMenu = (resto) => {
    setSelectedResto(resto);
    fetch(`http://localhost:5000/api/restaurants/${resto.id}/menu`)
      .then((res) => res.json())
      .then((data) => setMenu(data))
      .catch((err) => console.error("Erreur menu:", err));
  };

  // Ouvrir l'itinéraire Google Maps
  const ouvrirGoogleMaps = (resto) => {
    const destination = resto.adresse_gps || `${resto.nom} ${resto.quartier} Bamako`;
    const urlMaps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
    window.open(urlMaps, '_blank');
  };

  // Envoyer la réservation
  const gererReservation = (e) => {
    e.preventDefault();
    const data = {
      restaurant_id: selectedResto.id,
      nom_client: nomClient,
      telephone,
      date_reservation: dateResa,
      nombre_places: nombrePlaces,
      plats_choisis: platsChoisis
    };

    fetch('http://localhost:5000/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message);
        setNomClient('');
        setTelephone('');
        setDateResa('');
        setNombrePlaces(1);
        setPlatsChoisis('');
        setSelectedResto(null);
      })
      .catch((err) => console.error("Erreur réservation:", err));
  };

  // Changer le statut d'une réservation (Admin)
  const modifierStatut = (id, statut) => {
    fetch(`http://localhost:5000/api/admin/reservations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statut })
    })
      .then((res) => res.json())
      .then(() => chargerAdminData())
      .catch((err) => console.error("Erreur statut:", err));
  };

  // Ajouter un plat (Admin)
  const ajouterPlatSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:5000/api/admin/menus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...nouveauPlat, restaurant_id: selectedResto ? selectedResto.id : restaurants[0]?.id })
    })
      .then((res) => res.json())
      .then(() => {
        alert("Plat ajouté avec succès !");
        setNouveauPlat({ nom_plat: '', description: '', prix: '', image_plat: '' });
      })
      .catch((err) => console.error("Erreur ajout plat:", err));
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #eee', paddingBottom: '15px' }}>
      <h1 style={{ color: '#e67e22', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}> <img src="/logo.png" alt="Logo" style={{ width: '35px', height: '35px', objectFit: 'contain' }} /> Bamako Resto 🍽️ </h1>
        <div>
          <button 
            onClick={() => setView('client')} 
            style={{ padding: '10px 15px', marginRight: '10px', background: view === 'client' ? '#e67e22' : '#ccc', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            Espace Client
          </button>
          <button 
            onClick={() => setView('admin')} 
            style={{ padding: '10px 15px', background: view === 'admin' ? '#e67e22' : '#ccc', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            Espace Administrateur
          </button>
        </div>
      </header>

      {view === 'client' ? (
        <div>
          {!selectedResto ? (
            <div>
              <h2 style={{ color: '#333' }}>Choisissez un restaurant à Bamako</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                {restaurants.map((resto) => (
                  <div key={resto.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                    <img src={resto.image} alt={resto.nom} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '6px' }} />
                    <h3 style={{ margin: '10px 0 5px 0' }}>{resto.nom}</h3>
                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>📍 Quartier : <strong>{resto.quartier}</strong></p>
                    <p style={{ margin: '0 0 15px 0', color: '#e67e22' }}>🍳 Spécialité : {resto.specialite}</p>
                    
                    <button 
                      onClick={() => voirMenu(resto)}
                      style={{ width: '100%', padding: '10px', background: '#e67e22', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', marginBottom: '8px' }}>
                      Voir le menu & Réserver
                    </button>

                    <button 
                      onClick={() => ouvrirGoogleMaps(resto)}
                      style={{ width: '100%', padding: '8px', background: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                      🗺️ Voir l'itinéraire
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <button onClick={() => setSelectedResto(null)} style={{ marginBottom: '20px', padding: '8px 12px', cursor: 'pointer' }}>← Retour aux restaurants</button>
              <h2 style={{ color: '#e67e22' }}>Menu de {selectedResto.nom}</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                {/* Liste des plats */}
                <div>
                  <h3>Plats disponibles</h3>
                  {menu.length === 0 ? <p>Aucun plat pour le moment.</p> : (
                    menu.map((plat) => (
                      <div key={plat.id} style={{ display: 'flex', gap: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px' }}>
                        <img src={plat.image_plat} alt={plat.nom_plat} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '5px' }} />
                        <div>
                          <h4 style={{ margin: '0 0 5px 0' }}>{plat.nom_plat}</h4>
                          <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#666' }}>{plat.description}</p>
                          <strong style={{ color: '#e67e22' }}>{plat.prix} FCFA</strong>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Formulaire de réservation */}
                <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', border: '1px solid #ddd' }}>
                  <h3>Réserver une table & des plats</h3>
                  <form onSubmit={gererReservation}>
                    <div style={{ marginBottom: '10px' }}>
                      <label style={{ display: 'block', fontSize: '13px' }}>Nom complet :</label>
                      <input type="text" value={nomClient} onChange={(e) => setNomClient(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <label style={{ display: 'block', fontSize: '13px' }}>Téléphone :</label>
                      <input type="text" value={telephone} onChange={(e) => setTelephone(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <label style={{ display: 'block', fontSize: '13px' }}>Date et Heure :</label>
                      <input type="datetime-local" value={dateResa} onChange={(e) => setDateResa(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                      <label style={{ display: 'block', fontSize: '13px' }}>Nombre de places :</label>
                      <input type="number" min="1" value={nombrePlaces} onChange={(e) => setNombrePlaces(e.target.value)} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '15px' }}>
                      <label style={{ display: 'block', fontSize: '13px' }}>Plats souhaités (optionnel) :</label>
                      <textarea value={platsChoisis} onChange={(e) => setPlatsChoisis(e.target.value)} placeholder="Ex: 2 Alloco et Poulet Braisé" style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
                    </div>
                    <button type="submit" style={{ width: '100%', padding: '10px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                      Valider la réservation
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div>
          <h2>Tableau de bord Administrateur</h2>
          
          <div style={{ marginBottom: '40px' }}>
            <h3>Gestion des Réservations & Commandes</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
              <thead>
                <tr style={{ background: '#f2f2f2', textAlign: 'left' }}>
                  <th style={{ padding: '10px', border: '1px solid #ddd' }}>Client</th>
                  <th style={{ padding: '10px', border: '1px solid #ddd' }}>Tél</th>
                  <th style={{ padding: '10px', border: '1px solid #ddd' }}>Restaurant</th>
                  <th style={{ padding: '10px', border: '1px solid #ddd' }}>Date</th>
                  <th style={{ padding: '10px', border: '1px solid #ddd' }}>Places & Plats</th>
                  <th style={{ padding: '10px', border: '1px solid #ddd' }}>Statut</th>
                  <th style={{ padding: '10px', border: '1px solid #ddd' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminResas.map((resa) => (
                  <tr key={resa.id}>
                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{resa.nom_client}</td>
                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{resa.telephone}</td>
                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{resa.restaurant_nom}</td>
                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>{new Date(resa.date_reservation).toLocaleString()}</td>
                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                      <strong>{resa.nombre_places} places</strong><br/>
                      <span style={{ fontSize: '12px', color: '#555' }}>{resa.plats_choisis || 'Aucun plat'}</span>
                    </td>
                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                      <span style={{ 
                        padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: '#fff',
                        background: resa.statut === 'confirme' ? '#27ae60' : resa.statut === 'refuse' ? '#c0392b' : '#f39c12' 
                      }}>
                        {resa.statut}
                      </span>
                    </td>
                    <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                      <button onClick={() => modifierStatut(resa.id, 'confirme')} style={{ background: '#27ae60', color: '#fff', border: 'none', padding: '5px 8px', marginRight: '5px', borderRadius: '3px', cursor: 'pointer' }}>Accepter</button>
                      <button onClick={() => modifierStatut(resa.id, 'refuse')} style={{ background: '#c0392b', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: '3px', cursor: 'pointer' }}>Refuser</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', border: '1px solid #ddd', maxWidth: '500px' }}>
            <h3>Ajouter un plat au menu</h3>
            <form onSubmit={ajouterPlatSubmit}>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '13px' }}>Nom du plat :</label>
                <input type="text" value={nouveauPlat.nom_plat} onChange={(e) => setNouveauPlat({...nouveauPlat, nom_plat: e.target.value})} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '13px' }}>Description :</label>
                <input type="text" value={nouveauPlat.description} onChange={(e) => setNouveauPlat({...nouveauPlat, description: e.target.value})} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', fontSize: '13px' }}>Prix (FCFA) :</label>
                <input type="number" value={nouveauPlat.prix} onChange={(e) => setNouveauPlat({...nouveauPlat, prix: e.target.value})} required style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '13px' }}>URL de l'image :</label>
                <input type="text" value={nouveauPlat.image_plat} onChange={(e) => setNouveauPlat({...nouveauPlat, image_plat: e.target.value})} style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }} />
              </div>
              <button type="submit" style={{ width: '100%', padding: '10px', background: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Ajouter le plat
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;