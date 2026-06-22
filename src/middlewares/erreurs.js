import { HttpError } from '../lib/erreurs.js';
import logger from '../lib/logger.js';

// Enregistre en dernier, apres tous les routeurs : si la requete arrive jusqu'ici,
// c'est qu'aucune route ne l'a reconnue. On passe par next() plutot que de repondre
// directement, pour que le 404 emprunte exactement le meme format que les autres erreurs.
export function routeInconnue(req, res, next) {
  next(new HttpError(404, 'Route introuvable'));
}

// Les quatre parametres sont obligatoires, y compris next meme inutilise ici :
// c'est a leur nombre qu'Express reconnait un middleware d'erreur.
export function gestionErreurs(err, req, res, next) {
  const statut = err.statut || 500;
  const details = err.details || null;

  logger.error(`${req.method} ${req.originalUrl} -> ${statut}`, err.message);

  // Une 500 vient d'un bug, et son message peut contenir un chemin de fichier ou une requete SQL.
  // On le garde pour les journaux du serveur et on renvoie au client un texte neutre.
  const message = statut === 500 ? 'Erreur interne du serveur' : err.message;

  res.status(statut).json({
    erreur: { statut, message, details }
  });
}
