# Avancement

Les dix-huit etapes du projet, dans l'ordre des branches. Une case est cochee quand la branche correspondante est terminee.

- [x] step-01-initialisation-du-projet : squelette du depot, package.json en type module, script start et .gitignore
- [x] step-02-modules-esm-et-commonjs : imports nommes et par defaut, comparaison avec require, import.meta.url a la place de __dirname
- [x] step-03-systeme-de-fichiers-avec-fs-promises : lecture et ecriture de JSON avec fs/promises, chemins absolus, gestion du code ENOENT
- [x] step-04-serveur-http-natif : serveur createServer, routage manuel sur req.method et req.url, codes de statut et en-tetes ecrits a la main
- [x] step-05-premiers-pas-avec-express : reecriture avec Express 4, app.get, res.json, req.params et app.listen
- [x] step-06-routing-avec-express-router : extraction des routes des livres dans un routeur monte sous un prefixe, filtre par req.query
- [x] step-07-middlewares-et-journalisation : chaine de middlewares, morgan, logger maison et mesure de la duree des requetes
- [x] step-08-parsing-du-body-json : express.json, creation, modification et suppression de livres, codes 201 et 204
- [ ] step-09-gestion-centralisee-des-erreurs : classe HttpError, asyncHandler, middleware 404 et middleware d'erreur a quatre arguments
- [ ] step-10-architecture-en-couches : separation routes, controleurs et services, et extraction du demarrage dans src/server.js
- [ ] step-11-validation-des-entrees : schemas de validation, middleware validerCorps et reponse 400 detaillee
- [ ] step-12-persistance-dans-un-fichier-json : couche repository sur data/livres.json et propagation de async dans les couches
- [ ] step-13-variables-d-environnement : dotenv, .env.example et module de configuration valide au demarrage
- [ ] step-14-base-de-donnees-sqlite : connexion better-sqlite3, pragmas foreign_keys et WAL, script d'initialisation du schema
- [ ] step-15-crud-avec-sqlite : repositories SQL avec requetes preparees et jointure, ressource auteurs complete
- [ ] step-16-utilisateurs-et-hachage-bcryptjs : inscription, hachage bcrypt avec sel et non exposition du mot de passe
- [ ] step-17-authentification-jwt-et-emprunts : connexion, signature et verification de jetons, autorisation par role, cycle emprunt et retour dans une transaction SQLite
- [ ] step-18-tests-avec-jest-et-supertest : Jest en mode ESM, tests unitaires et tests HTTP avec Supertest sur une base isolee
