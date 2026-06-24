import request from 'supertest';

import app from '../../src/app.js';

// Supertest demarre lui-meme un serveur ephemere sur un port libre a partir de l'application
// exportee, puis le referme. C'est la separation app / server de l'etape 10 qui le permet :
// aucun port fixe a reserver, donc aucun conflit entre suites de tests.
describe('POST /api/auth', () => {
  const compte = { email: 'integration@test.fr', motDePasse: 'motdepasse-solide' };

  test('inscription puis doublon en 409', async () => {
    const premiere = await request(app).post('/api/auth/inscription').send(compte);

    expect(premiere.status).toBe(201);
    expect(premiere.body).toMatchObject({ email: compte.email, role: 'membre' });

    const seconde = await request(app).post('/api/auth/inscription').send(compte);

    expect(seconde.status).toBe(409);
    expect(seconde.body.erreur.message).toBe('Email deja utilise');
  });

  test('connexion valide renvoie un jeton et l utilisateur', async () => {
    const reponse = await request(app).post('/api/auth/connexion').send(compte);

    expect(reponse.status).toBe(200);
    expect(typeof reponse.body.token).toBe('string');
    // Un JWT est fait de trois segments separes par des points : entete, charge utile, signature.
    expect(reponse.body.token.split('.')).toHaveLength(3);
    expect(reponse.body.utilisateur.email).toBe(compte.email);
    expect(reponse.body.utilisateur).not.toHaveProperty('mot_de_passe_hash');
  });

  test('connexion avec un mauvais mot de passe renvoie 401', async () => {
    const reponse = await request(app)
      .post('/api/auth/connexion')
      .send({ email: compte.email, motDePasse: 'ce-nest-pas-le-bon' });

    expect(reponse.status).toBe(401);
    expect(reponse.body.erreur.message).toBe('Identifiants invalides');
  });
});
