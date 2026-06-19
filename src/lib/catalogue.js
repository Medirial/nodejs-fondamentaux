// Le catalogue de depart vit en memoire, dans un simple tableau.
// Il disparait donc a chaque redemarrage du programme, et c'est exactement le probleme
// que les etapes suivantes vont resoudre, d'abord avec un fichier JSON puis avec SQLite.

export const livres = [
  { id: 1, titre: 'Le Petit Prince', auteur: 'Antoine de Saint-Exupery', annee: 1943, disponible: true },
  { id: 2, titre: 'Fondation', auteur: 'Isaac Asimov', annee: 1951, disponible: false },
  { id: 3, titre: 'La Horde du Contrevent', auteur: 'Alain Damasio', annee: 2004, disponible: true }
];

export function listerLivres() {
  return livres;
}

export function trouverLivreParId(id) {
  // find renvoie undefined quand rien ne correspond, on laisse l'appelant decider
  // quoi en faire plutot que de lever une erreur depuis cette couche tres basse.
  return livres.find((livre) => livre.id === id);
}
