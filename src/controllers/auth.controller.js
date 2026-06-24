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
