import * as livresService from '../services/livres.service.js';

// Le controleur ne fait que traduire : il extrait de req ce dont le service a besoin,
// puis transforme le resultat en reponse HTTP. Aucun if metier, aucun acces aux donnees.

export function lister(req, res) {
  const livres = livresService.lister({ disponible: req.query.disponible });
  res.status(200).json(livres);
}

export function obtenir(req, res) {
  const livre = livresService.obtenirParId(Number(req.params.id));
  res.status(200).json(livre);
}

export function creer(req, res) {
  const livre = livresService.creer(req.body);
  res.status(201).json(livre);
}

export function modifier(req, res) {
  const livre = livresService.modifier(Number(req.params.id), req.body);
  res.status(200).json(livre);
}

export function supprimer(req, res) {
  livresService.supprimer(Number(req.params.id));
  // Pas de .json() ici : un 204 ne doit transporter aucun corps.
  res.status(204).end();
}
