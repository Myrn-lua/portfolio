#!/usr/bin/env python3
"""webhook.py — Reçoit les webhooks GitHub et lance deploy.sh.

Fonctionnement (déploiement continu) :
  1. On pousse sur main → GitHub Actions lance la CI (lint, types, tests, build, image Docker).
  2. Quand la CI est terminée, GitHub envoie un événement « workflow_run » à ce petit serveur.
  3. Si la CI a RÉUSSI sur main, on lance deploy.sh avec le commit testé.
     Si elle a échoué, on ne déploie rien : le site en ligne reste sur la dernière version correcte.

Chaque requête est signée par GitHub avec un secret partagé (en-tête X-Hub-Signature-256) :
on vérifie la signature, sinon n'importe qui pourrait déclencher un déploiement.

Variables d'environnement (fichier /etc/portfolio-webhook.env, voir DEPLOY.md) :
  WEBHOOK_SECRET  secret partagé avec GitHub (obligatoire)
  WEBHOOK_PORT    port d'écoute (défaut 9005)
  DEPLOY_BRANCH   branche à déployer (défaut main)
  CI_WORKFLOW     nom du workflow GitHub Actions à attendre (défaut CI)

Python standard uniquement (rien à installer sur le serveur).
"""
import hashlib
import hmac
import json
import os
import re
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

SECRET = os.environ["WEBHOOK_SECRET"].encode()
PORT = int(os.environ.get("WEBHOOK_PORT", "9005"))
BRANCH = os.environ.get("DEPLOY_BRANCH", "main")
WORKFLOW = os.environ.get("CI_WORKFLOW", "CI")
DEPLOY_SCRIPT = Path(__file__).resolve().parent / "deploy.sh"
LOCK = threading.Lock()  # un seul déploiement à la fois


def run_deploy(sha: str) -> None:
    with LOCK:  # si un déploiement est en cours, on attend qu'il finisse
        subprocess.run(["bash", str(DEPLOY_SCRIPT), sha], check=False)


def decide(event: str, payload: dict) -> tuple[int, str, str | None]:
    """Décide quoi faire d'un événement. Renvoie (code HTTP, message, commit à déployer ou None)."""
    if event == "ping":
        return 200, "pong", None
    if event != "workflow_run":
        return 202, "événement ignoré", None

    run = payload.get("workflow_run") or {}
    if payload.get("action") != "completed":
        return 202, "CI pas encore terminée", None
    if run.get("name") != WORKFLOW or run.get("head_branch") != BRANCH or run.get("event") != "push":
        return 202, "autre workflow ou autre branche, ignoré", None
    if run.get("conclusion") != "success":
        return 202, f"CI en échec ({run.get('conclusion')}) : pas de déploiement", None

    sha = run.get("head_sha", "")
    if not re.fullmatch(r"[0-9a-f]{40}", sha):  # un commit git = 40 caractères hexadécimaux
        return 400, "commit invalide", None
    return 202, f"CI réussie : déploiement de {sha[:7]} lancé", sha


class Handler(BaseHTTPRequestHandler):
    # Coupe une connexion muette (robots) au bout de 15 s au lieu de l'attendre sans fin
    timeout = 15

    def _reply(self, code: int, msg: str) -> None:
        self.send_response(code)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(msg.encode())

    def do_POST(self) -> None:
        length = int(self.headers.get("Content-Length", 0))
        if length > 5_000_000:
            return self._reply(413, "trop gros")
        body = self.rfile.read(length)

        # Vérification de la signature : HMAC-SHA256 du corps avec le secret partagé.
        signature = self.headers.get("X-Hub-Signature-256", "")
        expected = "sha256=" + hmac.new(SECRET, body, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected):
            return self._reply(403, "signature invalide")

        try:
            payload = json.loads(body or b"{}")
        except json.JSONDecodeError:
            return self._reply(400, "JSON invalide")

        code, message, sha = decide(self.headers.get("X-GitHub-Event", ""), payload)
        print(message, flush=True)
        if sha:
            # Le déploiement tourne en arrière-plan : on répond tout de suite à GitHub (délai max 10 s).
            threading.Thread(target=run_deploy, args=(sha,), daemon=True).start()
        self._reply(code, message)

    def do_GET(self) -> None:
        self._reply(405, "POST uniquement")

    def log_message(self, fmt: str, *args) -> None:
        print(f"{self.address_string()} {fmt % args}", flush=True)


if __name__ == "__main__":
    print(f"Webhook portfolio en écoute sur le port {PORT} (branche {BRANCH}, workflow {WORKFLOW})", flush=True)
    # Une connexion par fil : une connexion bloquée n'empêche plus GitHub de passer
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
