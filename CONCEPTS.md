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
