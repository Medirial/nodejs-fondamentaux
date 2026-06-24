import db from '../db/database.js';

// Deux SELECT distincts et volontairement differents : celui qui sert a l'authentification
// remonte le hash, les autres non. Separer les requetes evite de recuperer par habitude
// une colonne sensible dans du code qui finira par la renvoyer au client.
const insertUtilisateur = db.prepare(
  'INSERT INTO utilisateurs (email, mot_de_passe_hash, role) VALUES (@email, @motDePasseHash, @role)'
);
const selectParEmail = db.prepare(
  'SELECT id, email, mot_de_passe_hash, role, cree_le FROM utilisateurs WHERE email = ?'
);
const selectParId = db.prepare('SELECT id, email, role, cree_le FROM utilisateurs WHERE id = ?');

export async function creer({ email, motDePasseHash, role = 'membre' }) {
  const resultat = insertUtilisateur.run({ email, motDePasseHash, role });
  return selectParId.get(resultat.lastInsertRowid);
}

// Seule fonction du module qui expose mot_de_passe_hash. Son unique appelant legitime est
// le service d'authentification, pour comparer un mot de passe. Aucun controleur ne doit
// renvoyer telle quelle la valeur qui sort d'ici.
export async function trouverParEmail(email) {
  return selectParEmail.get(email);
}

export async function trouverParId(id) {
  return selectParId.get(id);
}
