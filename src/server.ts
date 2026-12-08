/**
 * server.ts — Point d'entrée : c'est ce fichier qu'on lance (npm run dev / npm start).
 *
 * 1. Lit la configuration (variables d'environnement).
 * 2. Construit l'application (app.ts).
 * 3. Démarre l'écoute sur le port.
 * 4. Gère l'arrêt propre : quand Docker arrête le conteneur, il envoie le signal SIGTERM ;
 *    on termine alors les requêtes en cours avant de quitter.
 */
import { loadConfig } from "./config.js";
import { buildApp } from "./app.js";

const config = loadConfig();
const app = await buildApp(config);

try {
  await app.listen({ port: config.port, host: config.host });
  app.log.info(
    { smtp: Boolean(config.smtp), chat: Boolean(config.chat), env: config.env },
    `Site disponible sur http://localhost:${config.port}`,
  );
} catch (err) {
  // Cas fréquent : le port est déjà pris (le site tourne déjà dans un autre terminal).
  // On affiche alors une explication simple plutôt que toute la pile d'erreur.
  if ((err as NodeJS.ErrnoException).code === "EADDRINUSE") {
    app.log.fatal(
      `Le port ${config.port} est déjà utilisé : le site tourne sans doute déjà dans un autre terminal. ` +
        "Fermez-le (Ctrl+C) ou choisissez un autre port dans .env (ex. PORT=3001).",
    );
  } else {
    app.log.fatal({ err }, "Impossible de démarrer le serveur");
  }
  process.exit(1);
}

// Arrêt propre sur Ctrl+C (SIGINT) ou arrêt du conteneur (SIGTERM).
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, async () => {
    app.log.info(`Signal ${signal} reçu : arrêt du serveur...`);
    await app.close();
    process.exit(0);
  });
}
