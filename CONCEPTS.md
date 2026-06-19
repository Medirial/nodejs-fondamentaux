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
