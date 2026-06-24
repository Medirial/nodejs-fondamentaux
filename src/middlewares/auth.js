import jwt from 'jsonwebtoken';

import config from '../config/env.js';
import { HttpError } from '../lib/erreurs.js';

export function authentifier(req, res, next) {
  const entete = req.headers.authorization || '';
  const [schema, jeton] = entete.split(' ');

  // Le format "Bearer <jeton>" vient de la norme HTTP, ce n'est pas une invention d'Express.
  // On refuse tout ce qui n'y ressemble pas plutot que d'essayer de deviner l'intention.
  if (schema !== 'Bearer' || !jeton) {
    next(new HttpError(401, 'Jeton absent ou mal forme'));
    return;
  }

  try {
    // verify fait deux choses : il controle la signature avec le secret, donc que le jeton
    // n'a pas ete fabrique ni modifie, et il verifie la date d'expiration. Un jeton se lit
    // sans secret (c'est du base64), il ne doit donc jamais contenir de donnee confidentielle.
    req.utilisateur = jwt.verify(jeton, config.jwtSecret);
    next();
  } catch (erreur) {
    const message =
      erreur.name === 'TokenExpiredError' ? 'Jeton expire' : 'Jeton invalide';
    next(new HttpError(401, message));
  }
}

// autoriser se place toujours apres authentifier : il suppose req.utilisateur deja rempli.
// 401 signifie "je ne sais pas qui tu es", 403 "je sais qui tu es et tu n'as pas le droit".
export function autoriser(...roles) {
  return (req, res, next) => {
    if (!req.utilisateur || !roles.includes(req.utilisateur.role)) {
      next(new HttpError(403, 'Acces refuse pour ce role'));
      return;
    }

    next();
  };
}
