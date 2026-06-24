export default {
  testEnvironment: 'node',
  // transform vide coupe Babel. Sans cela Jest transpilerait nos fichiers ESM en CommonJS,
  // et import.meta.url, utilise dans plusieurs modules du projet, cesserait de fonctionner.
  transform: {},
  testMatch: ['**/tests/**/*.test.js'],
  // Ce fichier est evalue avant chaque fichier de test, donc avant que ses imports ne soient
  // resolus. C'est le seul endroit d'ou l'on peut encore fixer NODE_ENV et DB_FILE a temps.
  setupFiles: ['<rootDir>/tests/setup/base-test.js'],
  // Toutes les suites partagent le meme fichier SQLite et le remettent a zero au demarrage.
  // En parallele, deux suites s'effaceraient mutuellement la base sous les pieds.
  maxWorkers: 1
};
