import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import db from '../src/db/database.js';

// Le SQL est sorti du script pour etre partage avec la mise en place des tests. exec accepte
// plusieurs instructions d'un coup, et CREATE TABLE IF NOT EXISTS garde le script rejouable.
const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
db.exec(readFileSync(path.join(racine, 'src', 'db', 'schema.sql'), 'utf-8'));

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
