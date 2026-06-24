// L'identifiant de l'emprunteur n'apparait pas dans ce schema, et c'est volontaire :
// il vient du jeton verifie, pas du corps de la requete. Sinon n'importe qui pourrait
// emprunter au nom d'un autre en changeant un chiffre dans son JSON.
export const creationEmprunt = {
  livre_id: { type: 'entier', requis: true, min: 1 }
};
