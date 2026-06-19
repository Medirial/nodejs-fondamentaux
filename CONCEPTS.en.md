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
