// Ce module n'expose qu'une seule chose utile, c'est le cas typique ou l'export par defaut
// se justifie. A l'import on choisit librement le nom : import formaterLivre from './format.js'.

function formaterLivre(livre) {
  const etat = livre.disponible ? 'disponible' : 'emprunte';
  return `#${livre.id} ${livre.titre}, ${livre.auteur} (${livre.annee}) [${etat}]`;
}

export default formaterLivre;
