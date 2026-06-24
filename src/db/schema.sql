-- Le schema vit maintenant dans un fichier .sql a part. Deux consommateurs le lisent :
-- le script d'initialisation de la base de developpement et la mise en place des tests.
-- Le dupliquer aurait garanti qu'un jour les deux versions divergent sans qu'on le remarque.
CREATE TABLE IF NOT EXISTS auteurs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nom TEXT NOT NULL UNIQUE,
  nationalite TEXT
);

CREATE TABLE IF NOT EXISTS livres (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titre TEXT NOT NULL,
  auteur_id INTEGER NOT NULL REFERENCES auteurs(id),
  annee INTEGER,
  disponible INTEGER NOT NULL DEFAULT 1,
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS utilisateurs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  mot_de_passe_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'membre',
  cree_le TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS emprunts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  livre_id INTEGER NOT NULL REFERENCES livres(id),
  utilisateur_id INTEGER NOT NULL REFERENCES utilisateurs(id),
  emprunte_le TEXT NOT NULL DEFAULT (datetime('now')),
  rendu_le TEXT
);
