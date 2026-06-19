# 04 Node.js fundamentals

Build a library REST API with Node.js 20 and Express 4, one step at a time, so that each
server side fundamental is introduced at the moment the project actually needs it.

## Prerequisites

Node.js 20 or later and npm. A terminal, a text editor and an HTTP client such as `curl`,
HTTPie or the REST client of your editor are enough. On the language side you should be
comfortable with modern JavaScript: arrow functions, destructuring, spread, `map` and
`filter`, promises and `async` / `await`. No prior Node or Express knowledge is assumed, and
no scaffolding tool is used, every file is written by hand.

The database is SQLite through `better-sqlite3`, so there is no server to install: the whole
database is the local file `data/bibliotheque.db`. Installing `better-sqlite3` downloads a
prebuilt binary for your platform, and falls back to a local compilation if none matches.

## Install and run

```
npm install
cp .env.example .env
npm start
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`. The `.env` file is
never committed, `.env.example` documents the variables it must contain. Environment
variables appear at step 13, before that branch there is nothing to copy.

From step 14 on, create the database before starting the server:

```
npm run db:init
```

`npm start` prints the listening URL, by default `http://localhost:3000`. From step 18,
`npm test` runs the Jest suites against a separate database file, `data/test.db`.

Dependencies change during the course: Express at step 5, morgan at step 7, dotenv at
step 13, better-sqlite3 at step 14, bcryptjs at step 16, jsonwebtoken at step 17, Jest and
Supertest at step 18. After switching branches, run `npm install` again if `package.json`
has changed.

## Following the course through the branches

Each step is a branch. The code on branch `step-NN-slug` is the state of the project once
that step is finished, including the comments that explain the choices made.

```
git checkout step-01-initialisation-du-projet
git checkout step-05-premiers-pas-avec-express
```

Branch names stay in French because they are the actual branch names in the repository.

The recommended rhythm is to read the matching section of [CONCEPTS.en.md](CONCEPTS.en.md),
switch to the branch, read the delivered code, then do the exercise at the end of the section
before moving on. Comparing two consecutive branches with
`git diff step-04-serveur-http-natif step-05-premiers-pas-avec-express` shows exactly what
the step added, and in that particular case how much code Express removes.

The full ordered list of branches is in [AVANCEMENT.en.md](AVANCEMENT.en.md).

## Related documents

[AVANCEMENT.en.md](AVANCEMENT.en.md) tracks progress as a checklist.
[CONCEPTS.en.md](CONCEPTS.en.md) explains the concept behind each step, the trap that comes
with it, and a solved exercise.
[README.md](README.md) is the French version of this document.
