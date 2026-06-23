import db from '../db/database.js';

const selectTous = db.prepare('SELECT id, nom, nationalite FROM auteurs ORDER BY nom');
const selectParId = db.prepare('SELECT id, nom, nationalite FROM auteurs WHERE id = ?');
const selectLivresDeLAuteur = db.prepare(`
  SELECT id, titre, annee, disponible
  FROM livres
  WHERE auteur_id = ?
  ORDER BY annee
`);
const insertAuteur = db.prepare(
  'INSERT INTO auteurs (nom, nationalite) VALUES (@nom, @nationalite)'
);

export async function lireTous() {
  return selectTous.all();
}

export async function trouverParId(id) {
  return selectParId.get(id);
}

export async function livresDeLAuteur(id) {
  // Meme conversion de disponible que dans le repository des livres : chaque repository
  // est responsable de traduire ses propres colonnes, personne d'autre ne doit voir de 0 ou 1.
  return selectLivresDeLAuteur.all(id).map((ligne) => ({
    ...ligne,
    disponible: ligne.disponible === 1
  }));
}

export async function inserer({ nom, nationalite }) {
  const resultat = insertAuteur.run({ nom, nationalite: nationalite ?? null });
  return selectParId.get(resultat.lastInsertRowid);
}
