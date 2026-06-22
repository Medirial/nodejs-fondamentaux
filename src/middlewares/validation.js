import { HttpError } from '../lib/erreurs.js';
import { valider } from '../lib/validation.js';

// validerCorps ne valide rien, elle fabrique le middleware qui validera. Ce detour permet
// de passer le schema au moment du branchement des routes, la ou il est lisible.
export function validerCorps(schema) {
  return (req, res, next) => {
    const erreurs = valider(schema, req.body);

    if (erreurs.length > 0) {
      // Le tableau complet part dans details : renvoyer la premiere erreur seulement
      // obligerait le client a corriger son formulaire champ par champ, aller-retour apres aller-retour.
      next(new HttpError(400, 'Donnees invalides', erreurs));
      return;
    }

    next();
  };
}
