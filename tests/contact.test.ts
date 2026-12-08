/** Tests du formulaire de contact : POST /api/contact. */
import { describe, expect, it } from "vitest";
import { createTestApp, FakeMailer } from "./helpers.js";
import { formatContactEmail } from "../src/services/mailer.js";

const validMessage = {
  name: "Alice Martin",
  email: "alice@exemple.fr",
  subject: "Mission Node.js",
  message: "Bonjour, j'aimerais discuter d'une mission d'intégration.",
};

describe("POST /api/contact", () => {
  it("envoie un message valide (201)", async () => {
    const mailer = new FakeMailer();
    const app = await createTestApp({ mailer });

    const res = await app.inject({ method: "POST", url: "/api/contact", payload: validMessage });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({ ok: true });
    expect(mailer.sent).toEqual([validMessage]);
    await app.close();
  });

  it("nettoie les espaces et ignore un sujet vide", async () => {
    const mailer = new FakeMailer();
    const app = await createTestApp({ mailer });

    await app.inject({ method: "POST", url: "/api/contact", payload: { ...validMessage, name: "  Alice  ", subject: "" } });

    expect(mailer.sent[0]).toMatchObject({ name: "Alice", subject: undefined });
    await app.close();
  });

  it("refuse des données invalides avec le détail par champ (400)", async () => {
    const mailer = new FakeMailer();
    const app = await createTestApp({ mailer });

    const res = await app.inject({
      method: "POST",
      url: "/api/contact",
      payload: { name: "A", email: "pas-un-email", message: "court" },
    });

    expect(res.statusCode).toBe(400);
    const fields = res.json().errors.map((e: { field: string }) => e.field);
    expect(fields).toEqual(expect.arrayContaining(["name", "email", "message"]));
    expect(mailer.sent).toHaveLength(0);
    await app.close();
  });

  it("refuse un corps qui n'est pas du JSON valide (400)", async () => {
    const app = await createTestApp({ mailer: new FakeMailer() });
    const res = await app.inject({
      method: "POST",
      url: "/api/contact",
      headers: { "content-type": "application/json" },
      payload: "{pas du json",
    });
    expect(res.statusCode).toBe(400);
    await app.close();
  });

  it("ignore silencieusement les robots (champ piège rempli)", async () => {
    const mailer = new FakeMailer();
    const app = await createTestApp({ mailer });

    const res = await app.inject({ method: "POST", url: "/api/contact", payload: { ...validMessage, website: "http://spam.example" } });

    expect(res.statusCode).toBe(201); // le robot croit que ça a marché...
    expect(mailer.sent).toHaveLength(0); // ...mais rien n'est envoyé
    await app.close();
  });

  it("renvoie 502 si le serveur SMTP est en panne", async () => {
    const mailer = new FakeMailer();
    mailer.fail = true;
    const app = await createTestApp({ mailer });

    const res = await app.inject({ method: "POST", url: "/api/contact", payload: validMessage });

    expect(res.statusCode).toBe(502);
    expect(res.json().error).toMatch(/n'a pas pu être envoyé/);
    await app.close();
  });

  it("limite à 5 messages par quart d'heure et par IP (429)", async () => {
    const app = await createTestApp({ mailer: new FakeMailer() });

    const codes: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await app.inject({ method: "POST", url: "/api/contact", payload: validMessage });
      codes.push(res.statusCode);
    }

    expect(codes).toEqual([201, 201, 201, 201, 201, 429]);
    await app.close();
  });
});

describe("formatContactEmail", () => {
  it("construit le sujet et le texte de l'email", () => {
    const email = formatContactEmail(validMessage);
    expect(email.subject).toBe("[Portfolio] Mission Node.js – Alice Martin");
    expect(email.text).toContain("Email : alice@exemple.fr");
    expect(email.text).toContain(validMessage.message);
  });

  it("utilise un sujet par défaut", () => {
    const { subject, ...rest } = validMessage;
    expect(subject).toBeDefined();
    expect(formatContactEmail(rest).subject).toBe("[Portfolio] Nouveau message – Alice Martin");
  });
});
