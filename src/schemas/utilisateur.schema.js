// Une expression reguliere d'email volontairement simple : "quelque chose, un arobase,
// quelque chose, un point, quelque chose". Valider strictement un email est un vieux piege,
// la seule preuve fiable reste l'envoi d'un message de confirmation.
const MOTIF_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const inscription = {
  email: { type: 'chaine', requis: true, max: 180, motif: MOTIF_EMAIL },
  // Huit caracteres est un minimum bas, choisi pour rester confortable en formation.
  // La longueur maximale existe pour bcrypt, qui ignore silencieusement au dela de 72 octets.
  motDePasse: { type: 'chaine', requis: true, min: 8, max: 72 }
};

export const connexion = {
  email: { type: 'chaine', requis: true, max: 180 },
  motDePasse: { type: 'chaine', requis: true, min: 1, max: 72 }
};
