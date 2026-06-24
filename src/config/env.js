// L'import a effet de bord doit venir en premier : il lit le fichier .env et remplit
// process.env. Toute lecture de process.env faite avant cette ligne verrait des undefined.
import 'dotenv/config';

const NODE_ENV_AUTORISES = ['development', 'test', 'production'];

const port = Number(process.env.PORT || 3000);
const nodeEnv = process.env.NODE_ENV || 'development';
const logLevel = process.env.LOG_LEVEL || 'info';
const dbFile = process.env.DB_FILE || 'data/bibliotheque.db';
const bcryptRounds = Number(process.env.BCRYPT_ROUNDS || 10);
const jwtSecret = process.env.JWT_SECRET || '';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1h';

// Echouer au demarrage plutot qu'a la premiere requete. Un PORT mal saisi doit arreter
// le processus tout de suite, avec un message clair, et non produire un app.listen(NaN) obscur.
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`PORT invalide : "${process.env.PORT}". Attendu un entier positif.`);
}

if (!NODE_ENV_AUTORISES.includes(nodeEnv)) {
  throw new Error(`NODE_ENV invalide : "${nodeEnv}". Valeurs acceptees : ${NODE_ENV_AUTORISES.join(', ')}.`);
}

// Le cout bcrypt se regle par environnement : bas en formation pour ne pas ralentir les tests,
// plus eleve en production. En dessous de 4 bcrypt refuse de travailler, au dessus de 15 chaque
// hachage prend plusieurs secondes et devient un moyen simple de saturer le serveur.
if (!Number.isInteger(bcryptRounds) || bcryptRounds < 4 || bcryptRounds > 15) {
  throw new Error(`BCRYPT_ROUNDS invalide : "${process.env.BCRYPT_ROUNDS}". Attendu un entier entre 4 et 15.`);
}

// Pas de secret par defaut, meme pas un joli "changez-moi". Une valeur de repli finit
// toujours par arriver en production sans que personne ne s'en apercoive, et un JWT
// signe avec un secret connu de tous ne prouve plus rien du tout.
if (jwtSecret.length < 16) {
  throw new Error('JWT_SECRET manquant ou trop court : au moins 16 caracteres attendus dans .env.');
}

// Object.freeze empeche un module de modifier la configuration en cours d'execution.
// Une config qui change en pleine vie du processus est une source de bugs impossibles a reproduire.
const config = Object.freeze({
  port,
  nodeEnv,
  logLevel,
  dbFile,
  bcryptRounds,
  jwtSecret,
  jwtExpiresIn
});

export default config;
