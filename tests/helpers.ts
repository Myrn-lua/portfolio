/**
 * helpers.ts — Outils partagés par les tests.
 *
 * On construit l'application avec une configuration de test et de FAUSSES dépendances :
 *   - FakeMailer retient les messages dans un tableau au lieu d'envoyer des emails ;
 *   - FakeAssistant renvoie une réponse fixe au lieu d'appeler l'API Claude.
 * Ainsi les tests sont rapides, gratuits et ne dépendent pas d'Internet.
 */
import { loadConfig } from "../src/config.js";
import { buildApp, type AppDeps } from "../src/app.js";
import type { ContactMessage, Mailer } from "../src/services/mailer.js";
import type { Assistant, ChatTurn } from "../src/services/assistant.js";

export class FakeMailer implements Mailer {
  sent: ContactMessage[] = [];
  /** Mettre à true pour simuler une panne du serveur SMTP. */
  fail = false;

  async sendContact(message: ContactMessage): Promise<void> {
    if (this.fail) throw new Error("SMTP indisponible");
    this.sent.push(message);
  }
}

export class FakeAssistant implements Assistant {
  conversations: ChatTurn[][] = [];
  fail = false;

  async reply(conversation: ChatTurn[]): Promise<string> {
    if (this.fail) throw new Error("API IA indisponible");
    this.conversations.push(conversation);
    return "Oui, il développe des API REST en Node.js et en Python.";
  }
}

/** Crée une application prête à recevoir des requêtes simulées (app.inject). */
export async function createTestApp(deps: AppDeps = {}) {
  const config = loadConfig({ NODE_ENV: "test", SITE_URL: "https://exemple.test" });
  return buildApp(config, deps);
}
