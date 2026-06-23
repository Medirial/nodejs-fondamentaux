import * as auteursService from '../services/auteurs.service.js';

export async function lister(req, res) {
  const auteurs = await auteursService.lister();
  res.status(200).json(auteurs);
}

export async function obtenir(req, res) {
  const auteur = await auteursService.obtenirParId(Number(req.params.id));
  res.status(200).json(auteur);
}

export async function listerLivres(req, res) {
  const livres = await auteursService.listerLivres(Number(req.params.id));
  res.status(200).json(livres);
}

export async function creer(req, res) {
  const auteur = await auteursService.creer(req.body);
  res.status(201).json(auteur);
}
