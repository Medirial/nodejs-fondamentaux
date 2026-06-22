// Un validateur maison, volontairement minimal. En production on prendrait zod ou joi,
// mais ecrire les cinquante lignes soi-meme une fois montre bien qu'il n'y a pas de magie :
// on parcourt une description de schema et on accumule des messages.

function verifierType(nom, valeur, type) {
  if (type === 'chaine' && typeof valeur !== 'string') {
    return `${nom} doit etre une chaine de caracteres`;
  }
  if (type === 'entier' && !Number.isInteger(valeur)) {
    return `${nom} doit etre un entier`;
  }
  if (type === 'booleen' && typeof valeur !== 'boolean') {
    return `${nom} doit etre un booleen`;
  }
  return null;
}

function verifierContraintes(nom, valeur, regle) {
  const erreurs = [];
  // Pour une chaine min et max portent sur la longueur, pour un nombre sur la valeur.
  // Le meme mot-cle recouvre donc deux significations, il faut le savoir en lisant un schema.
  const mesure = typeof valeur === 'string' ? valeur.length : valeur;
  const unite = typeof valeur === 'string' ? 'caracteres' : '';

  if (regle.min !== undefined && mesure < regle.min) {
    erreurs.push(`${nom} doit valoir au moins ${regle.min} ${unite}`.trim());
  }
  if (regle.max !== undefined && mesure > regle.max) {
    erreurs.push(`${nom} doit valoir au plus ${regle.max} ${unite}`.trim());
  }
  if (regle.motif && typeof valeur === 'string' && !regle.motif.test(valeur)) {
    erreurs.push(`${nom} n'a pas le format attendu`);
  }

  return erreurs;
}

export function valider(schema, donnees) {
  const erreurs = [];
  const corps = donnees || {};

  for (const [nom, regle] of Object.entries(schema)) {
    const valeur = corps[nom];
    const absent = valeur === undefined || valeur === null;

    if (absent) {
      if (regle.requis) {
        erreurs.push(`${nom} est requis`);
      }
      // Un champ optionnel absent est parfaitement valide, inutile de tester son type.
      continue;
    }

    const erreurType = verifierType(nom, valeur, regle.type);
    if (erreurType) {
      erreurs.push(erreurType);
      // Tester la longueur d'un nombre ou la borne d'une chaine n'aurait aucun sens,
      // on s'arrete des que le type est faux pour ne pas empiler des messages absurdes.
      continue;
    }

    erreurs.push(...verifierContraintes(nom, valeur, regle));
  }

  const champsConnus = Object.keys(schema).filter((nom) => corps[nom] !== undefined);
  if (champsConnus.length === 0) {
    erreurs.push('Aucun champ exploitable dans le corps de la requete');
  }

  return erreurs;
}
