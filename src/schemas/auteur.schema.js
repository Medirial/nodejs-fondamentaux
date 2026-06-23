export const creationAuteur = {
  nom: { type: 'chaine', requis: true, min: 1, max: 120 },
  nationalite: { type: 'chaine', requis: false, max: 60 }
};
