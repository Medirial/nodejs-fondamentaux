import * as livresService from '../services/livres.service.js';

// Le controleur ne fait que traduire : il extrait de req ce dont le service a besoin,
// puis transforme le resultat en reponse HTTP. Aucun if metier, aucun acces aux donnees.
// Oublier un seul await ici renverrait une promesse a res.json, donc un objet vide au client.

export async function lister(req, res) {
  const livres = await livresService.lister({ disponible: req.query.disponible });
  res.status(200).json(livres);
}

export async function obtenir(req, res) {
  const livre = await livresService.obtenirParId(Number(req.params.id));
  res.status(200).json(livre);
}

export async function creer(req, res) {
  const livre = await livresService.creer(req.body);
  res.status(201).json(livre);
}

export async function modifier(req, res) {
  const livre = await livresService.modifier(Number(req.params.id), req.body);
  res.status(200).json(livre);
}

export async function supprimer(req, res) {
  await livresService.supprimer(Number(req.params.id));
  // Pas de .json() ici : un 204 ne doit transporter aucun corps.
  res.status(204).end();
}
