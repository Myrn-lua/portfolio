/*
 * main.js — JavaScript exécuté dans le navigateur.
 *
 * Deux parties :
 *   1. Le formulaire de contact : envoie les données à l'API POST /api/contact avec fetch()
 *      et affiche le résultat (succès ou erreurs par champ) sans recharger la page.
 *   2. Le chatbot : envoie la conversation à POST /api/chat et affiche les réponses.
 *
 * Pas de framework : du JavaScript « natif », chargé avec l'attribut defer (après le HTML).
 */
"use strict";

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
 * 1. Formulaire de contact
 * ====================================================================== */
const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  const status = contactForm.querySelector(".form-status");
  const button = contactForm.querySelector("button[type=submit]");

  /** Efface les erreurs affichées lors d'un envoi précédent. */
  function clearErrors() {
    contactForm.querySelectorAll(".field-error").forEach((el) => el.remove());
    contactForm.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    status.textContent = "";
    status.className = "form-status";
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

    button.disabled = true;
    button.textContent = "Envoi en cours...";
    try {
      const { ok, data } = await postJson("/api/contact", values);
      if (ok) {
        contactForm.reset();
        status.textContent = "Merci ! Votre message est bien parti. Je vous réponds rapidement.";
        status.classList.add("ok");
      } else {
        (data.errors || []).forEach((e) => showFieldError(e.field, e.message));
        status.textContent = data.error || "Une erreur est survenue.";
        status.classList.add("error");
      }
    } catch {
      status.textContent = "Connexion impossible. Vérifiez votre réseau et réessayez.";
      status.classList.add("error");
    } finally {
      button.disabled = false;
      button.textContent = "Envoyer le message";
    }
  });
}

/* ======================================================================
 * 2. Chatbot IA (présent seulement si le serveur a une clé API)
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

  chatToggle.addEventListener("click", () => openChat(true));
  chatPanel.querySelector(".chat-close").addEventListener("click", () => openChat(false));
  // La touche Échap ferme le chatbot.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !chatPanel.hidden) openChat(false);
  });

  chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;

    input.value = "";
    addMessage(question, "user");
    history.push({ role: "user", content: question });
    const pending = addMessage("L'assistant écrit...", "bot pending");
    input.disabled = true;

    try {
      // On n'envoie que les 11 derniers messages (le serveur en accepte 12 au maximum).
      const { ok, data } = await postJson("/api/chat", { messages: history.slice(-11) });
      pending.remove();
      if (ok) {
        addMessage(data.reply, "bot");
        history.push({ role: "assistant", content: data.reply });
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
