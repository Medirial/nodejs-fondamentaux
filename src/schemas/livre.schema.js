// L'annee maximale se calcule au chargement du module. C'est acceptable pour un serveur
// qu'on redemarre regulierement, mais un processus qui tournerait sans interruption du
// 31 decembre au 1er janvier refuserait a tort un livre publie l'annee suivante.
const anneeCourante = new Date().getFullYear();

export const creationLivre = {
  titre: { type: 'chaine', requis: true, min: 1, max: 200 },
  auteur: { type: 'chaine', requis: true, min: 1, max: 120 },
  annee: { type: 'entier', requis: true, min: 1450, max: anneeCourante },
  disponible: { type: 'booleen', requis: false }
};

// Memes regles, mais plus rien n'est requis : un PUT partiel doit pouvoir ne changer
// que la disponibilite. Le garde-fou "au moins un champ" est assure par valider().
export const miseAJourLivre = {
  titre: { type: 'chaine', requis: false, min: 1, max: 200 },
  auteur: { type: 'chaine', requis: false, min: 1, max: 120 },
  annee: { type: 'entier', requis: false, min: 1450, max: anneeCourante },
  disponible: { type: 'booleen', requis: false }
};
