/*
 * main.js — JavaScript exécuté dans le navigateur.
 *
 * Quatre parties :
 *   1. Petits effets : ombre sous l'en-tête au défilement, apparition des blocs.
 *   2. La fenêtre de contact : s'ouvre avec tous les boutons « Me contacter ».
 *   3. L'envoi du formulaire à l'API POST /api/contact (sans recharger la page).
 *   4. Le chatbot : envoie la conversation à POST /api/chat et affiche les réponses.
 *
 * Pas de framework : du JavaScript « natif », chargé avec l'attribut defer (après le HTML).
 */
"use strict";

// Indique au CSS que JavaScript fonctionne (sinon, les blocs animés restent simplement visibles).
document.documentElement.classList.add("js");

/** Envoie un objet en JSON à l'API et renvoie { ok, status, data }. */
async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  // Si le serveur ne renvoie pas du JSON (panne du proxy, par exemple), on renvoie un objet vide.
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

/* ======================================================================
 * 1. Petits effets
 * ====================================================================== */

// Ombre sous l'en-tête dès qu'on a fait défiler la page.
const siteHeader = document.querySelector(".site-header");
function updateHeader() {
  siteHeader.classList.toggle("scrolled", window.scrollY > 10);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Menu burger (téléphone) : ouvre ou ferme la liste des pages sous l'en-tête.
const menuToggle = document.querySelector(".menu-toggle");
function setMenu(open) {
  siteHeader.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}
menuToggle.addEventListener("click", () => setMenu(!siteHeader.classList.contains("menu-open")));
// On referme le menu quand on choisit une page, qu'on ouvre le contact, qu'on appuie sur Échap ou qu'on clique ailleurs.
document.querySelectorAll(".nav-links a, .site-header [data-open-contact]").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteHeader.classList.contains("menu-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (siteHeader.classList.contains("menu-open") && !siteHeader.contains(event.target)) setMenu(false);
});

// Apparition en douceur des blocs .reveal quand ils entrent dans l'écran.
// IntersectionObserver prévient quand un élément devient visible (plus léger qu'écouter le défilement).
const revealBlocks = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // on n'anime qu'une fois
        }
      });
    },
    { threshold: 0.12 },
  );
  revealBlocks.forEach((block) => observer.observe(block));
} else {
  revealBlocks.forEach((block) => block.classList.add("visible"));
}

/** Affiche un petit message en bas de l'écran pendant quelques secondes. */
const toast = document.querySelector(".toast");
let toastTimer;
function showToast(message) {
  toast.innerHTML =
    '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  toast.append(message); // append(texte) : le message est ajouté comme texte, jamais comme HTML
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 5000);
}

/* ======================================================================
 * 2. Fenêtre de contact
 * ====================================================================== */
const dialog = document.querySelector("#contact-dialog");
const contactForm = dialog.querySelector(".contact-form");

function openContact(event) {
  event?.preventDefault(); // le lien « #contact » ne fait plus défiler la page
  // showModal() : fonction native du <dialog>, qui affiche la fenêtre par-dessus la page
  // et bloque le reste (le focus clavier reste dans la fenêtre).
  dialog.showModal();
  document.body.style.overflow = "hidden"; // empêche la page de défiler derrière
  contactForm.elements.namedItem("name").focus();
}

function closeContact() {
  dialog.close();
}

// Tous les éléments avec l'attribut data-open-contact ouvrent la fenêtre.
document.querySelectorAll("[data-open-contact]").forEach((el) => el.addEventListener("click", openContact));
dialog.querySelector(".modal-close").addEventListener("click", closeContact);

// Clic sur le voile sombre (en dehors du contenu) : on ferme.
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeContact();
});

// L'événement « close » arrive aussi avec la touche Échap : on remet la page dans son état normal.
dialog.addEventListener("close", () => {
  document.body.style.overflow = "";
  if (location.hash === "#contact") history.replaceState(null, "", location.pathname);
});

// Lien direct vers https://.../#contact (depuis un email, un CV...) : on ouvre la fenêtre.
if (location.hash === "#contact") openContact();

/* ======================================================================
 * 3. Envoi du formulaire de contact
 * ====================================================================== */
const formStatus = contactForm.querySelector(".form-status");
const submitButton = contactForm.querySelector("button[type=submit]");
const submitLabel = submitButton.innerHTML;

/** Efface les erreurs affichées lors d'un envoi précédent. */
function clearErrors() {
  contactForm.querySelectorAll(".field-error").forEach((el) => el.remove());
  contactForm.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  formStatus.textContent = "";
  formStatus.className = "form-status";
}

/** Affiche un message d'erreur sous le champ concerné. */
function showFieldError(fieldName, message) {
  const input = contactForm.elements.namedItem(fieldName);
  if (!input) return;
  input.setAttribute("aria-invalid", "true");
  const error = document.createElement("p");
  error.className = "field-error";
  error.textContent = message; // textContent (et pas innerHTML) : aucun risque d'injecter du HTML
  input.after(error);
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // on empêche l'envoi « classique » qui rechargerait la page
  clearErrors();

  // FormData lit tous les champs du formulaire ; Object.fromEntries en fait un objet simple.
  const values = Object.fromEntries(new FormData(contactForm));

  submitButton.disabled = true;
  submitButton.textContent = "Envoi en cours...";
  try {
    const { ok, data } = await postJson("/api/contact", values);
    if (ok) {
      contactForm.reset();
      closeContact();
      showToast("Merci ! Votre message est bien parti. Je vous réponds rapidement.");
    } else {
      (data.errors || []).forEach((e) => showFieldError(e.field, e.message));
      formStatus.textContent = data.error || "Une erreur est survenue.";
      formStatus.classList.add("error");
      contactForm.querySelector("[aria-invalid]")?.focus(); // place le curseur sur le premier champ en erreur
    }
  } catch {
    formStatus.textContent = "Connexion impossible. Vérifiez votre réseau et réessayez.";
    formStatus.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = submitLabel;
  }
});

/* ======================================================================
 * 4. Chatbot IA (présent seulement si le serveur a une clé API)
 * ====================================================================== */
const chatToggle = document.querySelector(".chat-toggle");
const chatPanel = document.querySelector(".chat-panel");

if (chatToggle && chatPanel) {
  const messagesBox = chatPanel.querySelector(".chat-messages");
  const chatForm = chatPanel.querySelector(".chat-form");
  const input = chatPanel.querySelector("#chat-input");
  /** Historique de la conversation, renvoyé au serveur à chaque question. */
  const history = [];

  function openChat(open) {
    chatPanel.hidden = !open;
    chatToggle.hidden = open;
    chatToggle.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  }

  /** Ajoute une bulle de message dans la fenêtre et fait défiler vers le bas. */
  function addMessage(text, className) {
    const p = document.createElement("p");
    p.className = `chat-msg ${className}`;
    p.textContent = text;
    messagesBox.append(p);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return p;
  }

  /** Bulle « l'assistant écrit » : trois points animés. */
  function addTypingIndicator() {
    const bubble = document.createElement("div");
    bubble.className = "chat-msg bot typing";
    bubble.setAttribute("aria-label", "L'assistant écrit");
    bubble.append(...[1, 2, 3].map(() => document.createElement("span")));
    messagesBox.append(bubble);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return bubble;
  }

  /**
   * Transforme la réponse du modèle en éléments HTML : paragraphes, listes à puces et **gras**.
   * Tout passe par textContent (jamais innerHTML) : un texte malveillant ne peut pas injecter de code.
   */
  function formatReply(text) {
    const fragment = document.createDocumentFragment();
    const addInline = (parent, line) => {
      // Les morceaux entre ** ** (positions impaires après découpage) sont mis en gras.
      line.split("**").forEach((part, i) => {
        if (!part) return;
        if (i % 2 === 1) {
          const strong = document.createElement("strong");
          strong.textContent = part;
          parent.append(strong);
        } else {
          parent.append(document.createTextNode(part));
        }
      });
    };
    const bullet = /^([-*•]|\d+[.)])\s+/;
    for (const block of text.trim().split(/\n\s*\n/)) {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      // Dans un même bloc, on regroupe les lignes qui se suivent : puces d'un côté, texte de l'autre.
      let current = null;
      for (const line of lines) {
        const isItem = bullet.test(line);
        if (isItem) {
          if (current?.tagName !== "UL") fragment.append((current = document.createElement("ul")));
          const li = document.createElement("li");
          addInline(li, line.replace(bullet, ""));
          current.append(li);
        } else {
          if (current?.tagName !== "P") fragment.append((current = document.createElement("p")));
          else current.append(document.createElement("br"));
          addInline(current, line.replace(/^#+\s*/, "")); // un éventuel titre markdown devient du texte simple
        }
      }
    }
    return fragment;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /**
   * Affiche la réponse lettre par lettre, comme si quelqu'un l'écrivait.
   * On construit d'abord la bulle complète (gras, listes...), puis on vide ses textes
   * et on les remplit petit à petit. Petite pause après la ponctuation pour un rythme naturel.
   */
  async function typeReply(text) {
    const bubble = document.createElement("div");
    bubble.className = "chat-msg bot rich";
    bubble.append(formatReply(text));
    messagesBox.append(bubble);
    if (reduceMotion) {
      messagesBox.scrollTop = messagesBox.scrollHeight;
      return;
    }

    // Les lecteurs d'écran annoncent la réponse une fois entière, pas lettre par lettre.
    messagesBox.setAttribute("aria-busy", "true");
    bubble.classList.add("writing");
    const walker = document.createTreeWalker(bubble, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const full = nodes.map((n) => n.textContent);
    nodes.forEach((n) => (n.textContent = ""));
    // Les éléments vides (puces, paragraphes) restent cachés tant qu'aucune lettre n'y est écrite.
    const blocks = [...bubble.querySelectorAll("p, li")];
    blocks.forEach((b) => (b.hidden = true));

    // Vitesse : environ 4 secondes au maximum, quelle que soit la longueur de la réponse.
    const total = full.join("").length;
    const step = Math.max(1, Math.ceil(total / 300));
    const caret = document.createElement("span");
    caret.className = "chat-caret";
    for (let i = 0; i < nodes.length; i++) {
      const block = nodes[i].parentElement.closest("p, li");
      block.hidden = false;
      block.append(caret); // le curseur suit le bloc en cours d'écriture
      for (let pos = 0; pos < full[i].length; ) {
        pos = Math.min(full[i].length, pos + step);
        nodes[i].textContent = full[i].slice(0, pos);
        // On ne fait défiler que si le visiteur est déjà en bas (il peut remonter lire pendant l'écriture).
        const nearBottom = messagesBox.scrollHeight - messagesBox.scrollTop - messagesBox.clientHeight < 60;
        if (nearBottom) messagesBox.scrollTop = messagesBox.scrollHeight;
        const last = full[i][pos - 1];
        await wait(/[.!?:]/.test(last) ? 180 : /[,;]/.test(last) ? 80 : 14 + Math.random() * 14);
      }
    }
    caret.remove();
    bubble.classList.remove("writing");
    messagesBox.removeAttribute("aria-busy");
  }

  chatToggle.addEventListener("click", () => openChat(true));
  chatPanel.querySelector(".chat-close").addEventListener("click", () => openChat(false));
  // La touche Échap ferme le chatbot (sauf si la fenêtre de contact est ouverte : elle passe d'abord).
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !chatPanel.hidden && !dialog.open) openChat(false);
  });

  chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;

    input.value = "";
    addMessage(question, "user");
    history.push({ role: "user", content: question });
    const pending = addTypingIndicator();
    input.disabled = true;

    try {
      // On n'envoie que les 11 derniers messages (le serveur en accepte 12 au maximum).
      // La conversation envoyée doit commencer par une question : on retire une éventuelle réponse en tête.
      const recent = history.slice(-11);
      if (recent[0]?.role === "assistant") recent.shift();
      const { ok, data } = await postJson("/api/chat", { messages: recent });
      pending.remove();
      if (ok) {
        history.push({ role: "assistant", content: data.reply });
        await typeReply(data.reply);
      } else {
        addMessage(data.error || "L'assistant ne peut pas répondre pour le moment.", "error");
        history.pop(); // la question sans réponse est retirée de l'historique
      }
    } catch {
      pending.remove();
      addMessage("Connexion impossible. Réessayez dans un instant.", "error");
      history.pop();
    } finally {
      input.disabled = false;
      input.focus();
    }
  });
}
