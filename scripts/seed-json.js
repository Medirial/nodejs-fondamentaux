import { cheminProjet, ecrireJson } from '../src/lib/fichiers.js';

// Le jeu de depart est maintenant ecrit ici, en dur. Avant, il vivait dans src/lib/catalogue.js
// et l'application entiere lisait ce tableau : donnees de demonstration et code de production
// etaient melanges. Un script de seed separe est la bonne place pour ce genre de contenu.
const livresDeDepart = [
  { id: 1, titre: 'Le Petit Prince', auteur: 'Antoine de Saint-Exupery', annee: 1943, disponible: true },
  { id: 2, titre: 'Fondation', auteur: 'Isaac Asimov', annee: 1951, disponible: false },
  { id: 3, titre: 'La Horde du Contrevent', auteur: 'Alain Damasio', annee: 2004, disponible: true }
];

const destination = cheminProjet('data', 'livres.json');

// Attention, ce script ecrase le fichier sans poser de question. C'est voulu pour repartir
// d'un etat connu, mais il ne faut pas le lancer sur des donnees que l'on veut garder.
await ecrireJson(destination, livresDeDepart);

console.log(`${livresDeDepart.length} livres ecrits dans ${destination}`);
