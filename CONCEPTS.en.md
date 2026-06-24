# Concepts

This document follows the same order as the course. Each section matches one step and one
branch of the repository, and covers the problem the step answers, the Node or Express idea
behind it, how that idea is applied to the library API, the mistake that usually comes with
it, and a short exercise followed by its solution.

Read a section before checking out the matching branch, then read the delivered code with the
section in mind. The file names quoted here are the ones actually present in that branch.

## 01 Node project initialization

### The problem

A Node project is not a folder of scripts you happen to run. Before writing a single line of
server code, several questions must be answered: what is this package called, which file
starts it, which module syntax do the files use, which commands can a newcomer type, and
which files must never reach the repository. Skipping those answers costs nothing on day one
and costs a lot on day thirty, when `node ../some/path/index.js` is the only way anyone
remembers to start the application.

### The idea

`package.json` is the contract of the project. It names the package, declares its entry
point, lists its dependencies, and above all exposes named scripts. `npm start` is a stable
command that survives any reorganisation of the source tree, because the mapping to a real
file lives in one place. The `"type": "module"` field decides how Node reads every `.js`
file in the project: as an ES module, with `import` and `export`, rather than as CommonJS.

`.gitignore` is the other half of the contract. Anything that can be regenerated
(`node_modules`, a database file, coverage output) or that is specific to one machine
(`.env`) stays out of version control.

### In this project

`package.json` declares `bibliotheque-api` in version `1.0.0`,
`"type": "module"`, `"main": "src/index.js"` and a single script,
`"start": "node src/index.js"`. There is no dependency at all at this point, which is worth
noting: Node alone already does a lot.

`.gitignore` ignores `node_modules/`, `.env`, `data/*.db`, `data/*.db-journal`, `logs/` and
`coverage/`. Those entries anticipate later steps, so nothing sensitive can slip in by
accident when SQLite and dotenv arrive.

`src/index.js` only prints the project name, `process.version` and `process.platform`.
`process` is a global object provided by Node, nothing is imported to use it, and it is the
same object that will later give access to environment variables.

`data/.gitkeep` is an empty file whose only purpose is to make the empty `data/` folder exist
in the repository, since Git tracks files and not directories.

### Common mistake

Adding `"type": "module"` after writing files that use `require`, or the reverse. The field
is read once for the whole package, and a mismatch produces `require is not defined in ES
module scope` or `Cannot use import statement outside a module`. Decide at step one.

The second classic mistake is committing `node_modules`. It bloats the repository, breaks on
another platform because of native binaries, and is exactly what `npm install` rebuilds.

### Exercise

Add a `dev` script that starts the application and restarts it whenever a source file
changes, without installing any dependency. Then explain why `npm start` works while
`npm dev` does not.

Solution.

```json
"scripts": {
  "start": "node src/index.js",
  "dev": "node --watch src/index.js"
}
```

Node 20 ships `--watch`, so nodemon is not needed for this. The command to run it is
`npm run dev`, not `npm dev`: npm only exposes a handful of scripts as direct subcommands,
`start`, `test`, `stop` and `restart`. Every other name needs the explicit `run` prefix.


## 02 ES modules versus CommonJS

### The problem

Node has carried two module systems for years. Older code and a large part of npm use
CommonJS, with `require` and `module.exports`. The standard adopted by the language itself
uses `import` and `export`. The two are not interchangeable, they resolve paths differently,
and the variables one of them offers for free do not exist in the other. Reading a tutorial
written for the wrong system is a common way to lose an afternoon.

### The idea

An ES module declares its exports statically, which means Node knows what a file provides
before running it. A module can expose several named exports, or one default export, or
both. Named exports are imported inside braces and keep their name, the default export is
imported without braces under any name the caller chooses.

Two rules surprise newcomers. Relative imports need the file extension, `./format.js` and
not `./format`. And `__dirname` and `__filename` do not exist: an ES module receives
`import.meta.url`, a `file://` URL, which `fileURLToPath` from `node:url` converts into a
real path.

### In this project

`src/lib/catalogue.js` uses named exports: the array `livres` holding three objects of shape
`{ id, titre, auteur, annee, disponible }`, plus `listerLivres()` and
`trouverLivreParId(id)`. The array lives in memory, so it resets on every restart, and a
comment says so: this is precisely the problem steps 12 and 15 will solve.

`src/lib/format.js` exports one function, `formaterLivre(livre)`, as a default export. One
useful thing per module is exactly the case where a default export is justified.

`src/legacy/exemple.cjs` does the same work in CommonJS, only as a comparison point. The
`.cjs` extension forces Node to read it as CommonJS even though `package.json` declares
`"type": "module"`. It prints `__dirname`, which it gets for free.

`src/index.js` imports both styles side by side, then rebuilds the path of the `src` folder:

```js
const cheminFichier = fileURLToPath(import.meta.url);
const dossierSrc = path.dirname(cheminFichier);
```

### Common mistake

Writing `import { formaterLivre } from './format.js'` when the module uses a default export.
The import resolves to `undefined` and the failure only shows up at call time, with a
`formaterLivre is not a function` that points at the wrong line. The mirror mistake is
`import catalogue from './catalogue.js'` on a module that only has named exports.

Passing `import.meta.url` straight to `path.dirname` is the other trap. On Windows the URL
looks like `file:///C:/Perso/...`, which no filesystem call accepts, and the error message
mentions a path that looks almost correct.

### Exercise

Add a named export `compterLivres()` to `src/lib/catalogue.js` and use it in `src/index.js`,
without touching the existing import line for `formaterLivre`.

Solution.

```js
// src/lib/catalogue.js
export function compterLivres() {
  return livres.length;
}

// src/index.js
import { listerLivres, compterLivres } from './lib/catalogue.js';
import formaterLivre from './lib/format.js';

console.log(`${compterLivres()} livres au catalogue`);
```

Named imports accumulate inside the same braces, so only the first import line changes. The
default import stays on its own line because a file can have at most one default export.


## 03 Reading and writing files with fs/promises

### The problem

Data held in a JavaScript array disappears when the process stops. The first durable storage
available to a Node program is the filesystem, and JSON is the obvious format: the language
already knows how to serialise and parse it. But file access brings three questions that the
in memory array never asked. Where exactly is the file, since a relative path depends on the
directory the command was launched from. What happens on the very first run, when the file
does not exist yet. And how do you avoid blocking the whole process while the disk works.

### The idea

`node:fs/promises` exposes the same operations as `node:fs` but returns promises, so they
compose with `async` and `await` instead of callbacks. A missing file is not a crash, it is
an error carrying `code === 'ENOENT'`, and treating that one code specially is what turns a
first run into a normal case rather than an exception.

Paths must be built from a known anchor. Deriving them from the module location through
`import.meta.url` gives the same result whatever the current working directory, unlike
`process.cwd()`.

### In this project

`src/lib/fichiers.js` imports `readFile`, `writeFile` and `mkdir` from `node:fs/promises`
and exposes three functions. `cheminProjet(...segments)` resolves a path from the project
root, computed once at module load with `path.resolve(dossierLib, '..', '..')`. It stays
synchronous because computing a path never touches the disk.

`lireJson(chemin, valeurParDefaut = [])` reads the file in `utf-8`, parses it, and catches
only `ENOENT`:

```js
if (erreur.code === 'ENOENT') {
  return valeurParDefaut;
}
throw erreur;
```

Any other error is rethrown, otherwise a corrupted JSON file or a permission problem would
silently look like an empty catalogue.

`ecrireJson(chemin, donnees)` creates the parent directory with `mkdir` in recursive mode,
then writes `JSON.stringify(donnees, null, 2)`. The indentation costs nothing and makes the
file readable and diffable line by line.

`scripts/exporter-catalogue.js` writes the in memory array to `data/livres.json`, and
`package.json` gains `"export:catalogue": "node scripts/exporter-catalogue.js"`.
`src/index.js` reads the file back with a top level `await`, allowed in an ES module without
wrapping the file in an async function.

### Common mistake

Catching every error and returning the default value. The `try` block then hides real
failures: a truncated file, a wrong encoding, a directory where a file was expected. The
program keeps running on empty data and the bug surfaces much later, far from its cause.

Forgetting `'utf-8'` on `readFile` is the other classic. Without it the function resolves to
a `Buffer`, and `JSON.parse` happens to work on it through implicit conversion, which hides
the mistake until a non ASCII character appears.

### Exercise

Write `ajouterAuFichier(chemin, element)` that appends one element to a JSON array stored in
a file, even if the file does not exist yet.

Solution.

```js
export async function ajouterAuFichier(chemin, element) {
  const elements = await lireJson(chemin, []);
  elements.push(element);
  await ecrireJson(chemin, elements);
  return elements;
}
```

The default value of `lireJson` handles the first run, so no separate branch is needed. Note
that the whole array is read and written back on every call, which is acceptable here and is
exactly the limitation the SQLite steps will remove.


## 04 HTTP server with the native http module

### The problem

A framework hides how an HTTP server actually works. Before reaching for Express, it is
worth spending one step writing the server by hand, because everything Express does later is
a shortcut over these exact objects. Without that step, `res.json` looks like magic and a
missing `Content-Type` header becomes impossible to diagnose.

### The idea

`createServer` from `node:http` takes a function called for every request, with two
arguments. `req` is a readable stream carrying `method`, `url` and `headers`. `res` is a
writable stream on which you set the status code and the headers with `writeHead`, then send
the body with `end`. Nothing else happens automatically: the module knows only text, so
serialising an object and announcing its media type is the caller's job.

Routing at this level is a series of comparisons on `req.method` and on the path. There is
no route table, no parameter extraction, no ordering rules, only `if` statements you write
yourself.

### In this project

`src/index.js` defines `PORT = 3000` and a helper that concentrates the
repetitive part:

```js
function repondreJson(res, statut, donnees) {
  res.writeHead(statut, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(donnees));
}
```

The handler parses the URL with `new URL(req.url, 'http://localhost')`. The base is
artificial: `req.url` never contains the host, but the `URL` constructor requires an
absolute URL, so a dummy base buys a real parser for the path and the query string.

Any method other than `GET` returns 405 immediately. `GET /` answers 200 with
`Content-Type: text/plain` and the text `API Bibliotheque`. `GET /api/livres` returns the
serialised array. A path starting with `/api/livres/` is split on `/`, and index 3 holds the
identifier:

```js
const id = Number(chemin.split('/')[3]);
```

That manual slicing is precisely what the Express router removes at step 6. Unknown paths
answer 404 in JSON, and the data still comes from `src/lib/catalogue.js`.

### Common mistake

Sending the response and forgetting to `return`. Execution continues into the next `if`,
a second `writeHead` runs, and Node throws `ERR_HTTP_HEADERS_SENT`, an error whose message
never mentions the branch that answered first. Every branch in this file ends with `return`
for that reason.

The other frequent mistake is passing an object straight to `res.end`. It is converted with
`String()`, so the client receives `[object Object]` with a 200 status and no obvious clue.

### Exercise

Add a `GET /api/livres/disponibles` route returning only the available books, and make sure
it does not collide with the `/api/livres/:id` branch.

Solution.

```js
if (chemin === '/api/livres/disponibles') {
  repondreJson(res, 200, listerLivres().filter((livre) => livre.disponible));
  return;
}

if (chemin.startsWith('/api/livres/')) {
  // ...
}
```

Order decides the outcome. Placed after the `startsWith` branch, the new route would never
run: `Number('disponibles')` is `NaN`, no book matches, and the client would get a 404. The
fixed path must be tested before the parameterised one, a rule that stays true with Express.


## 05 First Express server

### The problem

The hand written server of step 4 works, but most of its code has nothing to do with the
library. Splitting a path on slashes, serialising by hand, setting `Content-Type` on every
answer, returning after each branch: that is plumbing, repeated identically in every Node
project ever written. It is also where the bugs are, since every branch is an opportunity to
forget a header or a `return`.

### The idea

Express is a thin layer over `node:http`. It keeps the same `req` and `res` objects and adds
three things that matter here. A declarative route table, where a method and a path pattern
map to a handler. Automatic extraction of path parameters into `req.params`. And richer
response helpers, where `res.json(valeur)` serialises, sets the JSON media type and ends the
response in one call, while `res.status(code)` returns `res` so calls chain.

An Express application is an object built by `express()`, on which routes are declared, and
which is finally handed to `app.listen`.

### In this project

`package.json` gains `express` in `^4.22.2` under `dependencies`, installed
with `npm install express@4`.

`src/index.js` is rewritten around three routes. `GET /` answers
`res.json({ message: 'API Bibliotheque', version: '1.0.0' })`, and the root is now JSON
rather than plain text. `GET /api/livres` answers `res.json(listerLivres())`.
`GET /api/livres/:id` reads the parameter:

```js
const id = Number(req.params.id);
const livre = trouverLivreParId(id);

if (!livre) {
  res.status(404).json({ erreur: 'Livre introuvable' });
  return;
}

res.json(livre);
```

Every `writeHead`, every `JSON.stringify` and the whole manual dispatch chain disappear. The
data still comes from the in memory array in `src/lib/catalogue.js`, so the responses are
byte for byte the ones of step 4, obtained with far less code. Comparing the two branches
with `git diff` is the most convincing part of this step.

### Common mistake

Forgetting that route parameters are always strings. `req.params.id` is `'2'`, and
`livres.find((livre) => livre.id === '2')` returns `undefined` because `===` compares types
too. The bug looks like a missing book, not like a type problem, which is why the explicit
`Number()` is written on its own line here.

The second mistake is installing Express 5 while following material written for Express 4.
The pin `express@4` in this project is deliberate: error handling of async functions, covered
at step 9, behaves differently in version 5.

### Exercise

Add `GET /api/livres/:id/auteur` returning only `{ auteur }` for a book, and a 404 with the
same shape as the other routes when the book does not exist.

Solution.

```js
app.get('/api/livres/:id/auteur', (req, res) => {
  const livre = trouverLivreParId(Number(req.params.id));

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json({ auteur: livre.auteur });
});
```

Express matches routes segment by segment, so `/api/livres/:id` and `/api/livres/:id/auteur`
never overlap: they do not have the same number of segments. The duplicated 404 block is
starting to itch, and step 9 removes it for good.


## 06 Organizing routes with express.Router

### The problem

Declaring every route on the application object works for three routes. With books, authors,
users and borrowings, the entry file becomes a thousand line list where the URL prefix
`/api/livres` is repeated on every line. Changing the prefix means editing every line, and
two developers working on two resources always edit the same file.

### The idea

`express.Router()` creates a small, mountable application. Routes declared on it use paths
relative to wherever it is mounted, so the prefix is written once, in the mounting call. The
router is exported like any module and the parent application attaches it with
`app.use('/api/livres', livresRouter)`.

The same step introduces `req.query`, the parsed query string. It is the natural place for
optional filters, sorting or pagination, because those refine a collection instead of
identifying a resource.

### In this project

`src/routes/livres.routes.js` creates the router, declares `GET /` and
`GET /:id` on it, and exports it by default. The paths are bare because the prefix lives
elsewhere.

The list route supports the `disponible` query parameter:

```js
const filtre = req.query.disponible;

if (filtre === 'true' || filtre === 'false') {
  const attendu = filtre === 'true';
  res.json(livres.filter((livre) => livre.disponible === attendu));
  return;
}

res.json(livres);
```

Any other value, including an absent parameter, returns the whole list. `src/index.js` keeps
the welcome route and mounts the router with `app.use('/api/livres', livresRouter)`. No URL
changes behaviour, `GET /api/livres`, `GET /api/livres/1` and `GET /api/livres?disponible=true`
all answer as before. That is the point: a pure reorganisation, verifiable by the fact that
nothing observable moves.

### Common mistake

Repeating the prefix inside the router, writing `router.get('/api/livres/:id')` after
mounting on `/api/livres`. The real URL becomes `/api/livres/api/livres/:id` and the
expected one answers 404, with no error message anywhere to explain it.

The other trap is comparing `req.query.disponible` to a boolean. Query values are always
strings, so `req.query.disponible === true` is always false and the filter silently never
applies. `'false'` is also a non empty string, therefore truthy, so `if (req.query.disponible)`
is true even when the client asked for unavailable books.

### Exercise

Add a `q` query parameter filtering books whose title contains the given text, case
insensitive, and make it combine with `disponible`.

Solution.

```js
router.get('/', (req, res) => {
  let resultat = listerLivres();
  const { disponible, q } = req.query;

  if (disponible === 'true' || disponible === 'false') {
    resultat = resultat.filter((livre) => livre.disponible === (disponible === 'true'));
  }

  if (typeof q === 'string' && q.trim() !== '') {
    const terme = q.toLowerCase();
    resultat = resultat.filter((livre) => livre.titre.toLowerCase().includes(terme));
  }

  res.json(resultat);
});
```

Each filter narrows the previous result instead of starting over, so the parameters combine
naturally and adding a third one later changes nothing to the first two.


## 07 Middlewares and request logging

### The problem

Some work concerns every request and belongs to no route in particular: recording what came
in, reading the body, checking a token, measuring how long the answer took. Copying that code
into each handler guarantees it will be forgotten in one of them, and that one is always the
route which later misbehaves in production.

### The idea

A middleware is a function `(req, res, next)` registered with `app.use`. It receives the
request before the routes, can read or enrich `req`, then calls `next()` to hand control to
the next function in the chain. One that answers instead of calling `next()` stops the chain
deliberately, which is how authentication rejects a request. One that neither answers nor
calls `next()` leaves the request hanging until the client times out, with nothing logged.

Registration order is execution order. That single rule explains most Express surprises.

### In this project

`morgan` is installed and registered first with `app.use(morgan('dev'))`, one line per
request. `src/lib/logger.js` is a home made logger of thirty lines. It exports an object with
`info`, `warn` and `error`, all delegating to one `ecrire` function that prefixes the message
with an ISO timestamp and the uppercased level. A logger is only formatting plus a write.

`src/middlewares/journal.js` measures the duration:

```js
const debut = process.hrtime.bigint();

res.on('finish', () => {
  const dureeMs = Number(process.hrtime.bigint() - debut) / 1_000_000;
  logger.info(`${req.method} ${req.originalUrl}`, {
    statut: res.statusCode,
    duree: `${dureeMs.toFixed(1)} ms`
  });
});

next();
```

The duration cannot be computed in the body of the middleware, since the response has not
been sent yet. The `finish` event fires when the last byte has been handed to the operating
system, which is the only moment `res.statusCode` is final. `process.hrtime.bigint` returns
monotonic nanoseconds, so a clock resynchronisation during the request cannot produce a
negative duration, unlike `Date.now()`.

`src/index.js` registers both before the routes, with a comment stating that declaration
order is execution order.

### Common mistake

Forgetting `next()`. The request never reaches the router, the client waits, and no stack
trace appears, because nothing failed. Debugging usually starts by suspecting the route.

Registering the logger after `app.use('/api/livres', livresRouter)` is subtler: everything
still works, but book requests are not logged, and the gap is noticed too late.

### Exercise

Write a middleware that adds an `X-Response-Time` header carrying the duration in
milliseconds, and explain why setting it inside `res.on('finish')` cannot work.

Solution.

```js
export function tempsReponse(req, res, next) {
  const debut = process.hrtime.bigint();

  const finOriginale = res.end;
  res.end = function (...args) {
    const dureeMs = Number(process.hrtime.bigint() - debut) / 1_000_000;
    res.setHeader('X-Response-Time', `${dureeMs.toFixed(1)}ms`);
    return finOriginale.apply(this, args);
  };

  next();
}
```

Headers must be written before the body starts, and `finish` fires once everything is gone,
so `setHeader` would throw `ERR_HTTP_HEADERS_SENT`. Wrapping `res.end` is the usual
workaround, and it shows that a timing header is harder than a timing log.


## 08 Parsing the request body and writing data

### The problem

Reading data is half an API. Creating, updating and deleting need the client to send a
payload, and that payload arrives as a stream of bytes. Express does not read it for you:
`req.body` is `undefined` until something buffers the chunks, concatenates them and parses
the result. Choosing the right status code for the answer is the other half of the question,
because `200` for everything throws away information the client could use.

### The idea

`express.json()` is a middleware that reads the body when the request carries
`Content-Type: application/json`, parses it and stores the result in `req.body`. It ignores
other media types, so a form upload passes through untouched.

On the HTTP side, three codes matter here. `201 Created` says a resource now exists and the
answer carries the server's version of it, with its identifier. `200 OK` fits an update, since
the resource already existed. `204 No Content` says the operation succeeded and there is
nothing to read, and the specification forbids a body on that status.

### In this project

`src/index.js` registers `app.use(express.json())` before mounting the routers.

`src/lib/catalogue.js` gains an identifier counter and three functions. `ajouterLivre` bumps
`dernierId`, defaults `disponible` to `true` when absent, pushes the object and returns it.
The counter is deliberate: `livres.length + 1` would hand the same id to two books after a
deletion. `modifierLivre(id, champs)` uses `Object.assign` to mutate the object already in
the array, and returns `undefined` when the book does not exist. `supprimerLivre(id)` splices
the entry out and returns a boolean.

`src/routes/livres.routes.js` gains the three verbs. `POST /` answers 201 with the created
book. `PUT /:id` answers 200 or 404. `DELETE /:id` answers `res.status(204).end()`, with
`end()` and not `json()`, or 404.

No validation happens yet, and that is explicit: `ajouterLivre(req.body)` accepts anything,
including a book with no title, and step 11 fixes it.

### Common mistake

Sending a POST without the `Content-Type: application/json` header. `express.json()` skips
the request, `req.body` stays undefined, and destructuring it throws a 500 that looks like a
server bug while the problem is on the client side. With `curl`, `-H "Content-Type:
application/json"` is not optional.

The other classic is `res.status(204).json(livre)`. Some clients tolerate it, proxies and
strict HTTP libraries do not, and the failure appears far from the code that caused it.

### Exercise

Add `PATCH /:id/disponibilite` that flips the availability of a book without touching any
other field, and answers 404 when the book is unknown.

Solution.

```js
router.patch('/:id/disponibilite', (req, res) => {
  const id = Number(req.params.id);
  const livre = trouverLivreParId(id);

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json(modifierLivre(id, { disponible: !livre.disponible }));
});
```

The book is read before being modified because the new value depends on the old one. This
route needs no body at all, so it works whether or not the client sends `Content-Type`, which
is a good way to check that `express.json()` really is optional for empty payloads.


## 09 Centralized error handling

### The problem

By step 8 the same block appears five times: check, then `res.status(404).json({ erreur:
'Livre introuvable' })`. The error format is decided in five places, so it will drift. Worse,
nothing handles the unexpected. An exception thrown inside an async handler in Express 4 is
not caught by the framework: the promise rejects, nobody listens, and the request hangs
forever instead of answering 500.

### The idea

Three pieces solve this. An application error class carrying the HTTP status, so the code
that detects a problem describes it without deciding how it is rendered. A wrapper that
reconnects a rejected promise to `next`, since `next(err)` is the only way to reach the error
middleware. And an error middleware, recognised by Express because it takes four parameters,
registered last, which turns any error into a response of one single shape.

### In this project

`src/lib/erreurs.js` defines `class HttpError extends Error` with
`constructor(statut, message, details = null)`, plus the shortcuts `nonTrouve(message)` and
`requeteInvalide(message, details)`. Both are declared here but not called yet: the routes of
this step still build `new HttpError(404, ...)` by hand, and the shortcuts come into service at
step 10, once the business rules move into a service layer.

`src/lib/async-handler.js` is one line of real work:

```js
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
```

`Promise.resolve` accepts a synchronous return value too, so the wrapper is harmless on
handlers that are not async yet. It is applied everywhere from this step on, so that step 12
can turn the handlers async with nothing else to change.

`src/middlewares/erreurs.js` exports two middlewares. `routeInconnue` calls
`next(new HttpError(404, 'Route introuvable'))` rather than answering directly, so an unknown
URL produces exactly the same envelope as any other error. `gestionErreurs(err, req, res,
next)` logs with `logger.error`, derives the status from `err.statut || 500`, and answers
`{ erreur: { statut, message, details } }`. A 500 message is replaced by
`'Erreur interne du serveur'`, because a real message may contain a file path or an SQL
query.

`src/routes/livres.routes.js` now throws `new HttpError(404, 'Livre introuvable')` and wraps
every handler in `asyncHandler`. `src/index.js` registers `routeInconnue` then
`gestionErreurs` after all routers.

### Common mistake

Declaring the error middleware with three parameters. Express counts arity, so
`(err, req, res)` is registered as an ordinary middleware, is never called with an error, and
the application answers with the default HTML error page instead. The unused `next` must
stay.

Registering `routeInconnue` before the routers is the other order mistake: it then catches
every request and the entire API answers 404.

### Exercise

Make a validation error return 400 with the list of problems, using the existing pieces
only, and check what the client receives.

Solution.

```js
import { requeteInvalide } from '../lib/erreurs.js';

router.post('/', asyncHandler((req, res) => {
  if (!req.body.titre) {
    throw requeteInvalide('Donnees invalides', ['titre est requis']);
  }

  res.status(201).json(ajouterLivre(req.body));
}));
```

The response is `{ "erreur": { "statut": 400, "message": "Donnees invalides", "details":
["titre est requis"] } }`. The route says what is wrong, the middleware decides the shape,
and moving that check into a reusable middleware is exactly what step 11 does.


## 10 Layered architecture and app / server split

### The problem

A route handler that reads `req`, applies a business rule, touches the data and builds the
response mixes four responsibilities in ten lines. It cannot be tested without an HTTP
request, the business rule cannot be reused from a command line script, and changing the
storage means editing every route. On top of that, an application that calls `app.listen` at
import time cannot be imported by a test without reserving a port.

### The idea

Each layer talks only to the one below it. The router maps a method and a path to a
function. The controller translates: it extracts what the service needs from `req` and turns
the result into a response. The service holds the business rules and knows nothing about HTTP.
The data access lives below it, and the service is its only caller.

Separately, building the application and starting it become two files. `app.js` exports a
configured Express application with no `listen`, `server.js` imports it and binds the port.

### In this project

`src/app.js` registers `morgan`, `journal`, `express.json()`, the welcome route, the book
router, then `routeInconnue` and `gestionErreurs`, and exports the app by default. There is
no `app.listen` in it, with a comment explaining that this is what lets Supertest import it
at step 18.

`src/server.js` imports `app`, defines `PORT` and calls `app.listen`. `src/index.js` is
deleted, and `package.json` points `start` and `main`
at `src/server.js`.

`src/services/livres.service.js` holds `lister`, `obtenirParId`, `creer`, `modifier` and
`supprimer`. It is the only module importing `src/lib/catalogue.js`, and it throws
`nonTrouve('Livre introuvable')` because a missing book is a business decision, not a transport
one. The shortcut from `src/lib/erreurs.js` replaces `new HttpError(404, ...)` here and in every
service that follows: the status is written in one place, and the code that spots the problem
only has to name the case.

`src/controllers/livres.controller.js` contains no `if` at all:

```js
export function obtenir(req, res) {
  const livre = livresService.obtenirParId(Number(req.params.id));
  res.status(200).json(livre);
}
```

`src/routes/livres.routes.js` shrinks to five lines mapping paths to controller functions
wrapped in `asyncHandler`, and reads like a table of contents.

### Common mistake

Letting `req` or `res` leak into the service, usually by passing the whole `req.query` object
or by calling `res.json` from there. The service then depends on Express again, cannot be
unit tested, and the layering exists only on paper.

The reverse mistake is putting business rules back in the controller, for instance checking
that the book exists before calling the service. The rule then lives in two places and the
two versions eventually disagree.

### Exercise

Add a route returning the number of available books, going through all three layers.

Solution.

```js
// src/services/livres.service.js
export function compterDisponibles() {
  return listerLivres().filter((livre) => livre.disponible).length;
}

// src/controllers/livres.controller.js
export function compter(req, res) {
  res.status(200).json({ disponibles: livresService.compterDisponibles() });
}

// src/routes/livres.routes.js
router.get('/statistiques', asyncHandler(livresController.compter));
```

The counting rule lives in the service, the response shape in the controller, the URL in the
router. `/statistiques` must be declared before `/:id`, otherwise Express matches the
parameterised route first and the service receives `NaN`.


## 11 Input validation

### The problem

Since step 8, `POST /api/livres` accepts anything. A book with no title, a year of `"mille
neuf cent"`, an extra `id` field overwriting the real one: all of it enters the catalogue. An
API is a public surface, and every field arriving from a client is untrusted input until
something has checked it. Writing those checks inside each controller works once and rots
quickly, because the rules are then invisible from the outside.

### The idea

Describe the expected shape as data, not as code. A schema is an object mapping each field to
its constraints, which makes it readable at a glance and reusable by tests and documentation.
A generic function walks the schema and returns the list of problems, and a middleware factory
turns any schema into a middleware that rejects invalid bodies before the controller runs.

Returning every error at once matters. Answering only the first one forces the user to fix
their form field by field, one round trip at a time.

### In this project

`src/lib/validation.js` exports `valider(schema, donnees)`. For each field it checks presence
(`requis`), then type (`chaine`, `entier`, `booleen`), then constraints. `min` and `max` mean
length for a string and value for a number, which is why the code computes
`typeof valeur === 'string' ? valeur.length : valeur`. Validation stops at the field level as
soon as the type is wrong, since testing the length of a number would only pile up absurd
messages. An empty body produces `'Aucun champ exploitable dans le corps de la requete'`,
which is the guarantee that a `PUT` carries at least one field.

`src/schemas/livre.schema.js` exports `creationLivre` (required title of 1 to 200 characters,
required author, integer year between 1450 and the current year, optional boolean
availability) and `miseAJourLivre`, the same rules with nothing required.

`src/middlewares/validation.js` exports `validerCorps(schema)`, a function returning the
middleware:

```js
if (erreurs.length > 0) {
  next(new HttpError(400, 'Donnees invalides', erreurs));
  return;
}
next();
```

The array travels in `details`, which `gestionErreurs` already copies into the response.
`src/routes/livres.routes.js` wires `validerCorps(creationLivre)` on `POST /` and
`validerCorps(miseAJourLivre)` on `PUT /:id`, before the controller and without
`asyncHandler`, since the middleware is synchronous.

### Common mistake

Calling `validerCorps` without its schema, writing `router.post('/', validerCorps, ...)`.
Express then registers the factory itself as the middleware, so it is called with
`(req, res, next)` as its `schema` argument, and it returns a function that Express ignores.
Nothing is validated and nothing fails visibly.

The other mistake is validating after the controller, or trusting `req.body` in a route
without validation. `PATCH` routes are the usual victims.

### Exercise

Extend the schema so that `annee` may not be in the future, and check the message returned
for `annee: 3000`.

Solution.

```js
const anneeCourante = new Date().getFullYear();

export const creationLivre = {
  annee: { type: 'entier', requis: true, min: 1450, max: anneeCourante }
};
```

This is already what the delivered schema does, and the answer is `annee doit valoir au plus
2026`. The value is computed once at module load, which a comment in the file points out: a
process running from 31 December to 1 January would wrongly reject a book published in the new
year, until it is restarted.


## 12 Persisting data to a JSON file

### The problem

Everything created through the API so far vanishes on restart, because the catalogue is an
array in memory. Persisting it means introducing a storage medium, and the naive way is to
call `readFile` and `writeFile` directly from the service. The service would then know about
paths, encodings and JSON parsing, and swapping the storage for a database later would mean
rewriting the business rules along with it.

### The idea

A repository is the layer whose only job is to store and retrieve. It exposes intentions
(`lireTous`, `trouverParId`, `inserer`, `mettreAJour`, `supprimer`) and hides the medium
completely. The service calls those functions and never learns whether the data sits in a
file, a database or over the network.

The visible consequence is that `async` propagates. As soon as the bottom layer waits on the
disk, waiting climbs up through the service to the controller. That contamination is normal
and is not a design flaw.

### In this project

`src/repositories/livres.repository.js` uses `lireJson` and `ecrireJson` from
`src/lib/fichiers.js` on `data/livres.json`. `inserer` computes the next id from the maximum
present in the file:

```js
const idMax = livres.reduce((max, courant) => Math.max(max, courant.id), 0);
```

An in memory counter would restart at zero after a reboot and overwrite existing
identifiers. `mettreAJour` rebuilds the object as `{ ...livres[position], ...champs, id }`,
with `id` placed last so a client cannot renumber a resource through its request body.

`src/services/livres.service.js` now awaits the repository and every function becomes async.
`src/controllers/livres.controller.js` awaits the services, and the routers do not change at
all, because `asyncHandler` was already in place since step 9.

`src/lib/catalogue.js` and `scripts/exporter-catalogue.js` are deleted. `scripts/seed-json.js` replaces them, writing three starting
books, wired as the `seed:json` npm script. A comment at the top of the repository lists the
limits that justify moving to a database: the whole file is reread and rewritten on every
call, there is no query language, two concurrent requests can read the same version and one
will overwrite the other, and there are no relations, constraints or indexes.

### Common mistake

Forgetting one `await` in the controller. `res.json` then receives a pending promise, which
serialises to `{}`, so the client gets a 200 with an empty object and no error anywhere. This
is why the controller file carries a comment about it.

The second mistake is keeping the data in a module level variable as a cache. Two processes,
or one process restarted, then disagree with the file, and the bug is intermittent.

### Exercise

Add `compterParDisponibilite()` to the repository, returning `{ disponibles, empruntes }`,
and explain why it belongs there rather than in the service.

Solution.

```js
export async function compterParDisponibilite() {
  const livres = await lireTous();
  const disponibles = livres.filter((livre) => livre.disponible).length;

  return { disponibles, empruntes: livres.length - disponibles };
}
```

Counting is a read, and reads belong to the storage layer, which is the only one able to
optimise them. With a JSON file the whole array is loaded anyway, but at step 15 the same
function becomes a single `SELECT COUNT(*) ... GROUP BY`, and the service does not change.


## 13 Environment variables with dotenv

### The problem

`const PORT = 3000` written in the source means the port is a property of the code, not of
the deployment. The same is true for the log level, the data file location and, very soon,
the database path and the token signing secret. Hard coding those values forces a code change
to deploy elsewhere, and hard coding a secret puts it in the repository history forever.

### The idea

Configuration comes from the environment. `process.env` already carries it, and `dotenv`
loads a local `.env` file into that object so a developer machine looks like any other
environment. The `.env` file is never committed, while a committed `.env.example` documents
which variables are expected.

One module reads `process.env`, applies defaults, converts types and validates. Everything
else imports that module and never touches `process.env` again. Validation happens at
startup, because a configuration error must stop the process immediately rather than surface
on the first request.

### In this project

`.env.example` contains `PORT=3000`, `NODE_ENV=development`, `LOG_LEVEL=info` and
`DATA_FILE=data/livres.json`. The local `.env` is copied from it and stays ignored by Git,
an entry already present in `.gitignore` since step 1.

`src/config/env.js` starts with `import 'dotenv/config';` on the very first line. That side
effect import must come first: any read of `process.env` performed earlier would see
`undefined`. It then converts `PORT` with `Number`, rejects a non integer or non positive
value, rejects a `NODE_ENV` outside `development`, `test` and `production`, and exports
`Object.freeze({ port, nodeEnv, logLevel, dataFile })`. Freezing prevents a module from
mutating the configuration at runtime, a reliable source of bugs nobody can reproduce.

`src/server.js` uses `config.port`, `src/repositories/livres.repository.js` builds its path
from `config.dataFile`, `src/app.js` picks the morgan format with
`config.nodeEnv === 'development' ? 'dev' : 'combined'`, and `src/lib/logger.js` compares
levels against an ordered array `['debug', 'info', 'warn', 'error']` to drop messages below
`config.logLevel`. An unknown level gives an index of `-1`, and the logger then prints
everything rather than silently losing logs because of a typo.

### Common mistake

Reading `process.env.PORT` in a module imported before `dotenv/config` has run. Import order
in ES modules is resolved depth first before any code executes, so the variable is empty and
the default value silently wins. Centralising all reads in one module removes the question.

Forgetting that everything in `process.env` is a string is the other one. `app.listen('3000')`
happens to work, but `if (process.env.DEBUG)` is true even when the value is the string
`'false'`.

### Exercise

Add a `CORS_ORIGIN` variable with a default of `http://localhost:5173`, validated as an
absolute URL.

Solution.

```js
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

try {
  new URL(corsOrigin);
} catch {
  throw new Error(`CORS_ORIGIN invalide : "${corsOrigin}". Attendu une URL absolue.`);
}

const config = Object.freeze({ port, nodeEnv, logLevel, dataFile, corsOrigin });
```

The `URL` constructor is the validation, no regular expression needed. The variable is also
added to `.env.example`, otherwise the next person cloning the project has no way of knowing
it exists.


## 14 SQLite connection and schema initialization script

### The problem

The JSON repository listed its own limits at step 12: full rewrites, no query language, no
concurrency control, no relations. A book has an author, an author has books, a loan links a
book and a user. Expressing that with nested JSON objects means duplicating the author name
in every book and repairing all copies by hand when it changes.

### The idea

A relational database stores each entity in its own table and links them with foreign keys.
SQLite is the smallest possible way to get one: no server, no daemon, no credentials, the
whole database is a single file. `better-sqlite3` opens that file and runs queries
synchronously, which is a deliberate design choice rather than a limitation, since a local
file read is faster than the overhead of scheduling a callback.

The schema is created by a script that can be replayed. `CREATE TABLE IF NOT EXISTS` makes
running it twice harmless, which is what allows a new developer to type one command and get
a working database.

### In this project

`.env.example` gains `DB_FILE=data/bibliotheque.db` and `src/config/env.js` exposes
`config.dbFile`.

`src/db/database.js` resolves the absolute path with `cheminProjet`, creates the parent
directory with `mkdirSync(..., { recursive: true })` because `better-sqlite3` refuses to open
a database in a missing folder, opens the connection and sets two pragmas:

```js
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
```

SQLite does not enforce foreign keys by default, for historical compatibility, so without the
first line a book could reference an author that does not exist. WAL mode moves writes to a
side file so reads are not blocked during a write, and it creates the neighbouring `-wal` and
`-shm` files, both added to `.gitignore`.

`scripts/init-db.js` runs the whole schema in one `db.exec` call: `auteurs` (with
`nom TEXT NOT NULL UNIQUE`), `livres` (with `auteur_id INTEGER NOT NULL REFERENCES
auteurs(id)`, `disponible INTEGER NOT NULL DEFAULT 1` and `cree_le` defaulting to
`datetime('now')`), `utilisateurs` and `emprunts`. It then seeds three authors with
`INSERT OR IGNORE`, which relies on the `UNIQUE` constraint to stay idempotent, adds three
books if their title is absent, and prints the row count of each table. The npm script is
`db:init`. The API still runs on the JSON repository at this step, only the schema is created.

### Common mistake

Assuming foreign keys are enforced because they are written in the schema. Without the
pragma, SQLite parses `REFERENCES` and ignores it, so orphan rows accumulate quietly and are
only discovered by a join that returns nothing. The pragma is per connection, so it must be
set every time the database is opened.

Committing the `.db` file is the other one. It is a binary, it conflicts on every merge, and
it is regenerated by `npm run db:init`.

### Exercise

Add an index on `livres.auteur_id` and explain why the script stays replayable.

Solution.

```sql
CREATE INDEX IF NOT EXISTS idx_livres_auteur_id ON livres(auteur_id);
```

`GET /api/auteurs/:id/livres` at step 15 filters on that column, and without an index SQLite
scans the whole table. `IF NOT EXISTS` applies to indexes exactly as it does to tables, so
adding the line to the `db.exec` block keeps `npm run db:init` runnable as many times as
needed.


## 15 Full CRUD on SQLite for books and authors

### The problem

The tables exist but nothing uses them. Moving the API onto SQL raises questions the JSON
file never asked. How are queries written without opening the door to injection. How is a
book returned with its author name when the two live in different tables. And how far does
this change ripple upward, given that every service and controller currently awaits an
asynchronous repository.

### The idea

A prepared statement separates the SQL text from the values. The text is compiled once, the
values travel apart and are never concatenated into the query, which makes injection
impossible by construction. `better-sqlite3` prepares with `db.prepare` and runs with
`.get()` for one row, `.all()` for many and `.run()` for a write.

A `LEFT JOIN` brings related rows together in a single query, so returning a book with its
author name costs one round trip rather than one query per book. SQLite has no boolean type,
so one mapping function translates between the stored `0` or `1` and the exposed boolean.

### In this project

`src/repositories/livres.repository.js` prepares its statements at module load, not inside
the functions, so SQLite compiles each plan once. `SELECT_BASE` carries the join:

```sql
SELECT l.id, l.titre, l.auteur_id, l.annee, l.disponible, l.cree_le, a.nom AS auteur
FROM livres l
LEFT JOIN auteurs a ON a.id = l.auteur_id
```

`mapperLivre` converts `disponible === 1` into a boolean and every function passes through
it. `inserer` returns the row read back from `lastInsertRowid`, so the client receives what
the database actually stored, defaults included. `mettreAJour` builds its `SET` clause from
the fields present, iterating over a hard coded allowed list, because without that white list
a client could name any column in its body. `supprimer` returns
`deleteLivre.run(id).changes > 0`, which distinguishes a deletion from an unknown id.

The functions stay `async` even though the driver is synchronous, so the layers above do not
change and a future move to a network driver would touch this file only.

The authors resource follows the same pattern in `src/repositories/auteurs.repository.js`,
`services/auteurs.service.js`, `controllers/auteurs.controller.js` and
`routes/auteurs.routes.js`, serving `GET /api/auteurs`, `GET /api/auteurs/:id`,
`GET /api/auteurs/:id/livres` and `POST /api/auteurs` validated by
`src/schemas/auteur.schema.js`. `listerLivres` calls `obtenirParId` first, so an unknown
author gives a 404 rather than an empty array suggesting an author with no books.

`src/schemas/livre.schema.js` replaces the free text `auteur` field with a required integer
`auteur_id`, and `livres.service.js` checks the author exists before inserting, raising
`requeteInvalide(...)` rather than `new HttpError(400, ...)`. The foreign key would refuse the
insert anyway, but as a technical exception turned into a 500, while the client only sent a
wrong value. Books and authors both use `nonTrouve` for their 404s, so no status is hard coded.

`scripts/seed-json.js`, `data/livres.json` and `DATA_FILE` are removed at this step.

### Common mistake

Building SQL by concatenation instead of passing parameters. A title containing a quote
breaks the query, and a crafted one rewrites it. The only acceptable interpolation in this
project is a table name taken from a hard coded list, because SQL allows no parameter there.

Returning `disponible` raw is subtler: the API contract silently moves from `true` to `1`,
and every client comparing with `===` breaks.

### Exercise

Add `GET /api/livres?auteur_id=2` filtering books by author at the SQL level.

Solution.

```js
const selectParAuteur = db.prepare(`${SELECT_BASE} WHERE l.auteur_id = ? ORDER BY l.id`);

export async function lireTous({ disponible, auteurId } = {}) {
  if (auteurId !== undefined) {
    return selectParAuteur.all(auteurId).map(mapperLivre);
  }
  // ...
}
```

The service converts `req.query.auteur_id` with `Number` before passing it down, since query
values are strings and SQLite would not match `'2'` against an integer column.


## 16 Users and password hashing

### The problem

The `utilisateurs` table created at step 14 has a `mot_de_passe_hash` column, not a
`mot_de_passe` one. Storing a password in clear text means anyone reading the database file,
a backup or a stray log line owns every account, including the accounts users reuse
elsewhere. Encrypting is not the answer either: it is reversible and the key would sit next
to the data.

### The idea

A password is hashed, never stored. A hash is one way: the server checks a candidate by
hashing it again and comparing, and cannot recover the original. bcrypt adds two properties a
plain SHA-256 lacks. It generates a random salt per password and embeds it in the produced
string, so two identical passwords give two different hashes and precomputed tables are
useless. And it is deliberately slow, with an exponential cost factor.

The second rule is about exposure: the hash column must never appear in a response or a log,
and the reliable way to ensure it is to build the public view explicitly.

### In this project

`bcryptjs` is installed and `BCRYPT_ROUNDS=10` is added to `.env.example` and validated in
`src/config/env.js`, which rejects anything outside 4 to 15. Below 4 bcrypt refuses to work,
above 15 each hash takes seconds and becomes a way to saturate the server.

`src/repositories/utilisateurs.repository.js` prepares two deliberately different selects:
`selectParEmail` returns `mot_de_passe_hash`, `selectParId` does not.

`src/services/auth.service.js` defines a local `vuePublique(utilisateur)` returning
`{ id, email, role }`, and `inscrire` uses it:

```js
if (existant) {
  throw new HttpError(409, 'Email deja utilise');
}

const motDePasseHash = await bcrypt.hash(motDePasse, config.bcryptRounds);
const utilisateur = await utilisateursRepository.creer({ email, motDePasseHash });

return vuePublique(utilisateur);
```

409 and not 400: the request is well formed, the server state rejects it.

`src/schemas/utilisateur.schema.js` validates the email with a simple regular expression and
requires a password of 8 to 72 characters, the upper bound coming from bcrypt, which ignores
bytes beyond 72. `src/controllers/auth.controller.js` extracts only `email` and `motDePasse`
from `req.body`, so a client sending `role: 'admin'` cannot promote itself, and
`src/routes/auth.routes.js` exposes `POST /api/auth/inscription` mounted on `/api/auth`.

### Common mistake

Returning the raw repository row with `res.json(utilisateur)`. It works, the tests pass, and
the API publishes every user hash. The explicit public view guards against that.

Choosing a cost factor for its speed is the other mistake: `BCRYPT_ROUNDS=4` is fine in tests
and unacceptable in production, which is why the value is configurable per environment.

### Exercise

Write a `changerMotDePasse(id, ancien, nouveau)` service function that checks the current
password before replacing it.

Solution.

```js
export async function changerMotDePasse(id, ancien, nouveau) {
  const utilisateur = await utilisateursRepository.trouverParEmail(
    (await utilisateursRepository.trouverParId(id)).email
  );

  if (!(await bcrypt.compare(ancien, utilisateur.mot_de_passe_hash))) {
    throw new HttpError(401, 'Identifiants invalides');
  }

  const hash = await bcrypt.hash(nouveau, config.bcryptRounds);
  await utilisateursRepository.mettreAJourHash(id, hash);
}
```

The double lookup is the cost of splitting the selects, and it is the signal that a dedicated
`trouverHashParId` belongs in the repository. Checking the current password matters even for
an authenticated user, since a stolen token should not be enough to lock the owner out.


## 17 JWT authentication, protected routes and SQLite transactions

### The problem

Signing up is useless if nothing distinguishes a logged in user from an anonymous one. HTTP
is stateless, so the client must prove its identity on every request, and server side
sessions need shared storage as soon as there is more than one process. Being authenticated
is also not the same as being allowed. Borrowing adds a second problem: it touches two
tables, and half of that work landing in the database is worse than none of it.

### The idea

A JSON Web Token is a signed payload the server hands to the client at login. The client
sends it back in the `Authorization: Bearer <token>` header, and the server verifies the
signature with its secret. Nothing is stored server side, which is the whole point. A token
is signed, not encrypted: its payload is base64 and anyone can decode it, so it may carry an
identifier and a role but never a secret. Verification also checks expiry. Authentication and
authorization are then two middlewares: the first answers 401, meaning the server does not
know who you are, the second answers 403, meaning it knows and refuses.

The second concept of this step is a database one: a transaction runs several writes as a
single all or nothing unit, committed together or rolled back together.

### In this project

`jsonwebtoken` is installed, `JWT_SECRET` and `JWT_EXPIRES_IN=1h` join `.env.example`, and
`src/config/env.js` refuses to start if the secret is shorter than 16 characters, with no
default value, because a fallback secret always reaches production unnoticed.

`connecter` in `src/services/auth.service.js` compares with `bcrypt.compare` and throws
`HttpError(401, 'Identifiants invalides')` for both an unknown email and a wrong password,
so the login form never reveals who is registered. `POST /api/auth/connexion` answers 200,
not 201: nothing was created.

```js
const token = jwt.sign(
  { sub: utilisateur.id, email: utilisateur.email, role: utilisateur.role },
  config.jwtSecret,
  { expiresIn: config.jwtExpiresIn }
);
```

`src/middlewares/auth.js` exports `authentifier`, which splits the header, calls `jwt.verify`,
stores the payload in `req.utilisateur` and separates an expired token from an invalid one.
`autoriser(...roles)` answers 403 on a role mismatch and always runs after `authentifier`.

In `src/routes/livres.routes.js` the `GET` routes stay public, `POST` and `PUT` require
`authentifier`, and `DELETE` also requires `autoriser('admin')`. No route hands out that role:
the repository defaults `role` to `membre` on sign up and the controller reads only the email
and the password from the body. Reaching the delete route means promoting an account in
`data/bibliotheque.db` by hand, then logging in again to get a token carrying the new role.

```sql
UPDATE utilisateurs SET role = 'admin' WHERE email = 'me@example.com';
```

The borrowing resource reuses the pattern. `src/repositories/emprunts.repository.js` wraps its
writes in `db.transaction`, so inserting a loan and setting `disponible = 0` either both happen
or neither does. Returning matches on `rendu_le IS NULL`, and `changes === 0` becomes a
`nonTrouve(...)`, while a book already out gets `new HttpError(409, ...)`: only 404 and 400 have
shortcuts, a conflict being specific here. `src/app.js` mounts the router behind `authentifier`.

### Common mistake

Taking the borrower identity from the request body. `src/schemas/emprunt.schema.js` contains
only `livre_id` for that reason: the user comes from `req.utilisateur.sub`, otherwise anyone
could borrow in someone else's name. Putting a secret in a readable payload is the other one.

### Exercise

Add a `GET /api/auth/moi` route returning the profile of the logged in user.

Solution. `trouverParId` already exists in `src/repositories/utilisateurs.repository.js` and
returns a row without `mot_de_passe_hash`.

```js
router.get('/moi', authentifier, asyncHandler(async (req, res) => {
  const utilisateur = await utilisateursRepository.trouverParId(Number(req.utilisateur.sub));
  res.status(200).json(utilisateur);
}));
```

`Number()` is required because `sub` may come back as a string and SQLite would not match
`'3'` against an integer column. Reading the row again rather than returning `req.utilisateur`
reflects a role changed after the token was issued, the promotion above being the first case.


## 18 Automated testing with Jest and Supertest

### The problem

Seventeen steps of features are checked by hand with `curl`. That works while the last change
is fresh in memory, and stops working the moment a refactor touches a layer used by five
routes. Manual checking also covers the happy path only, and the interesting bugs live in
the error paths.

### The idea

Two kinds of tests answer two questions. A unit test calls a function directly and inspects
what it returns, without a server or a database, so it is instant and never flaky. An
integration test sends a real HTTP request through the whole application, the only way to
check that routes, middlewares and error handling are wired together.

Supertest starts an ephemeral server on a free port from an exported application and closes
it afterwards, which is possible only because `app.js` never calls `listen`, the split made
at step 10. Tests also need their own database, otherwise a suite deletes real data.

### In this project

`jest` and `supertest` are dev dependencies, and `package.json` declares
`"test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"` plus a `test:watch`
variant, the flag being the only way Jest loads native ES modules. `jest.config.js` sets
`testEnvironment: 'node'`, an empty `transform` to disable Babel since transpiling to
CommonJS would break `import.meta.url`, `testMatch`, `setupFiles`, and `maxWorkers: 1`
because all suites share one SQLite file.

`tests/setup/base-test.js` runs before each test file and before its imports are resolved,
the last moment where environment variables can still be set: `NODE_ENV=test`,
`DB_FILE=data/test.db`, `LOG_LEVEL=error`, `BCRYPT_ROUNDS=4` and a throwaway `JWT_SECRET`
long enough to satisfy `src/config/env.js`, which otherwise throws on the very first import
and fails every suite before a single test runs. dotenv never overwrites an existing
variable, so these win over `.env`. The setup then opens the test database through
`createRequire`, applies `src/db/schema.sql` and empties the tables:

```js
db.exec('DELETE FROM emprunts; DELETE FROM livres; DELETE FROM utilisateurs;');
db.exec('DELETE FROM auteurs; DELETE FROM sqlite_sequence;');
```

Deleting rows rather than the file is deliberate: the previous suite may still hold the file
open, and Windows then refuses to remove it. The order follows the foreign keys, children
first. The schema itself moves out of the init script into `src/db/schema.sql`, read by both
`scripts/init-db.js` and the test setup, and `src/app.js` skips morgan in test mode.

`tests/unit/validation.test.js` covers valid and invalid bodies against `creationLivre`,
including `auteur_id: '1'` sent as a string, the common case with HTML forms.
`tests/unit/auth.service.test.js` checks that the returned object has no `mot_de_passe_hash`
property, that the stored value starts with `$2` and that `bcrypt.compare` accepts it.

`tests/integration/livres.test.js` uses a `beforeAll` to sign up, log in and create an
author, then asserts the full error envelope, a 401 without a token, a 400 with details and
a 201 followed by a read. `tests/integration/auth.test.js` covers sign up, the 409 duplicate,
a valid login returning a three segment token and an invalid login answering 401.

### Common mistake

Letting the tests run against `data/bibliotheque.db`, which happens as soon as the variables
are set after the first import of `src/config/env.js`. Running suites in parallel on a shared
file is the other one: they wipe the database under each other and the failures look random.

### Exercise

Write an integration test proving that returning a book twice answers 404.

Solution.

```js
test('un second retour renvoie 404', async () => {
  const entete = { Authorization: `Bearer ${token}` };
  const emprunt = await request(app)
    .post('/api/emprunts').set(entete).send({ livre_id: livreId });
  const url = `/api/emprunts/${emprunt.body.id}/retour`;

  await request(app).post(url).set(entete);
  const second = await request(app).post(url).set(entete);

  expect(second.status).toBe(404);
});
```

The test proves the `rendu_le IS NULL` guard in the repository, not just the service check.
That guard is the one thing preventing a returned book from being made available twice.
