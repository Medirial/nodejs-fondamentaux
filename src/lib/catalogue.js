// Le catalogue de depart vit en memoire, dans un simple tableau.
// Il disparait donc a chaque redemarrage du programme, et c'est exactement le probleme
// que les etapes suivantes vont resoudre, d'abord avec un fichier JSON puis avec SQLite.

export const livres = [
  { id: 1, titre: 'Le Petit Prince', auteur: 'Antoine de Saint-Exupery', annee: 1943, disponible: true },
  { id: 2, titre: 'Fondation', auteur: 'Isaac Asimov', annee: 1951, disponible: false },
  { id: 3, titre: 'La Horde du Contrevent', auteur: 'Alain Damasio', annee: 2004, disponible: true }
];

// Compteur d'identifiants. On aurait pu prendre livres.length + 1, mais apres une suppression
// deux livres finiraient par porter le meme id. Un compteur qui ne recule jamais evite ce piege.
let dernierId = livres.length;

export function listerLivres() {
  return livres;
}

export function trouverLivreParId(id) {
  // find renvoie undefined quand rien ne correspond, on laisse l'appelant decider
  // quoi en faire plutot que de lever une erreur depuis cette couche tres basse.
  return livres.find((livre) => livre.id === id);
}

export function ajouterLivre({ titre, auteur, annee, disponible }) {
  dernierId += 1;

  const nouveauLivre = {
    id: dernierId,
    titre,
    auteur,
    annee,
    // Un livre qu'on vient d'ajouter au rayon est disponible sauf mention contraire.
    disponible: disponible === undefined ? true : disponible
  };

  livres.push(nouveauLivre);
  return nouveauLivre;
}

export function modifierLivre(id, champs) {
  const livre = trouverLivreParId(id);

  if (!livre) {
    return undefined;
  }

  // Object.assign mute l'objet deja present dans le tableau, donc pas besoin de le replacer.
  // Attention, rien n'empeche encore d'ecraser l'id : la validation viendra a l'etape 11.
  Object.assign(livre, champs);
  return livre;
}

export function supprimerLivre(id) {
  const position = livres.findIndex((livre) => livre.id === id);

  if (position === -1) {
    return false;
  }

  livres.splice(position, 1);
  return true;
}
