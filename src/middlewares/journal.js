import logger from '../lib/logger.js';

export function journal(req, res, next) {
  // hrtime.bigint donne des nanosecondes monotones : contrairement a Date.now(), la valeur
  // ne bouge pas si l'horloge systeme est resynchronisee pendant la requete.
  const debut = process.hrtime.bigint();

  // On ne peut pas mesurer la duree ici, la reponse n'est pas encore partie.
  // L'evenement finish est emis quand le dernier octet a ete remis au systeme.
  res.on('finish', () => {
    const dureeMs = Number(process.hrtime.bigint() - debut) / 1_000_000;

    logger.info(`${req.method} ${req.originalUrl}`, {
      statut: res.statusCode,
      duree: `${dureeMs.toFixed(1)} ms`
    });
  });

  // Sans cet appel la requete resterait suspendue jusqu'au timeout du client.
  next();
}
