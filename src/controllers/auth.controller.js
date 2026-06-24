import * as authService from '../services/auth.service.js';

export async function inscription(req, res) {
  // On extrait explicitement les deux champs attendus au lieu de passer req.body entier.
  // Un client qui enverrait { email, motDePasse, role: 'admin' } ne peut ainsi pas
  // s'auto-promouvoir : le champ supplementaire n'atteint jamais le service.
  const utilisateur = await authService.inscrire({
    email: req.body.email,
    motDePasse: req.body.motDePasse
  });

  res.status(201).json(utilisateur);
}

export async function connexion(req, res) {
  const resultat = await authService.connecter({
    email: req.body.email,
    motDePasse: req.body.motDePasse
  });

  // 200 et non 201 : la connexion ne cree aucune ressource cote serveur. Le jeton n'est
  // stocke nulle part, il se suffit a lui-meme, c'est tout l'interet d'un JWT.
  res.status(200).json(resultat);
}
