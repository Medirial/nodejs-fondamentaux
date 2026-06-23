import config from '../config/env.js';

// Un logger maison de quelques lignes suffit largement ici. L'interet pedagogique est de voir
// qu'un "logger" n'est rien d'autre qu'une fonction qui met en forme puis ecrit quelque part.

// L'ordre des niveaux est ce qui rend le filtrage possible : on compare deux positions
// dans ce tableau. LOG_LEVEL=warn masque donc les info sans toucher aux warn ni aux error.
const NIVEAUX = ['debug', 'info', 'warn', 'error'];

const seuil = NIVEAUX.indexOf(config.logLevel);

function estAffichable(niveau) {
  // Un LOG_LEVEL inconnu donne un seuil a -1 : on choisit de tout afficher plutot que
  // de perdre silencieusement les journaux a cause d'une faute de frappe dans le .env.
  return NIVEAUX.indexOf(niveau) >= seuil;
}

function ecrire(niveau, message, details) {
  if (!estAffichable(niveau)) {
    return;
  }

  const horodatage = new Date().toISOString();
  const ligne = `${horodatage} [${niveau.toUpperCase()}] ${message}`;

  if (details === undefined) {
    console.log(ligne);
  } else {
    console.log(ligne, details);
  }
}

const logger = {
  info(message, details) {
    ecrire('info', message, details);
  },
  warn(message, details) {
    ecrire('warn', message, details);
  },
  error(message, details) {
    ecrire('error', message, details);
  }
};

export default logger;
