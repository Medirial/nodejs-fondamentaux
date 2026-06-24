import bcrypt from 'bcryptjs';

import db from '../../src/db/database.js';
import * as authService from '../../src/services/auth.service.js';

const MOT_DE_PASSE = 'motdepasse-solide';

describe('auth.service.inscrire', () => {
  test('ne renvoie jamais le hash et stocke un hash bcrypt verifiable', async () => {
    const email = 'hachage@test.fr';

    const utilisateur = await authService.inscrire({ email, motDePasse: MOT_DE_PASSE });

    expect(utilisateur).toEqual({ id: expect.any(Number), email, role: 'membre' });
    // Le champ ne doit pas exister du tout dans l'objet renvoye, pas seulement etre vide.
    expect(utilisateur).not.toHaveProperty('mot_de_passe_hash');

    const ligne = db
      .prepare('SELECT mot_de_passe_hash FROM utilisateurs WHERE email = ?')
      .get(email);

    expect(ligne.mot_de_passe_hash).not.toBe(MOT_DE_PASSE);
    // Un hash bcrypt commence toujours par $2, suivi de sa variante et de son cout.
    expect(ligne.mot_de_passe_hash.startsWith('$2')).toBe(true);
    await expect(bcrypt.compare(MOT_DE_PASSE, ligne.mot_de_passe_hash)).resolves.toBe(true);
  });

  test('refuse un email deja inscrit avec un statut 409', async () => {
    await authService.inscrire({ email: 'doublon@test.fr', motDePasse: MOT_DE_PASSE });

    // rejects attend la promesse et inspecte l'erreur levee. Sans rejects, l'exception
    // ferait echouer le test sur une trace illisible au lieu d'une assertion claire.
    await expect(
      authService.inscrire({ email: 'doublon@test.fr', motDePasse: MOT_DE_PASSE })
    ).rejects.toMatchObject({ statut: 409 });
  });
});
