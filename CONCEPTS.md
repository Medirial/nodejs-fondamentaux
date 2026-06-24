# Concepts

Ce document reunit les notions travaillees dans le projet. Chaque section correspond a une etape du parcours et porte le meme numero que la branche `step-NN-...` qui la met en oeuvre. Une section apparait ici au moment ou son etape est realisee, ce qui explique que le fichier soit plus court sur les premieres branches que sur `master`.

Chaque section suit le meme plan: le probleme concret rencontre, le principe qui y repond, son application dans les fichiers reellement livres a l'etape, le piege le plus frequent, puis un exercice suivi de sa solution.

## 01 Initialisation du projet Node

### Le probleme
Un projet Node ne commence pas par du code metier. Sans manifeste, npm ignore le nom du projet, la commande qui le lance et les dependances a installer.

Sans declaration explicite du systeme de modules, Node lit chaque fichier `.js` en CommonJS et rejette la syntaxe `import` avec un message peu parlant. Le probleme n'apparait donc pas a l'ecriture mais a la premiere execution.

Sans fichier d'exclusion ecrit des le premier jour, le depot finit par contenir `node_modules`, un fichier `.env` avec des secrets et une base locale, tous inutiles pour les autres et penibles a retirer ensuite.

### Le principe
`package.json` est le manifeste du projet. Il porte l'identite (`name`, `version`, `description`), le point d'entree (`main`), le systeme de modules (`type`) et surtout le bloc `scripts`, qui donne un nom stable a chaque commande.

Ecrire `npm start` plutot que `node src/index.js` protege les habitudes de l'equipe le jour ou le chemin du point d'entree change. C'est exactement ce qui arrivera a l'etape 10, quand le demarrage passera dans `src/server.js`.

Le champ `"type": "module"` fait lire tous les fichiers `.js` du projet comme des modules ES. C'est un choix a poser au depart, car il change le sens de chaque fichier du projet.

`.gitignore` liste ce qui ne doit jamais partir dans un commit: ce qui se regenere (`node_modules/`, `coverage/`), ce qui est propre a une machine (`.env`) et ce qui est une donnee locale (`data/*.db`). Un dossier vide n'etant pas versionnable, on y depose un fichier `.gitkeep` quand sa presence est necessaire.

### Dans le projet
`package.json` declare `bibliotheque-api` en version `1.0.0`, avec `"type": "module"`, `"main": "src/index.js"` et un seul script.

```json
"scripts": {
  "start": "node src/index.js"
}
```

Aucune dependance n'est installee a cette etape, ce qui rend visible tout ce que Node sait faire seul.

`src/index.js` tient en quelques lignes et affiche le nom du projet, `process.version` et `process.platform`.

```js
console.log(`Version de Node : ${process.version}`);
console.log(`Plateforme : ${process.platform}`);
```

L'objet `process` est global, il n'y a rien a importer pour l'utiliser, et c'est lui qui donnera plus tard acces aux variables d'environnement et aux arguments de ligne de commande.

`.gitignore` ignore `node_modules/`, `.env`, `data/*.db`, `data/*.db-journal`, `logs/` et `coverage/`. Le dossier `data/` existe dans le depot grace a `data/.gitkeep`, en prevision du fichier JSON de l'etape 12 puis de la base SQLite de l'etape 14.

Le critere de reussite est volontairement minimal: `node src/index.js` et `npm start` affichent le message sans erreur.

### Piege courant
Ajouter `"type": "module"` apres avoir deja ecrit du code en CommonJS casse tout d'un coup: `require`, `module.exports`, `__dirname` et `__filename` disparaissent ensemble. Le choix se fait a la creation du projet, pas au milieu.

Second piege, plus insidieux: creer le `.gitignore` apres le premier commit. Git continue de suivre les fichiers deja indexes, et il faut alors un `git rm --cached` pour les oublier vraiment.

### Exercice
Ajouter au projet un script npm `infos` qui affiche la version de Node et le repertoire de travail courant, sans creer de nouveau fichier et sans modifier `src/index.js`.

Solution.

```json
"scripts": {
  "start": "node src/index.js",
  "infos": "node -e \"console.log(process.version, process.cwd())\""
}
```

`node -e` execute directement le code passe en argument, ce qui evite un fichier pour trois mots. `process.cwd()` renvoie le dossier depuis lequel la commande est lancee, et non le dossier du fichier execute. npm lancant toujours ses scripts a la racine du projet, les deux coincident ici, mais la distinction redeviendra importante a l'etape 03, quand il faudra construire des chemins fiables vers `data/`.


## 02 Modules ESM et comparaison avec CommonJS

### Le probleme
Tout le code d'une application ne peut pas tenir dans un seul fichier. Il faut donc decouper, et decider ce que chaque fichier rend visible aux autres.

Node a longtemps connu un seul systeme, CommonJS, avec `require` et `module.exports`. Les modules ES, standardises par le langage, utilisent `import` et `export`. Les deux coexistent aujourd'hui dans le meme moteur, avec des regles differentes, et confondre les deux produit des erreurs difficiles a lire pour un debutant.

Autre surprise du passage en ESM: `__dirname` et `__filename`, disponibles partout en CommonJS, n'existent plus.

### Le principe
Un module ES expose ce qu'il veut par `export`. Un export nomme peut etre multiple et s'importe entre accolades, sous son nom exact. Un export par defaut est unique dans le fichier et s'importe sans accolades, sous le nom que choisit l'appelant.

Le choix n'est pas cosmetique: un module qui expose plusieurs fonctions liees utilise des exports nommes, un module qui n'a qu'une seule raison d'exister utilise l'export par defaut.

En ESM, l'extension du fichier est obligatoire dans le chemin d'import. `import './lib/catalogue.js'` fonctionne, `import './lib/catalogue'` echoue. La resolution suit la specification des URL, pas les conventions historiques de Node.

Pour retrouver le chemin du fichier courant, ESM fournit `import.meta.url`, qui contient une URL de la forme `file:///...`. La fonction `fileURLToPath` de `node:url` la convertit en chemin systeme exploitable par `node:path`.

### Dans le projet
`src/lib/catalogue.js` exporte en nomme le tableau `livres` et les fonctions `listerLivres()` et `trouverLivreParId(id)`. Le tableau contient trois objets de forme `{ id, titre, auteur, annee, disponible }` et vit uniquement en memoire, ce qui est assume: c'est le probleme que resoudront les etapes 12 et 14.

`src/lib/format.js` n'expose qu'une fonction, `formaterLivre(livre)`, et le fait donc en export par defaut. Elle produit une ligne du type `#1 Le Petit Prince, Antoine de Saint-Exupery (1943) [disponible]`.

`src/index.js` importe les deux modules avec les deux syntaxes, ce qui met la difference sous les yeux.

```js
import { listerLivres } from './lib/catalogue.js';
import formaterLivre from './lib/format.js';
```

Il reconstruit ensuite le dossier courant, faute de `__dirname`.

```js
const cheminFichier = fileURLToPath(import.meta.url);
const dossierSrc = path.dirname(cheminFichier);
```

`src/legacy/exemple.cjs` refait le meme travail en CommonJS, avec `require` et `module.exports`. Il n'est pas utilise par l'application et sert uniquement de point de comparaison, executable par `node src/legacy/exemple.cjs`. Son extension `.cjs` force Node a le lire en CommonJS malgre le `"type": "module"` du `package.json`.

### Piege courant
Melanger les deux syntaxes dans un meme fichier ne fonctionne pas: un `require` dans un fichier ESM leve `require is not defined in ES module scope`, et un `import` dans un fichier CommonJS est une erreur de syntaxe.

Autre confusion frequente: croire qu'un export par defaut et un export nomme du meme nom sont interchangeables. `import { formaterLivre } from './format.js'` echoue si le module utilise `export default`, alors que le fichier importe est bien le bon.

### Exercice
Ajouter a `src/lib/catalogue.js` une fonction `compterDisponibles()` qui renvoie le nombre de livres disponibles, l'exporter et l'utiliser dans `src/index.js` sans toucher a la ligne d'import existante.

Solution.

```js
export function compterDisponibles() {
  return livres.filter((livre) => livre.disponible).length;
}
```

Cote appelant, le nom s'ajoute entre les accolades deja presentes, ce qui est precisement l'avantage des exports nommes.

```js
import { compterDisponibles, listerLivres } from './lib/catalogue.js';
```


## 03 Lire et ecrire des fichiers avec fs/promises

### Le probleme
Les donnees du catalogue disparaissent a chaque arret du programme, puisqu'elles vivent dans un tableau en memoire. La premiere forme de persistance accessible est le fichier.

Lire un fichier pose trois questions que le debutant decouvre souvent dans le desordre. Comment attendre une operation qui prend du temps sans bloquer le processus. Comment construire un chemin qui reste valide quel que soit le dossier depuis lequel on lance la commande. Et surtout, que faire au tout premier lancement, quand le fichier n'existe pas encore.

### Le principe
`node:fs/promises` expose les operations de fichiers sous forme de promesses, utilisables avec `async` et `await`. Node reste libre de traiter d'autres evenements pendant l'attente, contrairement aux versions synchrones en `...Sync`.

Un chemin doit etre construit a partir de l'emplacement du fichier source, via `import.meta.url`, et non a partir de `process.cwd()`, qui depend du dossier d'ou la commande est lancee.

Le format JSON n'est pas natif au disque: `JSON.parse` transforme le texte lu en valeurs JavaScript, `JSON.stringify` fait l'inverse. Le troisieme argument de `stringify` controle l'indentation, ce qui rend le fichier lisible et comparable dans un diff.

Enfin, toutes les erreurs de fichier ne se valent pas. Node donne un code court dans `erreur.code`. `ENOENT` signifie que le fichier n'existe pas, cas parfaitement normal au premier demarrage. Toute autre erreur doit remonter telle quelle.

### Dans le projet
`src/lib/fichiers.js` regroupe ces trois preoccupations. `cheminProjet(...segments)` calcule une fois la racine du projet a partir de `import.meta.url` puis assemble les segments avec `path.resolve`. Elle reste synchrone, car calculer un chemin ne touche pas au disque.

`lireJson(chemin, valeurParDefaut = [])` lit le fichier en utf-8, le parse, et distingue les deux familles d'erreurs.

```js
if (erreur.code === 'ENOENT') {
  return valeurParDefaut;
}
throw erreur;
```

`ecrireJson(chemin, donnees)` cree le dossier parent avec `mkdir(..., { recursive: true })` avant d'ecrire, puis serialise avec une indentation de deux espaces.

`scripts/exporter-catalogue.js` importe le tableau de `src/lib/catalogue.js` et l'ecrit dans `data/livres.json`. Le script vit hors de `src/` parce qu'il n'est pas charge par l'application: il s'appelle a la main avec `npm run export:catalogue`, entree ajoutee au bloc `scripts` du `package.json`.

`src/index.js` relit ensuite le fichier et affiche le nombre de livres, avec un message explicite si le fichier n'existe pas encore. Il utilise `await` au premier niveau du module, ce qu'ESM autorise et que CommonJS interdisait.

A ce stade le tableau en memoire reste la source de reference: le fichier n'est qu'une copie exportee.

### Piege courant
Ecrire `readFile(chemin)` sans preciser l'encodage renvoie un `Buffer`, pas une chaine. `JSON.parse` s'en accommode par conversion implicite, mais toute manipulation de texte ensuite devient surprenante. Passer `'utf-8'` leve l'ambiguite.

Piege inverse: attraper toutes les erreurs pour renvoyer un tableau vide. Un fichier JSON casse ou un probleme de droits deviendrait alors invisible, et l'application repartirait silencieusement de zero en ecrasant les donnees existantes au prochain enregistrement.

### Exercice
Ecrire une fonction `ajouterDansFichier(chemin, livre)` qui ajoute un livre au fichier JSON sans ecraser ce qui s'y trouve deja, meme si le fichier n'existe pas encore.

Solution.

```js
export async function ajouterDansFichier(chemin, livre) {
  const livres = await lireJson(chemin, []);
  livres.push(livre);
  await ecrireJson(chemin, livres);
  return livre;
}
```

Le cycle lire, modifier, reecrire est la seule facon d'ajouter une ligne a un fichier JSON, faute de pouvoir ecrire au milieu d'un document structure. C'est aussi la limite principale de cette approche, celle qui justifiera le passage a SQLite a l'etape 14.


## 04 Serveur HTTP avec le module natif http

### Le probleme
Le catalogue n'est consultable que par la personne qui lance le programme dans son terminal. Pour qu'il soit interrogeable a distance, il faut ecouter sur un port et repondre en HTTP.

Avant de prendre un cadre applicatif, il est utile de voir ce que Node fait seul. Sinon Express reste une boite magique dont on ne sait pas quelle partie du travail elle remplace.

### Le principe
`node:http` fournit `createServer(gestionnaire)`. Le gestionnaire recoit deux objets: `req`, qui decrit la requete entrante (`method`, `url`, `headers`), et `res`, sur lequel on ecrit la reponse.

Une reponse HTTP se compose d'un code de statut, d'en-tetes et d'un corps. Rien n'est automatique: on ecrit le statut et les en-tetes avec `res.writeHead`, puis le corps avec `res.end`. Le module ne connait que du texte, donc la serialisation JSON est a notre charge, tout comme l'en-tete `Content-Type` qui l'annonce.

Les codes de statut portent du sens et ne sont pas decoratifs. 200 pour un succes, 404 pour une ressource inconnue, 405 pour une methode non autorisee sur un chemin qui existe.

Le routage, enfin, consiste a choisir quoi faire selon la methode et le chemin. Sans bibliotheque, cela se traduit par une suite de `if` et par du decoupage de chaine.

### Dans le projet
`src/index.js` demarre le serveur sur le port 3000, defini par une constante `PORT` en haut du fichier, et affiche l'URL d'ecoute au demarrage.

Une fonction locale `repondreJson(res, statut, donnees)` factorise ce que le module natif impose a chaque reponse.

```js
res.writeHead(statut, { 'Content-Type': 'application/json' });
res.end(JSON.stringify(donnees));
```

Le chemin est extrait avec `new URL(req.url, 'http://localhost')`. La base est arbitraire: `req.url` ne contient jamais le domaine, mais le constructeur `URL` en exige un, et on gagne en echange un parseur correct pour la chaine de requete.

Le routage manuel suit ensuite quatre branches: `GET /` renvoie du texte brut, `GET /api/livres` renvoie la liste serialisee, `GET /api/livres/:id` extrait l'identifiant par decoupage et repond 200 ou 404, et tout le reste tombe en 404. Une methode autre que GET est refusee en 405 avant tout le reste.

```js
const id = Number(chemin.split('/')[3]);
```

Cette ligne resume la fragilite de l'approche: l'index 3 depend de la forme exacte de l'URL, et rien ne le documente.

Les donnees viennent toujours de `src/lib/catalogue.js`. `src/lib/fichiers.js`, `scripts/exporter-catalogue.js` et `src/legacy/exemple.cjs` restent en place sans modification.

### Piege courant
Oublier `return` apres avoir repondu. Le code continue, atteint une seconde reponse et Node leve `ERR_HTTP_HEADERS_SENT`. Chaque branche du routage doit se terminer explicitement.

Autre erreur classique: comparer `chemin` a `'/api/livres/'` avec une barre finale, ou l'inverse. HTTP considere `/api/livres` et `/api/livres/` comme deux chemins distincts, et un routage ecrit a la main ne pardonne pas cette nuance.

### Exercice
Ajouter une route `GET /api/livres/disponibles` qui renvoie uniquement les livres disponibles, sans casser `GET /api/livres/:id`.

Solution.

```js
if (chemin === '/api/livres/disponibles') {
  repondreJson(res, 200, listerLivres().filter((livre) => livre.disponible));
  return;
}
```

Le point important est la position de ce bloc: il doit etre teste avant `chemin.startsWith('/api/livres/')`, sinon `disponibles` serait traite comme un identifiant, `Number('disponibles')` donnerait `NaN` et la reponse serait un 404. La priorite des routes fixes sur les routes parametrees est une regle qui reviendra a chaque etape de routage.


## 05 Premier serveur Express

### Le probleme
Le serveur natif fonctionne, mais chaque reponse coute trois lignes de ceremonie, chaque route ajoute un `if`, et l'extraction d'un identifiant repose sur un index de tableau ecrit en dur. Le code de plomberie occupe plus de place que la logique.

Ce cout ne se voit pas sur quatre routes. Il devient ingerable des qu'il y a des ressources imbriquees, des methodes multiples et des parametres de requete.

### Le principe
Express est une couche mince posee sur `node:http`. Elle ne remplace pas le module natif, elle l'organise.

Une application se cree avec `express()`. Chaque route se declare avec une methode qui porte le nom du verbe HTTP, `app.get`, `app.post`, et recoit un chemin puis un gestionnaire `(req, res)`.

Express enrichit les objets de Node. `res.json(valeur)` serialise, pose l'en-tete `Content-Type: application/json` et termine la reponse. `res.status(code)` fixe le statut et se chaine. `req.params` contient les segments d'URL nommes dans le motif de la route.

Le serveur demarre avec `app.listen(port, callback)`, qui appelle `http.createServer` en interne.

### Dans le projet
`src/index.js` est reecrit avec Express, installe par `npm install express@4`, et le fichier gagne une entree `dependencies` dans `package.json`.

Les trois routes de l'etape precedente tiennent desormais en quelques lignes.

```js
app.get('/api/livres/:id', (req, res) => {
  const id = Number(req.params.id);
  const livre = trouverLivreParId(id);

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json(livre);
});
```

Le motif `:id` remplace le decoupage manuel de chaine. La conversion par `Number` reste indispensable, car un parametre d'URL arrive toujours sous forme de chaine.

La route racine renvoie `{ message: 'API Bibliotheque', version: '1.0.0' }` et non plus du texte brut, ce qui rend l'API homogene.

Tout le routage manuel, les `writeHead` et les `JSON.stringify` disparaissent. Les donnees restent celles du tableau en memoire de `src/lib/catalogue.js`, et les memes commandes `curl` qu'a l'etape 04 donnent les memes reponses.

### Piege courant
Croire que `res.json()` accepte un objet quelconque. Une valeur circulaire, une instance de `Map` ou un `BigInt` echouent a la serialisation, avec une erreur qui semble venir d'Express alors qu'elle vient de `JSON.stringify`.

Autre piege, plus courant encore: oublier que `req.params.id` est une chaine. `livre.id === req.params.id` compare un nombre a une chaine et vaut toujours faux, sans aucun message d'erreur. Le bug se manifeste par un 404 sur un livre qui existe.

### Exercice
Ajouter une route `GET /api/livres/:id/resume` qui renvoie `{ id, resume }` ou `resume` est la chaine produite par `formaterLivre`, et un 404 si le livre n'existe pas.

Solution.

```js
app.get('/api/livres/:id/resume', (req, res) => {
  const livre = trouverLivreParId(Number(req.params.id));

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json({ id: livre.id, resume: formaterLivre(livre) });
});
```

Aucun conflit avec `GET /api/livres/:id`: Express compare d'abord le nombre de segments du chemin. La duplication du bloc 404, en revanche, saute aux yeux et annonce le besoin des etapes 09 et 10.


## 06 Organiser le routage avec express.Router

### Le probleme
Toutes les routes sont declarees dans `src/index.js`. Avec une seule ressource cela reste lisible, mais l'API en aura quatre a la fin du parcours: livres, auteurs, authentification, emprunts.

Un fichier unique de plusieurs centaines de lignes pose deux problemes concrets. Le prefixe `/api/livres` est repete sur chaque ligne, donc modifiable a un seul endroit sur le papier mais a dix endroits dans les faits. Et deux personnes qui ajoutent chacune une route touchent le meme fichier, donc entrent en conflit a chaque fusion.

### Le principe
`express.Router()` cree un routeur, c'est a dire une mini application qui accepte les memes methodes que `app` mais ne s'attache a aucun serveur. On y declare des chemins relatifs, puis on branche le routeur sous un prefixe avec `app.use(prefixe, routeur)`.

Le prefixe n'est donc plus ecrit dans les routes: il est decide au moment du montage. Faire passer l'API de `/api/livres` a `/api/v2/livres` devient un changement d'une ligne.

Un routeur s'exporte comme n'importe quelle valeur, le plus souvent en export par defaut puisque le module n'a qu'une raison d'exister.

`req.query` donne acces aux parametres de la chaine de requete, ceux qui suivent le point d'interrogation. Ils servent a filtrer, trier ou paginer, c'est a dire a modifier la vue d'une collection sans changer la ressource visee.

### Dans le projet
`src/routes/livres.routes.js` cree le routeur, y declare `GET /` et `GET /:id` en chemins relatifs, et l'exporte par defaut. Le fichier ne mentionne nulle part le prefixe `/api/livres`.

`src/index.js` conserve la route de bienvenue et monte le routeur.

```js
app.use('/api/livres', livresRouter);
```

Le routeur gagne au passage le filtre par disponibilite sur la liste.

```js
if (filtre === 'true' || filtre === 'false') {
  const attendu = filtre === 'true';
  res.json(livres.filter((livre) => livre.disponible === attendu));
  return;
}
```

La comparaison porte sur les chaines de caracteres, jamais sur des booleens: la chaine de requete ne transporte que du texte. Un parametre absent ou d'une autre valeur renvoie la liste complete, ce qui evite d'inventer une erreur pour une requete anodine.

Le comportement des URL existantes ne change pas, filtre compris.

### Piege courant
Ecrire les chemins absolus dans le routeur puis le monter sous un prefixe. Un `router.get('/api/livres/:id', ...)` monte sous `/api/livres` repond en realite sur `/api/livres/api/livres/:id`, et le 404 obtenu semble incomprehensible tant qu'on n'a pas vu que les deux chemins se concatenent.

Second piege: tester la seule presence du parametre au lieu de comparer sa valeur. La chaine `'false'` est vraie en JavaScript, donc un filtre ecrit trop vite renverrait les livres disponibles quand le client demande les livres empruntes.

### Exercice
Ajouter au routeur un parametre de requete `annee` qui filtre les livres par annee de parution, combinable avec `disponible`.

Solution.

```js
router.get('/', (req, res) => {
  let resultat = listerLivres();
  const { disponible, annee } = req.query;

  if (disponible === 'true' || disponible === 'false') {
    resultat = resultat.filter((livre) => livre.disponible === (disponible === 'true'));
  }

  if (annee !== undefined) {
    resultat = resultat.filter((livre) => livre.annee === Number(annee));
  }

  res.json(resultat);
});
```

Les filtres s'appliquent l'un apres l'autre sur un resultat intermediaire, ce qui les rend independants. La conversion par `Number` reste obligatoire pour la meme raison qu'a l'etape 05. Une annee non numerique donnera une liste vide plutot qu'une erreur, faute de validation: ce manque sera comble a l'etape 11.


## 07 Middlewares et journalisation des requetes

### Le probleme
Un serveur qui ne dit rien est un serveur qu'on ne peut pas diagnostiquer. Quand une requete echoue, il faut savoir quelle route a ete appelee, avec quelle methode, quel statut a ete renvoye et combien de temps la reponse a pris.

Ecrire ces lignes de journal dans chaque gestionnaire est hors de question: le code de diagnostic serait duplique partout et oublie sur la moitie des routes.

### Le principe
Un middleware est une fonction `(req, res, next)` inseree dans la chaine de traitement d'une requete. Elle peut lire et modifier `req` et `res`, puis passer la main avec `next()`, ou repondre elle meme et interrompre la chaine.

L'ordre de declaration est l'ordre d'execution. Un middleware enregistre avant les routes voit passer toutes les requetes; enregistre apres, il ne voit que ce qu'aucune route n'a traite.

Un middleware qui n'appelle ni `next()` ni une methode de reponse laisse la requete suspendue jusqu'au delai d'attente du client. C'est l'erreur la plus courante et la plus silencieuse.

La duree d'une requete ne peut pas se mesurer dans le corps du middleware, puisque la reponse n'est pas encore partie. Il faut s'abonner a l'evenement `finish` de `res`, emis quand le dernier octet a ete remis au systeme.

### Dans le projet
`morgan`, installe par `npm install morgan`, est un middleware tiers de journalisation. Son format `dev` produit une ligne courte et coloree, adaptee au terminal.

`src/lib/logger.js` est un logger maison de quelques lignes. Il montre qu'un logger n'est rien d'autre qu'une fonction qui met en forme puis ecrit quelque part: horodatage ISO, niveau en majuscules, message, details optionnels. Il expose `info`, `warn` et `error`.

`src/middlewares/journal.js` mesure la duree de chaque requete.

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

`process.hrtime.bigint()` donne des nanosecondes monotones. Contrairement a `Date.now()`, la valeur ne saute pas si l'horloge systeme est resynchronisee pendant la requete.

`src/index.js` enregistre les deux middlewares avant les routes, avec un commentaire qui rappelle la regle d'ordre.

```js
app.use(morgan('dev'));
app.use(journal);
```

Chaque requete produit donc deux lignes de journal, celle de morgan et celle du middleware maison avec la duree mesuree.

### Piege courant
Placer un middleware global apres le montage des routeurs. Il ne journalise plus rien pour les routes concernees, et le silence ressemble a un defaut du middleware alors que c'est une question de position.

Autre piege: appeler `next()` puis continuer a ecrire dans `res`. La suite de la chaine a deja pu repondre, et Node leve alors `ERR_HTTP_HEADERS_SENT`. Un `return next()` explicite evite la moitie de ces situations.

### Exercice
Ecrire un middleware `dureeMax(seuilMs)` qui journalise en niveau `warn`, et non `info`, les requetes plus lentes que le seuil donne.

Solution.

```js
export function dureeMax(seuilMs) {
  return (req, res, next) => {
    const debut = process.hrtime.bigint();

    res.on('finish', () => {
      const dureeMs = Number(process.hrtime.bigint() - debut) / 1_000_000;

      if (dureeMs > seuilMs) {
        logger.warn(`Requete lente: ${req.originalUrl}`, `${dureeMs.toFixed(1)} ms`);
      }
    });

    next();
  };
}
```

La fonction externe ne fait rien d'autre que capturer le seuil et renvoyer le vrai middleware. Ce motif de middleware parametre revient a l'etape 11 avec `validerCorps(schema)` et a l'etape 17 avec `autoriser(...roles)`.


## 08 Lire le corps des requetes et ecrire des donnees

### Le probleme
L'API sait repondre, pas recevoir. Tant qu'elle ne traite que des `GET`, elle n'est qu'une vitrine: aucun client ne peut ajouter un livre, corriger une annee ou retirer une fiche.

Le corps d'une requete arrive sous forme de flux d'octets. Node ne le lit pas tout seul, et `req.body` vaut `undefined` tant que personne n'a fait ce travail.

### Le principe
`express.json()` est un middleware qui lit le flux, verifie le `Content-Type`, parse le JSON et depose le resultat dans `req.body`. Il ne se declenche que si le client annonce `application/json`.

Les verbes HTTP portent une intention. `POST` cree une ressource sous une collection, `PUT` remplace une ressource identifiee, `DELETE` la retire. Le verbe fait partie du contrat, au meme titre que le chemin.

Les codes de reponse suivent la meme logique. 201 signale une creation et s'accompagne de la ressource creee, telle que le serveur l'a enregistree. 204 signale un succes sans contenu, et la specification HTTP interdit alors tout corps de reponse.

Un identifiant ne doit jamais venir du client. Le serveur seul decide de la numerotation, sinon deux ressources peuvent porter le meme identifiant.

### Dans le projet
`src/index.js` active la lecture du corps avant le montage des routeurs.

```js
app.use(express.json());
```

`src/lib/catalogue.js` gagne un compteur et trois fonctions de mutation. `ajouterLivre` incremente le compteur, construit l'objet et le pousse dans le tableau. `modifierLivre` fusionne les champs recus avec `Object.assign`, ce qui mute l'objet deja present dans le tableau. `supprimerLivre` retire l'element et renvoie un booleen.

Le compteur merite un mot.

```js
let dernierId = livres.length;
```

Prendre `livres.length + 1` comme identifiant paraitrait plus simple, mais apres une suppression deux livres finiraient par porter le meme numero. Un compteur qui ne recule jamais evite ce piege.

`src/routes/livres.routes.js` accueille les trois nouvelles routes: `POST /` repond 201 avec le livre cree, `PUT /:id` repond 200 ou 404, `DELETE /:id` repond 204 sans corps ou 404.

```js
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!supprimerLivre(id)) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.status(204).end();
});
```

Aucune validation du corps n'est faite a cette etape. C'est volontaire: il faut avoir vu ce qu'un corps non controle permet d'ecrire avant d'apprecier l'etape 11.

### Piege courant
Envoyer un `POST` sans en-tete `Content-Type: application/json`. Le middleware ne traite pas la requete, `req.body` reste vide, et le serveur cree un livre entierement `undefined` sans le moindre message d'erreur.

Second piege: repondre `res.status(204).json(livre)`. Express n'envoie pas le corps sur un 204, et certains clients signalent une reponse malformee. Un 204 se termine par `res.end()`.

### Exercice
Ajouter une route `PATCH /:id/disponibilite` qui inverse la disponibilite d'un livre et renvoie le livre mis a jour, ou un 404.

Solution.

```js
router.patch('/:id/disponibilite', (req, res) => {
  const livre = trouverLivreParId(Number(req.params.id));

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json(modifierLivre(livre.id, { disponible: !livre.disponible }));
});
```

`PATCH` convient mieux que `PUT` ici, puisqu'on modifie un seul champ au lieu de remplacer la ressource. Cette route n'a pas besoin de corps du tout: l'action est entierement decrite par le chemin, ce qui la rend impossible a mal remplir. Le troisieme bloc 404 identique aux deux autres, en revanche, confirme qu'il est temps de centraliser la gestion des erreurs.


## 09 Gestion centralisee des erreurs

### Le probleme
Le meme bloc de reponse 404 est recopie dans cinq routes. Le format de l'erreur depend donc de la discipline de celui qui ecrit la route, et un client qui veut traiter les erreurs doit connaitre autant de formes qu'il y a de gestionnaires.

Pire, Express 4 ne sait pas attraper le rejet d'une fonction `async`. Un `throw` dans un gestionnaire asynchrone ne produit pas une reponse 500 mais une requete suspendue, sans message dans les journaux.

Enfin, une erreur interne ne doit pas partir telle quelle au client: son message peut contenir un chemin de fichier, une requete SQL ou un nom de table.

### Le principe
Une classe d'erreur applicative transporte le statut HTTP a cote du message. Le code qui detecte le probleme decrit ce qui ne va pas; le code qui repond decide de la forme.

Express reconnait un middleware d'erreur au nombre de ses parametres: quatre, `(err, req, res, next)`, meme si le dernier n'est pas utilise. Enregistre en dernier, il recoit tout ce qui a ete passe a `next(err)` ou leve dans un gestionnaire synchrone.

Un middleware place apres tous les routeurs mais avant le gestionnaire d'erreur attrape les requetes qu'aucune route n'a reconnues, et les transforme en erreur 404 du meme format que les autres.

Pour les gestionnaires asynchrones, une petite enveloppe suffit a rebrancher la promesse sur `next`.

### Dans le projet
`src/lib/erreurs.js` definit la classe et deux fabriques.

```js
export class HttpError extends Error {
  constructor(statut, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.statut = statut;
    this.details = details;
  }
}
```

`nonTrouve(message)` et `requeteInvalide(message, details)` evitent d'ecrire les codes en dur un peu partout. Ils sont definis ici mais pas encore appeles: les routes de cette etape construisent toujours leurs erreurs avec `new HttpError(404, ...)`, et ce sont les services qui commenceront a utiliser les raccourcis a l'etape 10.

`src/lib/async-handler.js` tient en une ligne utile.

```js
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
```

`src/middlewares/erreurs.js` expose `routeInconnue`, qui appelle `next(new HttpError(404, 'Route introuvable'))`, et `gestionErreurs`, qui journalise avec `logger.error`, deduit le statut, puis repond.

```js
const message = statut === 500 ? 'Erreur interne du serveur' : err.message;
res.status(statut).json({ erreur: { statut, message, details } });
```

Le message reel d'une 500 reste dans les journaux du serveur, le client recoit un texte neutre.

`src/routes/livres.routes.js` remplace ses reponses 404 ecrites a la main par `throw new HttpError(404, 'Livre introuvable')` et enveloppe chaque gestionnaire dans `asyncHandler`. Les gestionnaires sont encore synchrones, mais l'enveloppe est deja en place pour l'etape 12.

`src/index.js` enregistre `routeInconnue` puis `gestionErreurs` apres tous les routeurs. `GET /api/livres/999` et `GET /route-inexistante` renvoient desormais la meme enveloppe d'erreur.

### Piege courant
Declarer le middleware d'erreur avec trois parametres. Express le prend alors pour un middleware ordinaire, ne lui transmet jamais les erreurs, et le comportement par defaut reprend la main: une page HTML avec la trace complete.

Autre piege: enregistrer `routeInconnue` avant les routeurs. Toutes les requetes tomberaient en 404 avant meme d'atteindre les routes, y compris les plus valides.

### Exercice
Faire en sorte que le middleware d'erreur ajoute un en-tete `X-Request-Error` contenant le nom de la classe d'erreur, sans changer le corps de la reponse.

Solution.

```js
export function gestionErreurs(err, req, res, next) {
  const statut = err.statut || 500;

  res.set('X-Request-Error', err.name || 'Error');
  res.status(statut).json({
    erreur: { statut, message: statut === 500 ? 'Erreur interne du serveur' : err.message, details: err.details || null }
  });
}
```

L'en-tete doit etre pose avant `res.status().json()`, qui envoie les en-tetes en meme temps que le corps. Toute tentative de modification apres coup est ignoree ou leve une erreur.


## 10 Architecture en couches et separation app / server

### Le probleme
Les fichiers de routes contiennent tout: la lecture de la requete, la regle metier, l'acces aux donnees et la mise en forme de la reponse. Tant que la logique tient en trois lignes, cela passe. Des qu'une regle se complique, le fichier devient illisible et la regle devient impossible a reutiliser ailleurs que dans une requete HTTP.

Second probleme, moins visible: `src/index.js` construit l'application et ouvre le port dans le meme fichier. Impossible d'importer l'application pour la tester sans qu'elle reserve immediatement le port 3000, et donc impossible de lancer deux suites de tests en parallele.

### Le principe
La separation en couches attribue une responsabilite unique a chaque fichier. Le routeur associe un chemin et un verbe a une fonction. Le controleur traduit entre le monde HTTP et le monde metier: il lit `req`, appelle le service, transforme le resultat en reponse. Le service porte les regles metier et ne connait ni `req` ni `res`. Le repository, introduit a l'etape 12, sera seul a parler au stockage.

Le benefice se mesure au moment du changement: passer du tableau en memoire a SQLite ne doit toucher qu'une couche.

La separation `app` / `server` applique la meme idee au demarrage. `src/app.js` construit l'application et l'exporte, sans jamais appeler `listen`. `src/server.js` importe l'application et ouvre le port. Une application qui ne reserve pas de port peut etre importee par un test, montee deux fois dans un processus ou branchee derriere un autre serveur.

### Dans le projet
`src/app.js` reprend l'assemblage complet dans l'ordre etabli: `morgan`, `journal`, `express.json()`, la route de bienvenue, le montage de `/api/livres`, puis `routeInconnue` et `gestionErreurs`. Le fichier se termine par `export default app` et ne contient aucun `app.listen`.

`src/server.js` tient en quatre lignes et devient le seul point du projet qui touche au reseau. `src/index.js` est supprime et le script npm `start` pointe vers `node src/server.js`.

`src/services/livres.service.js` est desormais le seul module a importer `src/lib/catalogue.js`. Il expose `lister`, `obtenirParId`, `creer`, `modifier` et `supprimer`, et c'est lui qui leve les erreurs metier.

```js
import { nonTrouve } from '../lib/erreurs.js';

export function obtenirParId(id) {
  const livre = trouverLivreParId(id);

  if (!livre) {
    throw nonTrouve('Livre introuvable');
  }

  return livre;
}
```

Le 404 est une decision metier, pas une decision de transport: le controleur n'a plus aucun test a ecrire.

Le service leve le raccourci `nonTrouve` introduit a l'etape 09 plutot que `new HttpError(404, ...)`: le code 404 n'est ecrit qu'a un seul endroit, celui qui detecte le probleme se contente de nommer le cas, et `modifier` comme `supprimer` reutilisent la meme fabrique.

`src/controllers/livres.controller.js` ne fait plus que traduire.

```js
export function obtenir(req, res) {
  const livre = livresService.obtenirParId(Number(req.params.id));
  res.status(200).json(livre);
}
```

`src/routes/livres.routes.js` se reduit a une table d'association, chaque entree enveloppee par `asyncHandler`. Le fichier se lit comme une table des matieres de l'API et ne changera presque plus.

### Piege courant
Laisser fuiter `req` ou `res` dans le service, par exemple en lui passant l'objet requete entier pour recuperer deux champs. Le service devient alors impossible a appeler depuis un script en ligne de commande ou un test unitaire, et la couche ne sert plus a rien.

Piege symetrique: mettre une regle metier dans le controleur parce qu'elle tient en un `if`. Elle y restera, puis une deuxieme la rejoindra, et la separation se sera dissoute sans que personne ne l'ait decidee.

### Exercice
Ajouter une regle metier interdisant la suppression d'un livre marque comme non disponible, avec un statut 409.

Solution.

```js
export function supprimer(id) {
  const livre = obtenirParId(id);

  if (!livre.disponible) {
    throw new HttpError(409, 'Un livre emprunte ne peut pas etre supprime');
  }

  supprimerLivre(id);
}
```

Tout se joue dans le service, et ni le controleur ni le routeur ne changent d'une ligne. La reutilisation de `obtenirParId` donne au passage le 404 sans le reecrire. C'est exactement le decoupage que l'etape 17 exploitera pour le cycle d'emprunt.


## 11 Validation des entrees

### Le probleme
Depuis l'etape 08, `req.body` part directement dans le catalogue sans aucun controle. Un client peut creer un livre sans titre, avec une annee valant la chaine `'mille'`, ou avec quinze champs inventes. Rien ne l'en empeche, et l'erreur ne se manifestera que plus tard, sur une lecture ou un affichage.

Repondre a ce probleme par des `if` dans chaque controleur reintroduit la duplication que l'etape 10 vient d'eliminer. Et repondre au client une seule erreur a la fois l'oblige a corriger son formulaire champ par champ, aller-retour apres aller-retour.

### Le principe
Un schema decrit les regles attendues sous forme de donnees, et non de code: pour chaque champ, un type, un caractere requis ou optionnel, des bornes, eventuellement un motif. Une fonction generique parcourt cette description et accumule les messages d'erreur.

Le controle se place en middleware, avant le controleur. Si le corps est invalide, la chaine s'arrete la: le controleur n'est jamais execute et peut donc faire confiance a `req.body`.

Le bon statut est 400, et la reponse doit transporter la liste complete des erreurs. C'est le role du champ `details` de `HttpError`, ajoute a l'etape 09 sans usage immediat.

Ecrire ce validateur soi meme une fois montre qu'il n'y a aucune magie derriere `zod` ou `joi`, que l'on prendrait dans un vrai projet.

### Dans le projet
`src/lib/validation.js` expose `valider(schema, donnees)`, qui renvoie un tableau de messages, vide si tout est correct. Le fichier separe la verification de type de celle des contraintes, et s'arrete au premier probleme sur un champ donne.

```js
const erreurType = verifierType(nom, valeur, regle.type);
if (erreurType) {
  erreurs.push(erreurType);
  continue;
}
```

Tester la longueur d'un nombre ou la borne d'une chaine n'aurait aucun sens, et empilerait des messages absurdes.

`src/schemas/livre.schema.js` decrit deux schemas. `creationLivre` exige un titre de 1 a 200 caracteres, un auteur, une annee entiere entre 1450 et l'annee courante, et accepte un booleen `disponible` optionnel. `miseAJourLivre` reprend les memes regles avec tous les champs optionnels; la regle du champ minimum est assuree par `valider`, qui refuse un corps sans aucun champ connu.

`src/middlewares/validation.js` fabrique le middleware a partir du schema.

```js
export function validerCorps(schema) {
  return (req, res, next) => {
    const erreurs = valider(schema, req.body);

    if (erreurs.length > 0) {
      next(new HttpError(400, 'Donnees invalides', erreurs));
      return;
    }

    next();
  };
}
```

Le routeur branche enfin les schemas au bon endroit, sans `asyncHandler` puisque ce middleware est synchrone.

```js
router.post('/', validerCorps(creationLivre), asyncHandler(livresController.creer));
```

Un `POST` sans titre renvoie 400 avec la liste des messages dans `details`, un `POST` valide renvoie toujours 201.

### Piege courant
Valider dans le controleur plutot qu'en middleware. La validation devient alors une preoccupation de plus dans une fonction qui n'a plus qu'une responsabilite, et elle sera oubliee le jour ou une seconde route acceptera le meme corps.

Autre piege: laisser passer les champs inconnus. Le schema decrit ce qui est accepte, pas ce qui est interdit, et un champ `role` ou `id` glisse dans le corps peut atteindre la couche de donnees. L'etape 16 traite ce point en extrayant explicitement les champs attendus.

### Exercice
Ajouter au validateur la prise en charge d'une contrainte `valeurs`, qui limite un champ a une liste fermee, et l'utiliser pour un champ `genre`.

Solution.

```js
if (regle.valeurs && !regle.valeurs.includes(valeur)) {
  erreurs.push(`${nom} doit valoir l'une des valeurs : ${regle.valeurs.join(', ')}`);
}
```

Cette verification se place dans `verifierContraintes`, a cote de `min`, `max` et `motif`. Le schema devient alors declaratif, par exemple `genre: { type: 'chaine', requis: false, valeurs: ['roman', 'essai', 'poesie'] }`, et le message d'erreur enumere les valeurs acceptees, ce qui evite au client de deviner.


## 12 Persistance des donnees dans un fichier JSON

### Le probleme
Tout ce que l'API enregistre disparait a l'arret du serveur. Un livre cree par un `POST` vit dans un tableau JavaScript, et ce tableau meurt avec le processus.

Le fichier JSON de l'etape 03 existe deja, mais il n'est qu'une copie exportee: la source de reference reste la memoire. Il faut inverser ce rapport, et le faire sans reecrire les controleurs ni les routes.

### Le principe
Le repository est la couche qui parle au stockage, et la seule. Il expose des operations en vocabulaire metier (lire tous, trouver par identifiant, inserer, mettre a jour, supprimer) et cache entierement la technique employee derriere.

Cette frontiere rend le stockage remplacable. Le service ne sait plus ou vivent les donnees; il sait seulement a qui les demander.

Toute operation de fichier etant asynchrone, le repository renvoie des promesses. La consequence remonte mecaniquement: le service devient `async`, puis le controleur, qui doit attendre le service. On parle parfois de contamination de `async`, et elle est normale.

Un fichier JSON impose enfin un cycle rigide: pour ajouter une ligne, il faut relire le document entier, le modifier en memoire et le reecrire en entier.

### Dans le projet
`src/repositories/livres.repository.js` s'appuie sur `lireJson` et `ecrireJson` de `src/lib/fichiers.js`, et expose `lireTous`, `trouverParId`, `inserer`, `mettreAJour` et `supprimer`.

L'identifiant se calcule a partir du contenu du fichier, et non d'un compteur en memoire.

```js
const idMax = livres.reduce((max, courant) => Math.max(max, courant.id), 0);
```

Un compteur repartirait de zero au redemarrage et ecraserait des identifiants existants.

La mise a jour repose l'identifiant apres l'etalement des champs recus.

```js
const livreMisAJour = { ...livres[position], ...champs, id };
```

Meme si le client envoie un `id` dans son corps, il ne peut pas renumeroter la ressource au passage.

`src/services/livres.service.js` passe entierement en `async` et appelle le repository avec `await`. `src/controllers/livres.controller.js` attend les services. Les routeurs ne changent pas d'une ligne, puisque `asyncHandler` etait deja en place depuis l'etape 09.

`src/lib/catalogue.js` est supprime, et `scripts/exporter-catalogue.js` devient `scripts/seed-json.js`, appele par `npm run seed:json`. Les donnees de demonstration quittent ainsi le code de production pour un script dedie.

Le repository porte enfin en tete un commentaire qui enumere ses limites: relecture complete a chaque appel, aucun langage de requete, aucune gestion de la concurrence, aucune relation entre entites. Ce sont les motifs du passage a SQLite.

### Piege courant
Oublier un `await` dans le controleur. `res.json(promesse)` serialise un objet vide, le client recoit `{}` avec un statut 200, et rien dans les journaux ne signale l'anomalie.

Second piege, propre au fichier: deux requetes simultanees lisent la meme version du document, la modifient chacune de leur cote, et la seconde ecriture ecrase la premiere. Le livre cree disparait sans aucune erreur. Aucun verrou n'existe ici, c'est une limite assumee du stockage fichier.

### Exercice
Ajouter au repository une fonction `compter()` qui renvoie le nombre de livres enregistres, et l'exposer par une route `GET /api/livres/statistiques`.

Solution.

```js
export async function compter() {
  const livres = await lireTous();
  return livres.length;
}
```

Cote service et controleur, la fonction se traverse sans surprise, mais la route doit etre declaree avant `GET /:id` dans le routeur, sinon `statistiques` serait pris pour un identifiant. On note aussi que compter oblige a charger tout le fichier en memoire: en SQL, la meme information tiendra dans un `SELECT COUNT(*)` qui ne rapatrie qu'une ligne.


## 13 Variables d'environnement avec dotenv

### Le probleme
Le port 3000 est ecrit en dur dans `src/server.js`, le chemin du fichier de donnees dans le repository, le format de journalisation dans `src/app.js`. Changer l'un de ces reglages demande de modifier du code, donc de refaire un commit et un deploiement.

Le probleme devient serieux des qu'il s'agit d'un secret. Une cle d'API ou un secret de signature ecrit dans un fichier versionne est un secret publie, et le retirer de l'historique est bien plus couteux que de ne jamais l'y mettre.

### Le principe
La configuration qui varie d'un environnement a l'autre appartient a l'environnement, pas au code. Node l'expose dans `process.env`.

`dotenv` charge un fichier `.env` local dans `process.env` au demarrage. Ce fichier n'est jamais versionne. Un `.env.example` versionne, lui, documente les variables attendues et sert de modele a copier.

Une regle importante: `dotenv` ne remplace jamais une variable deja presente dans `process.env`. Une variable passee en ligne de commande gagne donc toujours sur le fichier, ce dont l'etape 18 tirera parti.

Toute la lecture doit etre centralisee dans un module unique, qui convertit les types, applique les valeurs par defaut et valide. Une configuration invalide doit arreter le processus au demarrage, avec un message clair, plutot que de produire une panne obscure a la premiere requete.

### Dans le projet
`.env.example` liste `PORT`, `NODE_ENV`, `LOG_LEVEL` et `DATA_FILE`. Le `.env` reel se cree par copie, et l'entree `.env` figure dans `.gitignore` depuis l'etape 01.

`src/config/env.js` commence par l'import a effet de bord, qui doit rester en premiere ligne.

```js
import 'dotenv/config';
```

Toute lecture de `process.env` faite avant cette ligne verrait des valeurs indefinies.

Le module convertit, valide et gele.

```js
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`PORT invalide : "${process.env.PORT}". Attendu un entier positif.`);
}

const config = Object.freeze({ port, nodeEnv, logLevel, dataFile });
```

`NODE_ENV` est verifie contre la liste `development`, `test`, `production`. `Object.freeze` empeche un module de modifier la configuration en cours d'execution, source de bugs impossibles a reproduire.

Quatre fichiers consomment ensuite cette configuration. `src/server.js` ecoute sur `config.port`. `src/repositories/livres.repository.js` construit son chemin a partir de `config.dataFile`. `src/app.js` choisit le format de morgan selon `config.nodeEnv`, `dev` en developpement et `combined` ailleurs. `src/lib/logger.js` compare le niveau demande a `config.logLevel` dans un tableau ordonne, et ignore ce qui est en dessous du seuil.

Le critere de reussite resume l'interet de l'etape: `PORT=4000 npm start` ecoute sur le port 4000 sans qu'une seule ligne de code ne change.

### Piege courant
Lire `process.env` directement dans dix fichiers. Chacun applique alors sa propre valeur par defaut, sa propre conversion, et une faute de frappe dans un nom de variable passe inapercue puisque `process.env.PROT` vaut simplement `undefined`.

Autre piege: oublier que toute variable d'environnement est une chaine. `process.env.PORT` vaut `'3000'`, et `app.listen('3000')` fonctionne par tolerance alors qu'une comparaison numerique echouerait. La conversion explicite au chargement evite ces surprises.

### Exercice
Ajouter une variable `API_TITRE`, avec une valeur par defaut, affichee par la route de bienvenue.

Solution.

```js
const apiTitre = process.env.API_TITRE || 'API Bibliotheque';
const config = Object.freeze({ port, nodeEnv, logLevel, dataFile, apiTitre });
```

La route lit alors `config.apiTitre` au lieu d'une chaine ecrite en dur, et `.env.example` gagne la ligne `API_TITRE=API Bibliotheque`. Une valeur par defaut est acceptable ici parce qu'un titre n'est pas un secret; l'etape 17 montrera le cas inverse, ou toute valeur de repli serait dangereuse.


## 14 Connexion a SQLite et initialisation du schema

### Le probleme
Le stockage fichier atteint ses limites, et le repository les enumere lui meme: relecture complete a chaque appel, aucun langage de requete, aucune protection contre deux ecritures simultanees, aucune relation entre entites.

Cette derniere limite est la plus genante pour la suite. Le champ `auteur` est une chaine libre recopiee dans chaque livre: rien n'empeche deux orthographes du meme auteur, et rien ne permet de lui attacher une nationalite ou de lister ses ouvrages.

Une base relationnelle repond a tout cela, mais installer un serveur PostgreSQL pour apprendre ajouterait une difficulte sans rapport avec le sujet.

### Le principe
SQLite est une base relationnelle complete contenue dans un fichier. Aucun serveur a demarrer, aucun port a ouvrir: le processus Node lit et ecrit directement le fichier.

`better-sqlite3` expose cette base avec une interface synchrone. Le choix surprend dans un ecosysteme asynchrone, mais il est justifie: il n'y a ni reseau ni attente, seulement des lectures disque tres courtes, et l'absence de promesses simplifie beaucoup le code.

Deux pragmas sont a poser des l'ouverture. `foreign_keys = ON` active la verification des cles etrangeres, desactivee par defaut pour raisons de compatibilite historique. `journal_mode = WAL` place les ecritures dans un journal separe, de sorte que les lectures ne soient plus bloquees pendant une ecriture.

Le schema, enfin, se decrit en SQL et s'applique par un script rejouable. `CREATE TABLE IF NOT EXISTS` rend l'operation idempotente, c'est a dire sans effet supplementaire quand on la rejoue.

### Dans le projet
`better-sqlite3` est installe, `DB_FILE=data/bibliotheque.db` rejoint `.env.example` et `.env`, et `src/config/env.js` expose `config.dbFile`.

`src/db/database.js` ouvre la connexion et l'exporte par defaut.

```js
mkdirSync(path.dirname(fichierBase), { recursive: true });

const db = new Database(fichierBase);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
```

La creation du dossier parent evite une erreur d'ouverture sur un depot fraichement clone, ou `data/` ne contient qu'un `.gitkeep`.

`scripts/init-db.js`, appele par `npm run db:init`, envoie tout le schema en une seule commande `db.exec`. Quatre tables sont creees: `auteurs`, `livres` avec `auteur_id INTEGER NOT NULL REFERENCES auteurs(id)`, `utilisateurs` avec `email` unique et `mot_de_passe_hash`, et `emprunts` qui reference un livre et un utilisateur.

Le meme script insere ensuite des donnees de depart de facon idempotente.

```js
const insererAuteur = db.prepare(
  'INSERT OR IGNORE INTO auteurs (nom, nationalite) VALUES (@nom, @nationalite)'
);
```

`INSERT OR IGNORE` s'appuie sur la contrainte `UNIQUE` de `auteurs.nom`: un second passage ne cree pas de doublon et ne leve pas d'erreur. Le script affiche pour finir le nombre de lignes par table.

L'API continue de fonctionner sur le repository JSON a cette etape. Seul le schema existe, et le basculement se fera a l'etape 15.

### Piege courant
Croire que les cles etrangeres sont appliquees parce qu'elles sont declarees. Sans le pragma `foreign_keys = ON`, pose a chaque ouverture de connexion et non une fois pour toutes dans le fichier, SQLite accepte un livre dont l'`auteur_id` ne correspond a rien.

Autre piege: versionner le fichier de base. Il change a chaque insertion, ne se fusionne pas et contiendra un jour des donnees reelles. `.gitignore` couvre `data/*.db`, et le mode WAL ajoute des fichiers voisins en `-wal` et `-shm` qu'il faut ignorer aussi.

### Exercice
Ajouter une table `categories` et une colonne `categorie_id` sur `livres`, en gardant le script rejouable sur une base deja creee.

Solution.

```sql
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  libelle TEXT NOT NULL UNIQUE
);
```

La colonne, elle, ne peut pas etre ajoutee par un simple `CREATE TABLE IF NOT EXISTS`, puisque la table `livres` existe deja. Il faut un `ALTER TABLE livres ADD COLUMN categorie_id INTEGER REFERENCES categories(id)`, qui echoue si la colonne est deja presente. On l'entoure donc d'un test sur `PRAGMA table_info(livres)`, ce qui est la version artisanale de ce que font les outils de migration.


## 15 CRUD complet sur SQLite pour livres et auteurs

### Le probleme
Le schema existe mais l'API travaille toujours sur `data/livres.json`. Il faut basculer le stockage sans changer le comportement visible de l'API, et sans toucher aux controleurs ni aux routeurs.

Deux difficultes concretes apparaissent au passage. SQLite ne connait pas le type booleen et stocke `0` ou `1`, alors que l'API expose `true` et `false`. Et la mise a jour partielle ne peut pas s'ecrire comme un `UPDATE` fige, puisque le client n'envoie qu'une partie des champs.

Enfin, l'auteur devient une entite a part entiere, avec sa propre table, donc sa propre ressource HTTP.

### Le principe
Une requete preparee est analysee et compilee une fois par SQLite, puis reutilisee a chaque appel. La preparer au chargement du module plutot que dans la fonction evite de refaire ce travail a chaque requete.

Les parametres sont toujours passes separement du texte SQL, sous forme positionnelle avec `?` ou nommee avec `@nom`. C'est ce qui rend l'injection SQL impossible: la valeur n'est jamais concatenee dans la requete.

Une jointure permet de rapporter en une seule requete des colonnes de deux tables, ici le nom de l'auteur a cote du livre. `LEFT JOIN` conserve le livre meme si l'auteur manque, la ou `JOIN` le ferait disparaitre.

La conversion entre le monde SQL et le monde JavaScript doit se faire a un seul endroit, une fonction de mappage, sans quoi des `0` et des `1` finissent par remonter jusque dans les reponses HTTP.

### Dans le projet
`src/repositories/livres.repository.js` est reecrit sur `better-sqlite3`. Les requetes sont preparees en tete de module, a partir d'un bloc `SELECT` commun.

```sql
SELECT l.id, l.titre, l.auteur_id, l.annee, l.disponible, l.cree_le, a.nom AS auteur
FROM livres l
LEFT JOIN auteurs a ON a.id = l.auteur_id
```

`mapperLivre(ligne)` traduit chaque ligne, notamment `disponible: ligne.disponible === 1`.

La mise a jour partielle construit son `SET` a partir des champs reellement envoyes, avec une liste blanche de colonnes ecrite en dur. Sans cette liste, un client pourrait glisser n'importe quel nom de colonne dans son corps de requete.

`supprimer` s'appuie sur le compte de lignes touchees.

```js
return deleteLivre.run(id).changes > 0;
```

Les fonctions restent `async` bien que `better-sqlite3` soit synchrone. Le commentaire du fichier l'explique: rien ne change pour les couches superieures, et le jour ou un pilote reseau remplacerait SQLite, la signature serait deja la bonne.

La ressource auteurs est creee sur le meme patron avec `src/repositories/auteurs.repository.js`, `src/services/auteurs.service.js`, `src/controllers/auteurs.controller.js` et `src/routes/auteurs.routes.js`, montes sur `/api/auteurs` dans `src/app.js`. Elle expose la liste, le detail, `GET /api/auteurs/:id/livres` et la creation validee par `src/schemas/auteur.schema.js`.

Le schema de creation d'un livre remplace `auteur` par `auteur_id`, et le service verifie l'existence de l'auteur avant d'inserer.

```js
import { nonTrouve, requeteInvalide } from '../lib/erreurs.js';

async function verifierAuteurExiste(auteurId) {
  const auteur = await auteursRepository.trouverParId(auteurId);

  if (!auteur) {
    throw requeteInvalide(`Aucun auteur avec l'identifiant ${auteurId}`);
  }
}
```

La cle etrangere refuserait deja l'insertion, mais sous forme d'exception technique, donc d'une 500. Une donnee fausse envoyee par le client merite une 400.

Aucun statut n'est ecrit en dur dans la couche metier: `requeteInvalide` porte cette 400, et `nonTrouve` porte les 404 de `obtenirParId`, `modifier` et `supprimer`, dans le service des livres comme dans celui des auteurs.

`scripts/seed-json.js`, `data/livres.json` et la variable `DATA_FILE` disparaissent.

### Piege courant
Preparer une requete a l'interieur d'une fonction appelee a chaque requete HTTP. Le code fonctionne, mais SQLite recompile le SQL a chaque fois, et l'interet des requetes preparees est perdu.

Autre piege: construire du SQL par concatenation de chaines pour gerer les champs optionnels. Des qu'une valeur venue du client entre dans le texte de la requete, l'injection redevient possible. Seuls les noms de colonnes, choisis dans une liste fermee, peuvent etre interpoles.

### Exercice
Ajouter `GET /api/auteurs/:id/statistiques` renvoyant le nombre total de livres de l'auteur et le nombre de livres disponibles.

Solution.

```js
const selectStats = db.prepare(`
  SELECT COUNT(*) AS total, SUM(disponible) AS disponibles
  FROM livres WHERE auteur_id = ?
`);
```

`SUM(disponible)` fonctionne precisement parce que la colonne vaut `0` ou `1`. Le service reutilise `obtenirParId` pour lever une 404 sur un auteur inconnu, sans quoi la requete renverrait `{ total: 0 }` et laisserait croire que l'auteur existe.


## 16 Utilisateurs et hachage des mots de passe

### Le probleme
L'API est ouverte a tous: n'importe qui peut creer, modifier ou supprimer un livre. Avant de pouvoir restreindre quoi que ce soit, il faut savoir qui est l'appelant, donc disposer de comptes.

Stocker un mot de passe est un exercice ou l'erreur se paie cher. En clair, une fuite de la base compromet tous les comptes, et souvent d'autres services, puisque les mots de passe se reutilisent. Avec un simple SHA-256, deux utilisateurs ayant le meme mot de passe obtiennent le meme condense, et des tables precalculees retrouvent les mots de passe courants en quelques secondes.

### Le principe
Un hachage est une fonction a sens unique: on peut verifier un mot de passe, jamais le retrouver. C'est exactement ce dont une authentification a besoin.

Un sel est une valeur aleatoire ajoutee avant le hachage. Il rend deux hachages du meme mot de passe differents et rend les tables precalculees inutilisables. bcrypt genere ce sel lui meme et le range dans la chaine produite, ce qui evite d'avoir une colonne separee a gerer.

Le cout, exprime en tours, controle la lenteur volontaire du calcul. Chaque unite double le temps: c'est ce qui rend une attaque par force brute couteuse. Le reglage se fait par environnement, bas en formation, plus eleve en production.

Une regle enfin, non negociable: le condense ne doit jamais apparaitre dans une reponse HTTP ni dans un journal. La facon fiable de la tenir n'est pas la vigilance, mais la construction explicite d'une vue publique.

### Dans le projet
`bcryptjs` est installe, `BCRYPT_ROUNDS=10` rejoint `.env.example` et `.env`, et `src/config/env.js` valide la valeur entre 4 et 15. En dessous bcrypt refuse de travailler, au dessus chaque hachage prend plusieurs secondes et devient un moyen simple de saturer le serveur.

`src/repositories/utilisateurs.repository.js` separe deliberement deux requetes de lecture.

```js
const selectParEmail = db.prepare(
  'SELECT id, email, mot_de_passe_hash, role, cree_le FROM utilisateurs WHERE email = ?'
);
const selectParId = db.prepare('SELECT id, email, role, cree_le FROM utilisateurs WHERE id = ?');
```

Seule la premiere remonte le condense, et son unique appelant legitime est le service d'authentification.

`src/services/auth.service.js` expose `inscrire({ email, motDePasse })`. Il refuse un email deja pris avec un statut 409, la requete etant bien formee et seul l'etat du serveur s'y opposant, puis hache et enregistre.

```js
const motDePasseHash = await bcrypt.hash(motDePasse, config.bcryptRounds);
```

La reponse passe par `vuePublique(utilisateur)`, qui reconstruit `{ id, email, role }` champ par champ.

`src/schemas/utilisateur.schema.js` valide l'email par une expression reguliere volontairement simple et impose un mot de passe de 8 a 72 caracteres, la borne haute venant de bcrypt, qui ignore silencieusement au dela de 72 octets.

`src/controllers/auth.controller.js` extrait explicitement les deux champs attendus au lieu de transmettre `req.body`. Un client qui enverrait `{ email, motDePasse, role: 'admin' }` ne peut donc pas s'auto-promouvoir.

`src/routes/auth.routes.js` expose `POST /api/auth/inscription`, monte sur `/api/auth` dans `src/app.js`, et repond 201.

### Piege courant
Renvoyer l'objet utilisateur sorti de la base parce qu'il contient deja les bons champs. Le condense part alors dans la reponse, et le bug survit longtemps parce que rien ne casse.

Autre piege: choisir un cout eleve sans le mesurer. Un hachage a 14 tours prend plusieurs centaines de millisecondes, et une page d'inscription un peu frequentee suffit a immobiliser la boucle d'evenements.

### Exercice
Ajouter au service une fonction `changerMotDePasse({ id, ancien, nouveau })` qui verifie l'ancien mot de passe avant d'enregistrer le nouveau.

Solution.

```js
export async function changerMotDePasse({ id, ancien, nouveau }) {
  const utilisateur = await utilisateursRepository.trouverParEmailOuId(id);
  const correspond = await bcrypt.compare(ancien, utilisateur.mot_de_passe_hash);

  if (!correspond) {
    throw new HttpError(401, 'Identifiants invalides');
  }

  const hash = await bcrypt.hash(nouveau, config.bcryptRounds);
  await utilisateursRepository.mettreAJourHash(id, hash);
}
```

Deux points comptent ici. La verification de l'ancien mot de passe passe par `bcrypt.compare` et jamais par une comparaison de chaines, puisque le meme mot de passe ne produit pas deux fois le meme condense. Et le repository doit gagner une requete qui remonte le condense par identifiant, ce qui ramene la question de l'etape: garder cette lecture sensible dans une fonction unique et clairement nommee.


## 17 Authentification par JWT, routes protegees et transactions SQLite

### Le probleme
Des comptes existent, mais aucune route n'en tient compte. Il manque le mecanisme qui permet a un client de prouver son identite a chaque requete.

HTTP est sans etat: le serveur ne se souvient de rien entre deux appels. Redemander l'email et le mot de passe a chaque requete obligerait a les stocker cote client et a les rehacher a chaque fois. Garder une session en memoire du serveur, de son cote, lie l'utilisateur a un processus precis. Il faut aussi distinguer deux refus differents: celui adresse a un inconnu et celui adresse a un utilisateur identifie mais sans droit suffisant.

Une derniere difficulte apparait avec les emprunts: un emprunt met a jour deux tables, et une seule des deux ecritures qui aboutit laisse la base incoherente.

### Le principe
Un JWT est un jeton en trois parties separees par des points: un entete, une charge utile et une signature. Les deux premieres sont du base64, lisibles par n'importe qui. Seule la signature est protegee par le secret du serveur.

La consequence est directe: un jeton garantit l'integrite, jamais la confidentialite. On y met le strict necessaire pour identifier et autoriser, jamais un condense de mot de passe ni une donnee privee.

Le serveur signe a la connexion et se contente ensuite de verifier. Aucun stockage de session n'est necessaire, ce qui est tout l'interet du procede. Le jeton voyage dans l'en-tete `Authorization` au format `Bearer <jeton>`, defini par la norme HTTP, et une date d'expiration limite les degats en cas de vol. Cote statuts, 401 signifie que le serveur ne sait pas qui appelle, 403 qu'il le sait et refuse quand meme.

Une transaction, de son cote, groupe plusieurs ecritures en une operation tout ou rien: soit toutes sont validees, soit la base revient a son etat initial.

### Dans le projet
`jsonwebtoken` est installe, `JWT_SECRET` et `JWT_EXPIRES_IN=1h` rejoignent la configuration, et `src/config/env.js` refuse de demarrer si le secret fait moins de seize caracteres. Aucune valeur par defaut n'est prevue: une valeur de repli finit toujours par arriver en production sans que personne ne s'en apercoive.

`src/services/auth.service.js` gagne `connecter({ email, motDePasse })`.

```js
const token = jwt.sign(
  { sub: utilisateur.id, email: utilisateur.email, role: utilisateur.role },
  config.jwtSecret,
  { expiresIn: config.jwtExpiresIn }
);
```

Un email inconnu et un mot de passe faux donnent exactement la meme erreur, `HttpError(401, 'Identifiants invalides')`. Repondre "compte inexistant" transformerait le formulaire de connexion en outil pour savoir qui est inscrit.

`src/middlewares/auth.js` expose `authentifier`, qui decoupe l'en-tete, appelle `jwt.verify` et place le contenu dans `req.utilisateur`, en distinguant le jeton expire du jeton invalide. Il expose aussi `autoriser(...roles)`, middleware parametre qui leve une 403 si le role ne figure pas dans la liste.

Les routes de lecture des livres et des auteurs restent publiques, les ecritures passent derriere `authentifier`, et la suppression d'un livre exige en plus le role `admin`. Aucune route ne cree ce role: le repository applique la valeur par defaut `membre` a l'inscription et le controleur n'extrait du corps que l'email et le mot de passe, ce qui interdit l'auto-promotion. Pour atteindre `DELETE /api/livres/:id`, il faut donc promouvoir un compte directement dans `data/bibliotheque.db`, puis se reconnecter afin d'obtenir un jeton portant le nouveau role.

```sql
UPDATE utilisateurs SET role = 'admin' WHERE email = 'moi@exemple.fr';
```

La ressource emprunts suit le patron habituel. `POST /api/emprunts` prend `{ livre_id }` dans le corps et l'utilisateur dans le jeton, refuse un livre deja emprunte avec une 409 et passe `disponible` a `0`. `POST /api/emprunts/:id/retour` renseigne `rendu_le` et repasse le livre disponible. `GET /api/emprunts/mes` liste les emprunts du compte connecte avec le titre par jointure. Le routeur entier est monte derriere `authentifier` dans `src/app.js`.

Cote erreurs, `src/services/emprunts.service.js` leve `nonTrouve('Emprunt introuvable ou deja rendu')` pour le 404 mais garde `new HttpError(409, 'Ce livre est deja emprunte')` pour le conflit. `src/lib/erreurs.js` ne definit de raccourci que pour les deux statuts que toutes les ressources rencontrent, 404 et 400; un livre deja emprunte est une regle propre a cette ressource et ne justifie pas une fabrique de plus.

Le second concept a retenir de cette etape est la, cote base de donnees: `src/repositories/emprunts.repository.js` groupe ses deux ecritures dans une transaction SQLite, la premiere du projet.

```js
const creerTransaction = db.transaction((livreId, utilisateurId) => {
  const resultat = insertEmprunt.run({ livre_id: livreId, utilisateur_id: utilisateurId });
  majDisponibilite.run(0, livreId);
  return resultat.lastInsertRowid;
});
```

Sans transaction, un emprunt pourrait etre enregistre sur un livre reste marque disponible. Le retour est bati sur le meme modele.

### Piege courant
Lire l'identifiant de l'emprunteur dans le corps de la requete. N'importe qui pourrait alors emprunter au nom d'un autre en changeant un chiffre dans son JSON. `src/schemas/emprunt.schema.js` ne contient donc que `livre_id`, et l'utilisateur vient de `req.utilisateur.sub`.

Autre piege: croire qu'un JWT peut etre revoque. Tant qu'il n'a pas expire, il reste valable, meme si le compte a ete supprime entre temps. Les durees courtes et les jetons de rafraichissement existent pour cette raison.

### Exercice
Interdire a un utilisateur de rendre un emprunt qui appartient a quelqu'un d'autre.

Solution. Le repository expose deja `trouverParId(id)`, qui renvoie la ligne complete, donc `utilisateur_id` et `rendu_le` compris. Le service la relit avant de deleguer le retour.

```js
export async function rendre(empruntId, utilisateurId) {
  const emprunt = await empruntsRepository.trouverParId(empruntId);

  if (!emprunt || emprunt.utilisateur_id !== utilisateurId || emprunt.rendu_le) {
    throw nonTrouve('Emprunt introuvable ou deja rendu');
  }

  return empruntsRepository.rendre(empruntId);
}
```

Le controleur passe desormais `Number(req.utilisateur.sub)` en second argument. Le choix d'une 404 plutot que d'une 403 est delibere: une 403 confirmerait a un inconnu l'existence de l'emprunt vise, alors qu'une 404 ne dit rien du tout.


## 18 Tests automatises avec Jest et Supertest

### Le probleme
Toutes les verifications faites jusqu'ici sont manuelles: lancer le serveur, envoyer quelques requetes, lire les reponses. Cette methode ne passe pas l'echelle. Avec dix-huit etapes de code accumule, personne ne reteste a la main les regles de validation, les statuts d'erreur et le cycle d'emprunt apres chaque modification.

Deux difficultes techniques s'ajoutent. Un test qui demarre un vrai serveur sur le port 3000 echoue des qu'un autre processus l'occupe. Et un test qui ecrit dans `data/bibliotheque.db` detruit les donnees de developpement.

### Le principe
Un test unitaire appelle une fonction et verifie ce qu'elle renvoie, sans reseau ni base. Il est instantane et ne devient jamais intermittent. Un test d'integration parcourt toute la chaine HTTP et verifie le contrat vu par un client de l'API. Les deux sont complementaires.

Supertest demarre lui meme un serveur ephemere sur un port libre a partir de l'application exportee, puis le referme. C'est la separation `app` / `server` de l'etape 10 qui rend cela possible.

L'isolation des donnees est la condition d'un test fiable. Chaque execution doit repartir d'un etat connu, sur une base dediee, sans jamais dependre de l'ordre des suites.

Jest, enfin, ne charge pas les modules ES sans y etre invite, d'ou une commande de lancement particuliere et une configuration qui coupe la transpilation.

### Dans le projet
`jest` et `supertest` sont installes en dependances de developpement, et les scripts contournent la limitation ESM.

```json
"test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"
```

`jest.config.js` fixe `testEnvironment: 'node'`, un `transform` vide qui coupe Babel (sinon `import.meta.url`, utilise dans plusieurs modules, cesserait de fonctionner), `testMatch` sur `tests/**/*.test.js`, `setupFiles` et `maxWorkers: 1`.

`tests/setup/base-test.js` s'execute avant les imports de chaque fichier de test. Il y fixe l'environnement, en profitant du fait que dotenv ne remplace jamais une variable deja definie. `JWT_SECRET` fait partie de la liste et n'est pas optionnel: sans lui, `src/config/env.js` leve son erreur de configuration des le premier import et la totalite de la suite echoue avant le premier test.

```js
process.env.NODE_ENV = 'test';
process.env.DB_FILE = 'data/test.db';
process.env.LOG_LEVEL = 'error';
process.env.JWT_SECRET = 'secret-de-test-uniquement-non-utilisable-ailleurs';
process.env.BCRYPT_ROUNDS = '4';
```

Il rejoue ensuite `src/db/schema.sql`, fichier extrait a cette etape pour etre partage entre `scripts/init-db.js` et les tests, puis vide les tables dans l'ordre des cles etrangeres, enfants avant parents. Vider plutot que supprimer le fichier est un choix explique dans le code: une connexion encore ouverte empeche l'effacement sous Windows.

`tests/unit/validation.test.js` couvre le schema de creation d'un livre, y compris le cas d'un `auteur_id` envoye en chaine, frequent avec un formulaire HTML. `tests/unit/auth.service.test.js` verifie que la reponse ne contient pas le condense, que la colonne commence bien par `$2` et que `bcrypt.compare` reconnait le mot de passe.

`tests/integration/livres.test.js` et `tests/integration/auth.test.js` utilisent Supertest sur l'application importee. Ils verifient la forme complete de l'enveloppe d'erreur, pas seulement le statut.

```js
expect(reponse.body).toEqual({
  erreur: { statut: 404, message: 'Livre introuvable', details: null }
});
```

C'est ce contrat que les clients de l'API coderont en dur chez eux.

`src/app.js` coupe morgan en environnement de test, sans quoi le rapport de Jest serait noye sous les lignes de requetes.

### Piege courant
Importer `src/server.js` dans un test. Le port est alors reellement ouvert, la suite ne se termine pas et Jest signale un processus qui refuse de rendre la main. Un test importe `src/app.js`, jamais `src/server.js`.

Autre piege: laisser les suites s'executer en parallele sur la meme base. Elles se videraient mutuellement les tables en cours de route, et les echecs sembleraient aleatoires. `maxWorkers: 1` regle le probleme ici, une base par worker le reglerait a plus grande echelle.

### Exercice
Ecrire un test d'integration du cycle complet d'emprunt: emprunter un livre, verifier qu'il devient indisponible, le rendre, verifier qu'il redevient disponible.

Solution.

```js
test('emprunt puis retour mettent a jour la disponibilite', async () => {
  const entete = { Authorization: `Bearer ${token}` };

  const emprunt = await request(app).post('/api/emprunts').set(entete).send({ livre_id: livreId });
  expect(emprunt.status).toBe(201);

  const pendant = await request(app).get(`/api/livres/${livreId}`);
  expect(pendant.body.disponible).toBe(false);

  await request(app).post(`/api/emprunts/${emprunt.body.id}/retour`).set(entete);

  const apres = await request(app).get(`/api/livres/${livreId}`);
  expect(apres.body.disponible).toBe(true);
});
```

Le test verifie l'effet de bord par une lecture publique plutot que par une requete SQL directe: il decrit ce que voit un client de l'API, et resterait valable si le stockage changeait de nouveau.
