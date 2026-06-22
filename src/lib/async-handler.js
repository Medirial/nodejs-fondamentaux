// Express 4 ne sait pas attraper le rejet d'une fonction async : un throw dans un handler
// asynchrone provoque une requete qui reste suspendue, pas une reponse 500.
// Cette enveloppe rebranche la promesse sur next(), ce qui reveille le middleware d'erreur.
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
