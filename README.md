# Bibliotheque API, fondamentaux de Node.js

API REST de gestion d'une bibliotheque (livres, auteurs, utilisateurs, emprunts) construite pas a pas en dix-huit etapes, pour apprendre Node.js 20 en modules ESM, Express 4 et SQLite dans un projet unique qui grandit a chaque branche.

## Prerequis

Node.js 20 ou plus recent et npm, verifiables avec `node --version` et `npm --version`. Git pour naviguer entre les etapes. Un client HTTP en ligne de commande (`curl`) ou un client graphique pour appeler l'API. Aucune base de donnees a installer: SQLite est embarque dans le paquet `better-sqlite3` et la base est un simple fichier dans `data/`.

## Installation et lancement

```
npm install
cp .env.example .env
npm run db:init
npm start
```

Le serveur ecoute sur `http://localhost:3000` et repond par exemple a `GET /api/livres`. Les tests se lancent avec `npm test`.

Ces commandes correspondent a l'etat final du projet. Sur les premieres branches le projet n'a pas encore toutes ces pieces: il n'y a aucune dependance a installer avant l'etape 05, pas de fichier `.env.example` avant l'etape 13, pas de base SQLite ni de script `db:init` avant l'etape 14, et pas de tests avant l'etape 18. Sur ces branches, `npm install` puis `npm start` suffisent, et la liste exacte des scripts disponibles se lit dans `package.json`.

## Suivre le cours par les branches

Chaque etape est une branche fusionnee dans `master` dans l'ordre. `master` contient le projet complet, chaque branche `step-NN-...` contient le projet tel qu'il est a la fin de l'etape correspondante, avec la documentation limitee aux concepts deja vus.

```
git branch --list "step-*"
git checkout step-01-initialisation-du-projet
git checkout step-09-gestion-centralisee-des-erreurs
git checkout master
```

La facon recommandee de travailler est de se placer sur une branche, de lire la section correspondante de `CONCEPTS.md`, de relire le code livre, puis de faire l'exercice de la section avant de passer a la branche suivante. Comparer deux etapes se fait avec `git diff step-09-gestion-centralisee-des-erreurs step-10-architecture-en-couches`, qui montre exactement ce que l'etape a change.

Apres un changement de branche, relancer `npm install` si le `package.json` de l'etape declare de nouvelles dependances.

## Documents

[AVANCEMENT.md](AVANCEMENT.md) liste les dix-huit etapes et sert de suivi de progression.

[CONCEPTS.md](CONCEPTS.md) contient une section par etape: le probleme pose, le principe, son application dans le code livre, le piege courant et un exercice avec sa solution.

[README.en.md](README.en.md) est la version anglaise de ce document.
