// Un logger maison de quelques lignes suffit largement ici. L'interet pedagogique est de voir
// qu'un "logger" n'est rien d'autre qu'une fonction qui met en forme puis ecrit quelque part.
// Dans un vrai projet on brancherait pino ou winston, avec rotation de fichiers et sortie JSON.

function ecrire(niveau, message, details) {
  const horodatage = new Date().toISOString();
  const ligne = `${horodatage} [${niveau.toUpperCase()}] ${message}`;

  // details est optionnel : on evite d'afficher "undefined" quand l'appelant ne passe rien.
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
