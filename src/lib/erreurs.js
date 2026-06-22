// Une erreur applicative transporte le statut HTTP a renvoyer. Sans cela, le middleware
// d'erreur serait oblige de deviner, par exemple en comparant des chaines de messages.
export class HttpError extends Error {
  constructor(statut, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.statut = statut;
    this.details = details;
  }
}

// Deux raccourcis pour les deux cas les plus frequents. Ils evitent d'ecrire le code 404
// en dur un peu partout, et le jour ou le format change il n'y a qu'un endroit a modifier.
export function nonTrouve(message = 'Ressource introuvable') {
  return new HttpError(404, message);
}

export function requeteInvalide(message = 'Requete invalide', details = null) {
  return new HttpError(400, message, details);
}
