import { valider } from '../../src/lib/validation.js';
import { creationLivre } from '../../src/schemas/livre.schema.js';

// Un test unitaire n'ouvre ni serveur ni base : il appelle une fonction pure et regarde ce
// qu'elle renvoie. C'est ce qui le rend instantane et jamais intermittent.
describe('valider(creationLivre)', () => {
  test('accepte un livre complet et correct', () => {
    const erreurs = valider(creationLivre, {
      titre: 'Fondation',
      auteur_id: 1,
      annee: 1951
    });

    expect(erreurs).toEqual([]);
  });

  test('signale un titre manquant', () => {
    const erreurs = valider(creationLivre, { auteur_id: 1, annee: 1951 });

    expect(erreurs).toContain('titre est requis');
  });

  test('refuse une annee anterieure a la borne du schema', () => {
    const erreurs = valider(creationLivre, { titre: 'Manuscrit', auteur_id: 1, annee: 1200 });

    expect(erreurs.length).toBeGreaterThan(0);
  });

  test('refuse un auteur_id envoye sous forme de chaine', () => {
    // Cas tres frequent avec un formulaire HTML, qui envoie tout en texte. On veut que la
    // validation le rejette clairement plutot que de laisser SQLite s'en accommoder.
    const erreurs = valider(creationLivre, { titre: 'Fondation', auteur_id: '1', annee: 1951 });

    expect(erreurs).toContain('auteur_id doit etre un entier');
  });
});
