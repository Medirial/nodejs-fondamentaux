# Progress

One line per step, in course order. Tick a box once the branch has been read, run and its
exercise completed.

- [x] step-01-initialisation-du-projet : hand written package.json with type module, start script, .gitignore and a first src/index.js
- [x] step-02-modules-esm-et-commonjs : named and default exports in src/lib, a CommonJS twin in src/legacy, and __dirname rebuilt from import.meta.url
- [x] step-03-systeme-de-fichiers-avec-fs-promises : reads and writes data/livres.json with fs/promises, handles ENOENT and adds the export:catalogue script
- [x] step-04-serveur-http-natif : serves the catalogue over node:http with manual routing, status codes and hand written JSON
- [x] step-05-premiers-pas-avec-express : rewrites the same API with Express 4, app.get, req.params and res.json
- [x] step-06-routing-avec-express-router : moves the book routes into an express.Router mounted on /api/livres and filters on req.query.disponible
- [x] step-07-middlewares-et-journalisation : adds morgan plus a home made logger and a timing middleware built on res.on('finish')
- [x] step-08-parsing-du-body-json : enables express.json() and adds POST, PUT and DELETE with 201 and 204 responses
- [x] step-09-gestion-centralisee-des-erreurs : introduces HttpError, asyncHandler, a 404 catch all and a single error middleware
- [x] step-10-architecture-en-couches : splits app.js from server.js and routes from controllers, services and business rules
- [x] step-11-validation-des-entrees : validates request bodies against declarative schemas and answers 400 with the list of messages
- [x] step-12-persistance-dans-un-fichier-json : replaces the in memory array with a repository writing data/livres.json, and makes every layer async
- [ ] step-13-variables-d-environnement : loads .env with dotenv and centralises port, log level and data file in a validated frozen config
- [ ] step-14-base-de-donnees-sqlite : opens data/bibliotheque.db with better-sqlite3 and creates the four tables with a replayable init script
- [ ] step-15-crud-avec-sqlite : rewrites the repositories with prepared statements and a join, and adds the authors resource
- [ ] step-16-utilisateurs-et-hachage-bcryptjs : adds sign up, bcrypt password hashing and a public view that never exposes the hash
- [ ] step-17-authentification-jwt-et-emprunts : signs JWT tokens on login, protects the write routes and adds the borrowing cycle inside SQLite transactions
- [ ] step-18-tests-avec-jest-et-supertest : runs unit and HTTP integration tests with Jest and Supertest on an isolated test database
