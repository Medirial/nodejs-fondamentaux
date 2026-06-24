import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// Ces affectations doivent preceder tout import de src/config/env.js. dotenv ne remplace
// jamais une variable deja presente dans process.env : ce que l'on ecrit ici gagne sur .env,
// et la base de developpement n'est donc jamais ouverte par les tests.
process.env.NODE_ENV = 'test';
process.env.DB_FILE = 'data/test.db';
process.env.LOG_LEVEL = 'error';
process.env.JWT_SECRET = 'secret-de-test-uniquement-non-utilisable-ailleurs';
// Cout bcrypt minimal. Avec les 10 tours de la production, les quelques hachages de la
// suite d'authentification feraient passer les tests de quelques dizaines de millisecondes
// a plusieurs secondes, pour zero information supplementaire.
process.env.BCRYPT_ROUNDS = '4';

// createRequire donne acces a require depuis un module ESM. Il le faut ici parce que tout
// doit rester synchrone : les repositories preparent leurs requetes des leur import, donc
// les tables doivent exister avant meme que le fichier de test ne soit charge.
const require = createRequire(import.meta.url);
const Database = require('better-sqlite3');

const db = new Database(path.join(racine, 'data', 'test.db'));

db.exec(readFileSync(path.join(racine, 'src', 'db', 'schema.sql'), 'utf-8'));

// On vide les tables plutot que de supprimer le fichier. Le supprimer est pourtant le premier
// reflexe, mais la suite precedente garde encore sa connexion ouverte quand celle-ci demarre,
// et Windows refuse alors l'effacement. Le resultat recherche est identique : des tables vides.
// L'ordre suit les cles etrangeres, les enfants avant les parents.
db.exec(`
  DELETE FROM emprunts;
  DELETE FROM livres;
  DELETE FROM utilisateurs;
  DELETE FROM auteurs;
  DELETE FROM sqlite_sequence;
`);

db.close();
