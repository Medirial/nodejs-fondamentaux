import db from '../db/database.js';

const selectEmpruntEnCoursPourLivre = db.prepare(
  'SELECT id FROM emprunts WHERE livre_id = ? AND rendu_le IS NULL'
);
const insertEmprunt = db.prepare(
  'INSERT INTO emprunts (livre_id, utilisateur_id) VALUES (@livre_id, @utilisateur_id)'
);
const selectParId = db.prepare('SELECT * FROM emprunts WHERE id = ?');
const marquerRendu = db.prepare(
  "UPDATE emprunts SET rendu_le = datetime('now') WHERE id = ? AND rendu_le IS NULL"
);
const majDisponibilite = db.prepare('UPDATE livres SET disponible = ? WHERE id = ?');
const selectParUtilisateur = db.prepare(`
  SELECT e.id, e.livre_id, e.emprunte_le, e.rendu_le, l.titre
  FROM emprunts e
  JOIN livres l ON l.id = e.livre_id
  WHERE e.utilisateur_id = ?
  ORDER BY e.emprunte_le DESC
`);

export async function empruntEnCours(livreId) {
  return selectEmpruntEnCoursPourLivre.get(livreId);
}

// Aucune route du projet n'en a besoin pour l'instant, mais la requete preparee existe deja
// juste au-dessus. On l'expose ici pour qu'un service qui voudra relire un emprunt precis
// n'ait pas a rouvrir ce fichier, ni pire, a interroger la base depuis la couche metier.
export async function trouverParId(id) {
  return selectParId.get(id);
}

// db.transaction regroupe les deux ecritures : si la mise a jour de disponible echouait,
// l'insertion de l'emprunt serait annulee avec elle. Sans transaction on pourrait se
// retrouver avec un emprunt enregistre sur un livre toujours marque disponible.
const creerTransaction = db.transaction((livreId, utilisateurId) => {
  const resultat = insertEmprunt.run({ livre_id: livreId, utilisateur_id: utilisateurId });
  majDisponibilite.run(0, livreId);
  return resultat.lastInsertRowid;
});

export async function creer(livreId, utilisateurId) {
  return selectParId.get(creerTransaction(livreId, utilisateurId));
}

const rendreTransaction = db.transaction((empruntId) => {
  // La clause rendu_le IS NULL du UPDATE fait office de garde : un second retour ne
  // modifie aucune ligne, changes vaut 0 et on sait qu'il n'y avait rien a rendre.
  const resultat = marquerRendu.run(empruntId);

  if (resultat.changes === 0) {
    return null;
  }

  const emprunt = selectParId.get(empruntId);
  majDisponibilite.run(1, emprunt.livre_id);
  return emprunt;
});

export async function rendre(empruntId) {
  return rendreTransaction(empruntId);
}

export async function lireParUtilisateur(utilisateurId) {
  return selectParUtilisateur.all(utilisateurId);
}
