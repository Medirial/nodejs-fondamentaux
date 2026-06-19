// Ce fichier n'est pas utilise par l'application, il sert uniquement de point de comparaison.
// L'extension .cjs force Node a le lire en CommonJS alors que package.json declare "type": "module".
// Sans cette extension, le require ci-dessous provoquerait l'erreur "require is not defined in ES module scope".

const path = require('node:path');

const livres = [
  { id: 1, titre: 'Le Petit Prince', auteur: 'Antoine de Saint-Exupery', annee: 1943, disponible: true },
  { id: 2, titre: 'Fondation', auteur: 'Isaac Asimov', annee: 1951, disponible: false },
  { id: 3, titre: 'La Horde du Contrevent', auteur: 'Alain Damasio', annee: 2004, disponible: true }
];

function formaterLivre(livre) {
  const etat = livre.disponible ? 'disponible' : 'emprunte';
  return `#${livre.id} ${livre.titre}, ${livre.auteur} (${livre.annee}) [${etat}]`;
}

// En CommonJS, __dirname est fourni gratuitement par le module wrapper.
// En ESM il n'existe pas, il faut le reconstruire depuis import.meta.url, voir src/index.js.
console.log('Version CommonJS, dossier courant :', __dirname);
console.log('Chemin du dossier parent :', path.dirname(__dirname));
livres.forEach((livre) => console.log(formaterLivre(livre)));

module.exports = { livres, formaterLivre };
