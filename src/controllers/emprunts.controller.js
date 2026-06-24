import * as empruntsService from '../services/emprunts.service.js';

// req.utilisateur.sub est place par le middleware authentifier. Number() est indispensable :
// selon la bibliotheque qui a signe le jeton, sub peut revenir en chaine, et SQLite
// comparerait alors '3' a 3 sans les considerer egaux.
export async function emprunter(req, res) {
  const emprunt = await empruntsService.emprunter(
    req.body.livre_id,
    Number(req.utilisateur.sub)
  );

  res.status(201).json(emprunt);
}

export async function rendre(req, res) {
  const emprunt = await empruntsService.rendre(Number(req.params.id));
  res.status(200).json(emprunt);
}

export async function mesEmprunts(req, res) {
  const emprunts = await empruntsService.listerPourUtilisateur(Number(req.utilisateur.sub));
  res.status(200).json(emprunts);
}
