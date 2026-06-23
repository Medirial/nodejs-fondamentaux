// L'import a effet de bord doit venir en premier : il lit le fichier .env et remplit
// process.env. Toute lecture de process.env faite avant cette ligne verrait des undefined.
import 'dotenv/config';

const NODE_ENV_AUTORISES = ['development', 'test', 'production'];

const port = Number(process.env.PORT || 3000);
const nodeEnv = process.env.NODE_ENV || 'development';
const logLevel = process.env.LOG_LEVEL || 'info';
const dataFile = process.env.DATA_FILE || 'data/livres.json';
const dbFile = process.env.DB_FILE || 'data/bibliotheque.db';

// Echouer au demarrage plutot qu'a la premiere requete. Un PORT mal saisi doit arreter
// le processus tout de suite, avec un message clair, et non produire un app.listen(NaN) obscur.
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`PORT invalide : "${process.env.PORT}". Attendu un entier positif.`);
}

if (!NODE_ENV_AUTORISES.includes(nodeEnv)) {
  throw new Error(`NODE_ENV invalide : "${nodeEnv}". Valeurs acceptees : ${NODE_ENV_AUTORISES.join(', ')}.`);
}

// Object.freeze empeche un module de modifier la configuration en cours d'execution.
// Une config qui change en pleine vie du processus est une source de bugs impossibles a reproduire.
const config = Object.freeze({ port, nodeEnv, logLevel, dataFile, dbFile });

export default config;
