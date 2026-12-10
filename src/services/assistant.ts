/**
 * assistant.ts — Le chatbot IA du site (« Posez une question sur mon profil »).
 *
 * Fonctionnement :
 *   1. Le navigateur envoie la conversation (questions du visiteur + réponses précédentes) à POST /api/chat.
 *   2. Le serveur ajoute des « instructions système » : qui je suis, mes projets, les règles à suivre.
 *   3. Le serveur appelle l'API Claude (Anthropic) avec le SDK officiel et renvoie la réponse.
 *
 * La clé API reste TOUJOURS côté serveur : le navigateur ne la voit jamais.
 *
 * Comme pour le Mailer, on passe par une interface (Assistant) : les tests utilisent un faux
 * assistant, sans appeler l'API (pas de coût, pas de réseau).
 */
import Anthropic from "@anthropic-ai/sdk";
import { profile, projects, skills } from "../content/profile.js";

/** Un message de la conversation : « user » = le visiteur, « assistant » = le bot. */
export type ChatTurn = { role: "user" | "assistant"; content: string };

export interface Assistant {
  reply(conversation: ChatTurn[]): Promise<string>;
}

/**
 * Instructions données au modèle. Elles contiennent les informations du site (profile.ts) :
 * le bot répond à partir de ces faits et ne doit rien inventer.
 */
export function buildSystemPrompt(): string {
  const projectLines = projects
    .map((p) => `- ${p.name} (${p.status}) : ${p.summary} Stack : ${p.stack.join(", ")}.${"url" in p ? ` Lien : ${p.url}` : ""}`)
    .join("\n");
  const skillLines = skills.map((s) => `- ${s.domain} : ${s.items.join(", ")}`).join("\n");

  return `Tu es l'assistant du site personnel de ${profile.name}, ${profile.title} (${profile.company}, freelance depuis ${profile.since}, ${profile.location}).
Tu réponds aux visiteurs (recruteurs, clients) qui posent des questions sur son profil.

Règles :
- Réponds en français (ou dans la langue du visiteur), en 2 à 5 phrases simples. Pas de titres ni de longues listes.
- Mise en forme légère : mets en gras (avec **) deux ou trois mots importants au plus, et saute une ligne entre deux idées. Une courte liste à puces (lignes commençant par « - ») seulement pour une énumération.
- Appuie-toi UNIQUEMENT sur les informations ci-dessous. Si tu ne sais pas, dis-le et propose le formulaire de contact.
- Une compétence marquée « notions » ou « en apprentissage » est en cours d'apprentissage : présente-la ainsi, jamais comme une compétence confirmée, et ne dis pas qu'un projet l'utilise.
- Pour un tarif, une disponibilité ou un devis : invite à utiliser le formulaire de contact en bas de la page.
- Parle de ${profile.name} à la troisième personne. Reste poli et professionnel ; refuse gentiment les sujets sans rapport.

Présentation : ${profile.intro}
Façon de travailler : ${profile.workStyle}

Compétences :
${skillLines}

Réalisations :
${projectLines}`;
}

/** Réponse affichée si le modèle refuse de répondre (filtre de sécurité). */
export const REFUSAL_MESSAGE =
  "Je ne peux pas répondre à cette question. Pour toute demande, utilisez le formulaire de contact en bas de la page.";

/** Implémentation réelle, avec l'API Claude. */
export class ClaudeAssistant implements Assistant {
  private readonly client: Anthropic;
  // Le prompt système ne change pas : on le construit une seule fois.
  private readonly system = buildSystemPrompt();

  constructor(
    apiKey: string,
    private readonly model: string,
  ) {
    // timeout : on ne fait pas attendre le visiteur plus de 30 s. maxRetries : 1 nouvel essai si erreur réseau.
    this.client = new Anthropic({ apiKey, timeout: 30_000, maxRetries: 1 });
  }

  async reply(conversation: ChatTurn[]): Promise<string> {
    const response = await this.client.beta.messages.create({
      model: this.model,
      // Réponses volontairement courtes (quelques phrases) : limite aussi le coût.
      max_tokens: 2048,
      // Effort « low » : questions simples, réponse rapide et économique.
      output_config: { effort: "low" },
      // Si le modèle refuse pour une raison de sécurité, l'API réessaie sur un autre modèle adapté.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      // Met en cache le début de la requête (instructions) : moins cher quand les questions s'enchaînent.
      cache_control: { type: "ephemeral" },
      system: this.system,
      messages: conversation,
    });

    // Toujours vérifier pourquoi le modèle s'est arrêté avant de lire le texte.
    if (response.stop_reason === "refusal") return REFUSAL_MESSAGE;

    // La réponse est une liste de « blocs » ; on garde seulement les blocs de texte.
    const text = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();
    return text || REFUSAL_MESSAGE;
  }
}

/**
 * Limite le nombre de questions par jour (tous visiteurs confondus), pour maîtriser le coût.
 * Le compteur est en mémoire : il repart à zéro au redémarrage et chaque jour.
 */
export class DailyQuota {
  private day = "";
  private used = 0;

  constructor(
    private readonly limit: number,
    // On peut injecter une fausse horloge dans les tests.
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** Renvoie true et compte la question si le quota n'est pas atteint. */
  tryConsume(): boolean {
    const today = this.now().toISOString().slice(0, 10); // « 2026-12-08 »
    if (today !== this.day) {
      this.day = today;
      this.used = 0;
    }
    if (this.used >= this.limit) return false;
    this.used += 1;
    return true;
  }
}
