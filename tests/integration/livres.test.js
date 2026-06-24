import request from 'supertest';

import app from '../../src/app.js';

let token;
let auteurId;

// beforeAll s'execute une fois pour tout le fichier, sur la base vide recreee par le setup.
// On y fabrique le strict minimum dont les tests ont besoin : un compte connecte et un auteur.
beforeAll(async () => {
  const compte = { email: 'livres@test.fr', motDePasse: 'motdepasse-solide' };

  await request(app).post('/api/auth/inscription').send(compte);
  const connexion = await request(app).post('/api/auth/connexion').send(compte);
  token = connexion.body.token;

  const auteur = await request(app)
    .post('/api/auteurs')
    .set('Authorization', `Bearer ${token}`)
    .send({ nom: 'Isaac Asimov', nationalite: 'Etats-Unis' });

  auteurId = auteur.body.id;
});

describe('GET /api/livres', () => {
  test('renvoie 200 et un tableau', async () => {
    const reponse = await request(app).get('/api/livres');

    expect(reponse.status).toBe(200);
    expect(Array.isArray(reponse.body)).toBe(true);
  });

  test('renvoie 404 au format d erreur centralise pour un identifiant inconnu', async () => {
    const reponse = await request(app).get('/api/livres/999');

    // On verifie la forme complete de l'enveloppe d'erreur, pas seulement le statut :
    // c'est ce contrat que les clients de l'API vont coder en dur chez eux.
    expect(reponse.status).toBe(404);
    expect(reponse.body).toEqual({
      erreur: { statut: 404, message: 'Livre introuvable', details: null }
    });
  });
});

describe('POST /api/livres', () => {
  test('refuse une creation sans jeton avec un 401', async () => {
    const reponse = await request(app)
      .post('/api/livres')
      .send({ titre: 'Fondation', auteur_id: auteurId, annee: 1951 });

    expect(reponse.status).toBe(401);
  });

  test('refuse un corps invalide avec un 400 detaille', async () => {
    const reponse = await request(app)
      .post('/api/livres')
      .set('Authorization', `Bearer ${token}`)
      .send({ auteur_id: auteurId, annee: 1951 });

    expect(reponse.status).toBe(400);
    expect(reponse.body.erreur.details).toContain('titre est requis');
  });

  test('cree le livre avec un jeton valide puis le relit', async () => {
    const creation = await request(app)
      .post('/api/livres')
      .set('Authorization', `Bearer ${token}`)
      .send({ titre: 'Fondation', auteur_id: auteurId, annee: 1951 });

    expect(creation.status).toBe(201);
    expect(creation.body).toMatchObject({ titre: 'Fondation', disponible: true });

    const relecture = await request(app).get(`/api/livres/${creation.body.id}`);

    expect(relecture.status).toBe(200);
    // La jointure du repository doit ramener le nom de l'auteur, pas seulement son identifiant.
    expect(relecture.body.auteur).toBe('Isaac Asimov');
  });
});
