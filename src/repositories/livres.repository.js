import db from '../db/database.js';

// Les requetes sont preparees une seule fois, au chargement du module. SQLite analyse et
// compile alors le SQL, puis chaque .get() ou .run() reutilise ce plan. Prepare a l'interieur
// d'une fonction, le travail serait refait a chaque appel.
const SELECT_BASE = `
  SELECT l.id, l.titre, l.auteur_id, l.annee, l.disponible, l.cree_le, a.nom AS auteur
  FROM livres l
  LEFT JOIN auteurs a ON a.id = l.auteur_id
`;

const selectTous = db.prepare(`${SELECT_BASE} ORDER BY l.id`);
const selectParDisponibilite = db.prepare(`${SELECT_BASE} WHERE l.disponible = ? ORDER BY l.id`);
const selectParId = db.prepare(`${SELECT_BASE} WHERE l.id = ?`);
const insertLivre = db.prepare(
  'INSERT INTO livres (titre, auteur_id, annee, disponible) VALUES (@titre, @auteur_id, @annee, @disponible)'
);
const deleteLivre = db.prepare('DELETE FROM livres WHERE id = ?');

// SQLite n'a pas de type booleen, il stocke 0 ou 1. Tout passe par cette fonction pour
// que la frontiere entre le monde SQL et le monde JavaScript soit a un seul endroit.
function mapperLivre(ligne) {
  if (!ligne) {
    return undefined;
  }

  return {
    id: ligne.id,
    titre: ligne.titre,
    auteur_id: ligne.auteur_id,
    auteur: ligne.auteur,
    annee: ligne.annee,
    disponible: ligne.disponible === 1,
    cree_le: ligne.cree_le
  };
}

// better-sqlite3 est synchrone : ces await ne font rien attendre du tout. On garde quand meme
// les fonctions async pour que services et controleurs restent identiques, et pour pouvoir
// passer un jour a un pilote reseau (PostgreSQL, MySQL) sans toucher aux couches du dessus.
export async function lireTous({ disponible } = {}) {
  if (disponible === undefined) {
    return selectTous.all().map(mapperLivre);
  }

  return selectParDisponibilite.all(disponible ? 1 : 0).map(mapperLivre);
}

export async function trouverParId(id) {
  return mapperLivre(selectParId.get(id));
}

export async function inserer({ titre, auteur_id, annee, disponible }) {
  const resultat = insertLivre.run({
    titre,
    auteur_id,
    annee: annee ?? null,
    disponible: disponible === false ? 0 : 1
  });

  return mapperLivre(selectParId.get(resultat.lastInsertRowid));
}

export async function mettreAJour(id, champs) {
  const colonnes = [];
  const parametres = { id };

  // On ne construit le SET qu'avec les champs reellement envoyes, et la liste des colonnes
  // autorisees est ecrite en dur : sans cette liste blanche, un client pourrait glisser
  // n'importe quel nom de colonne dans le corps de sa requete.
  for (const nom of ['titre', 'auteur_id', 'annee']) {
    if (champs[nom] !== undefined) {
      colonnes.push(`${nom} = @${nom}`);
      parametres[nom] = champs[nom];
    }
  }

  if (champs.disponible !== undefined) {
    colonnes.push('disponible = @disponible');
    parametres.disponible = champs.disponible ? 1 : 0;
  }

  if (colonnes.length === 0) {
    return trouverParId(id);
  }

  const resultat = db
    .prepare(`UPDATE livres SET ${colonnes.join(', ')} WHERE id = @id`)
    .run(parametres);

  if (resultat.changes === 0) {
    return undefined;
  }

  return mapperLivre(selectParId.get(id));
}

export async function supprimer(id) {
  // changes vaut le nombre de lignes reellement touchees : c'est la facon la plus simple
  // de distinguer "supprime" de "cet id n'existait pas".
  return deleteLivre.run(id).changes > 0;
}
