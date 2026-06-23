import { mkdirSync } from 'node:fs';
import path from 'node:path';

import Database from 'better-sqlite3';

import config from '../config/env.js';
import { cheminProjet } from '../lib/fichiers.js';

const fichierBase = cheminProjet(config.dbFile);

// better-sqlite3 refuse d'ouvrir la base si le dossier parent n'existe pas.
// On le cree ici plutot que de demander a chacun de penser a creer data/ a la main.
mkdirSync(path.dirname(fichierBase), { recursive: true });

const db = new Database(fichierBase);

// SQLite n'applique pas les cles etrangeres par defaut, pour raisons de compatibilite
// historique. Sans ce pragma, on pourrait inserer un livre avec un auteur_id inexistant.
db.pragma('foreign_keys = ON');

// Le mode WAL separe les ecritures du fichier principal : les lectures ne sont plus
// bloquees pendant une ecriture. Il cree deux fichiers voisins en -wal et -shm.
db.pragma('journal_mode = WAL');

export default db;
