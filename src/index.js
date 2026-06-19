// Point d'entree du projet. Pour l'instant il ne fait rien d'autre que verifier
// que Node execute bien ce fichier, ce qui est deja une etape a valider avant d'aller plus loin.

const NOM_PROJET = 'bibliotheque-api';

console.log(`Projet : ${NOM_PROJET}`);

// process est un objet global fourni par Node, il n'y a rien a importer pour l'utiliser.
// C'est aussi lui qui donne acces plus tard aux variables d'environnement et aux arguments.
console.log(`Version de Node : ${process.version}`);
console.log(`Plateforme : ${process.platform}`);
