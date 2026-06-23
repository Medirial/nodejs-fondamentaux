import db from '../src/db/database.js';

// Tout le schema part en une seule commande exec. CREATE TABLE IF NOT EXISTS rend le script
// rejouable : on peut le relancer autant de fois qu'on veut sans casser une base existante.
db.exec(`
  CREATE TABLE IF NOT EXISTS auteurs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE,
    nationalite TEXT
  );

  CREATE TABLE IF NOT EXISTS livres (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titre TEXT NOT NULL,
    auteur_id INTEGER NOT NULL REFERENCES auteurs(id),
    annee INTEGER,
    disponible INTEGER NOT NULL DEFAULT 1,
    cree_le TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS utilisateurs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    mot_de_passe_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'membre',
    cree_le TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS emprunts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    livre_id INTEGER NOT NULL REFERENCES livres(id),
    utilisateur_id INTEGER NOT NULL REFERENCES utilisateurs(id),
    emprunte_le TEXT NOT NULL DEFAULT (datetime('now')),
    rendu_le TEXT
  );
`);

const auteursDeDepart = [
  { nom: 'Antoine de Saint-Exupery', nationalite: 'France' },
  { nom: 'Isaac Asimov', nationalite: 'Etats-Unis' },
  { nom: 'Alain Damasio', nationalite: 'France' }
];

const livresDeDepart = [
  { titre: 'Le Petit Prince', auteur: 'Antoine de Saint-Exupery', annee: 1943 },
  { titre: 'Fondation', auteur: 'Isaac Asimov', annee: 1951 },
  { titre: 'La Horde du Contrevent', auteur: 'Alain Damasio', annee: 2004 }
];

// INSERT OR IGNORE s'appuie sur la contrainte UNIQUE de auteurs.nom : un second passage
// ne cree pas de doublon et ne leve pas d'erreur. C'est ce qui rend le seed idempotent.
const insererAuteur = db.prepare(
  'INSERT OR IGNORE INTO auteurs (nom, nationalite) VALUES (@nom, @nationalite)'
);
const chercherAuteur = db.prepare('SELECT id FROM auteurs WHERE nom = ?');
const compterLivreParTitre = db.prepare('SELECT COUNT(*) AS total FROM livres WHERE titre = ?');
const insererLivre = db.prepare(
  'INSERT INTO livres (titre, auteur_id, annee) VALUES (@titre, @auteur_id, @annee)'
);

for (const auteur of auteursDeDepart) {
  insererAuteur.run(auteur);
}

for (const livre of livresDeDepart) {
  if (compterLivreParTitre.get(livre.titre).total > 0) {
    continue;
  }

  const auteur = chercherAuteur.get(livre.auteur);
  insererLivre.run({ titre: livre.titre, auteur_id: auteur.id, annee: livre.annee });
}

for (const table of ['auteurs', 'livres', 'utilisateurs', 'emprunts']) {
  // Le nom de table ne peut pas etre un parametre prepare en SQL, d'ou l'interpolation.
  // Elle n'est acceptable que parce que la liste est ecrite en dur juste au-dessus.
  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get();
  console.log(`${table} : ${total} ligne(s)`);
}
