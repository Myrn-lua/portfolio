/** Tests de la lecture de configuration (src/config.ts). */
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";

describe("loadConfig", () => {
  it("applique des valeurs par défaut sans variable d'environnement", () => {
    const config = loadConfig({});
    expect(config.port).toBe(3000);
    expect(config.env).toBe("development");
    expect(config.trustProxy).toBe(false);
    // Sans SMTP ni clé API, ces intégrations sont désactivées.
    expect(config.smtp).toBeUndefined();
    expect(config.chat).toBeUndefined();
  });

  it("active le SMTP seulement si l'hôte ET le destinataire sont renseignés", () => {
    expect(loadConfig({ SMTP_HOST: "smtp.exemple.fr" }).smtp).toBeUndefined();
    const config = loadConfig({ SMTP_HOST: "smtp.exemple.fr", CONTACT_TO: "moi@exemple.fr", SMTP_PORT: "465" });
    expect(config.smtp).toMatchObject({ host: "smtp.exemple.fr", port: 465, to: "moi@exemple.fr" });
  });

  it("considère une variable vide comme absente", () => {
    expect(loadConfig({ ANTHROPIC_API_KEY: "  " }).chat).toBeUndefined();
  });

  it("active le chat avec une clé API et le modèle par défaut", () => {
    const config = loadConfig({ ANTHROPIC_API_KEY: "cle-de-test", TRUST_PROXY: "true" });
    expect(config.chat).toEqual({ apiKey: "cle-de-test", model: "claude-opus-5-5", dailyLimit: 200 });
    expect(config.trustProxy).toBe(true);
  });

  it("retire le / final de SITE_URL", () => {
    expect(loadConfig({ SITE_URL: "https://exemple.fr/" }).siteUrl).toBe("https://exemple.fr");
  });

  it("refuse une configuration invalide avec un message clair", () => {
    expect(() => loadConfig({ PORT: "abc" })).toThrow(/Configuration invalide/);
  });
});
