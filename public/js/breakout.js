/*
 * breakout.js — Le casse-briques de la page 404.
 *
 * Les briques dessinent « 404 » avec une police de 5 × 7 cases.
 * On joue à la souris, au doigt ou avec les flèches ; Espace (ou un clic) lance la balle.
 */
const canvas = document.querySelector("#breakout");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const scoreEl = document.querySelector("[data-score]");
  const livesEl = document.querySelector("[data-lives]");

  // Chiffres en 5 × 7 : « 1 » = une brique.
  const DIGITS = {
    4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    0: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  };
  const COLS = 17; // 5 + 1 + 5 + 1 + 5
  const BW = 34, BH = 18, GAP = 5;
  const OX = (W - (COLS * (BW + GAP) - GAP)) / 2;
  const OY = 40;
  // Dégradé de couleurs de gauche à droite : turquoise → or → rouge (les couleurs de Colore Studio).
  const COLORS = ["#2EE6C5", "#5FE0B0", "#9AD98F", "#D6C46A", "#F2B544", "#F59A48", "#EE6B4C", "#E2364F"];

  let bricks = [];
  function buildBricks() {
    bricks = [];
    ["4", "0", "4"].forEach((d, n) => {
      DIGITS[d].forEach((row, r) => {
        [...row].forEach((cell, c) => {
          if (cell !== "1") return;
          const col = n * 6 + c;
          bricks.push({ x: OX + col * (BW + GAP), y: OY + r * (BH + GAP), alive: true,
            color: COLORS[Math.floor((col / (COLS - 1)) * (COLORS.length - 1))] });
        });
      });
    });
  }

  const paddle = { w: 110, h: 12, x: W / 2 - 55, y: H - 30 };
  const ball = { x: W / 2, y: H - 44, r: 7, dx: 0, dy: 0, trail: [] };
  // Sur un écran tactile, on parle de toucher l'écran plutôt que de la touche Espace.
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const launchText = touch ? "Touchez pour lancer" : "Espace ou clic pour lancer";
  let launched = false, score = 0, lives = 3, message = launchText, keys = {};

  function resetBall() {
    launched = false;
    ball.x = paddle.x + paddle.w / 2;
    ball.y = paddle.y - ball.r - 2;
    ball.dx = 0; ball.dy = 0; ball.trail = [];
  }
  function launch() {
    if (launched) return;
    if (lives <= 0 || bricks.every((b) => !b.alive)) { // partie finie : on recommence
      buildBricks(); score = 0; lives = 3;
    }
    launched = true; message = "";
    ball.dx = 4.2 * (Math.random() < 0.5 ? -1 : 1);
    ball.dy = -5;
  }
  function updateHud() {
    if (scoreEl) scoreEl.textContent = String(score).padStart(4, "0");
    if (livesEl) livesEl.textContent = "♥".repeat(Math.max(lives, 0)) || "—";
  }

  // --- Commandes ---
  function moveTo(clientX) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    paddle.x = Math.min(Math.max(x - paddle.w / 2, 0), W - paddle.w);
  }
  canvas.addEventListener("pointermove", (e) => moveTo(e.clientX));
  canvas.addEventListener("pointerdown", (e) => { moveTo(e.clientX); launch(); });
  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key) && document.activeElement === document.body) e.preventDefault();
    keys[e.key] = true;
    if (e.key === " ") launch();
  });
  window.addEventListener("keyup", (e) => { keys[e.key] = false; });

  // --- Logique ---
  function step() {
    if (keys.ArrowLeft) paddle.x = Math.max(0, paddle.x - 8);
    if (keys.ArrowRight) paddle.x = Math.min(W - paddle.w, paddle.x + 8);
    if (!launched) { ball.x = paddle.x + paddle.w / 2; ball.y = paddle.y - ball.r - 2; return; }

    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 8) ball.trail.shift();
    ball.x += ball.dx; ball.y += ball.dy;

    if (ball.x < ball.r || ball.x > W - ball.r) { ball.dx *= -1; ball.x = Math.min(Math.max(ball.x, ball.r), W - ball.r); }
    if (ball.y < ball.r) { ball.dy = Math.abs(ball.dy); }

    // Raquette : l'angle de rebond dépend de l'endroit touché.
    if (ball.dy > 0 && ball.y + ball.r >= paddle.y && ball.y + ball.r <= paddle.y + paddle.h + 6 &&
        ball.x >= paddle.x - ball.r && ball.x <= paddle.x + paddle.w + ball.r) {
      const hit = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      const speed = Math.min(Math.hypot(ball.dx, ball.dy) + 0.08, 9);
      ball.dx = speed * Math.sin(hit * 1.05);
      ball.dy = -Math.abs(speed * Math.cos(hit * 1.05));
    }

    for (const b of bricks) {
      if (!b.alive) continue;
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + BW && ball.y + ball.r > b.y && ball.y - ball.r < b.y + BH) {
        b.alive = false; score += 10;
        // Rebond sur le côté le plus proche.
        const overlapX = Math.min(ball.x + ball.r - b.x, b.x + BW - (ball.x - ball.r));
        const overlapY = Math.min(ball.y + ball.r - b.y, b.y + BH - (ball.y - ball.r));
        if (overlapX < overlapY) ball.dx *= -1; else ball.dy *= -1;
        break;
      }
    }

    if (ball.y > H + ball.r) {
      lives -= 1;
      message = lives > 0 ? `Encore un essai · ${launchText}` : (touch ? "Game over · touchez pour rejouer" : "Game over · Espace pour rejouer");
      resetBall();
    }
    if (bricks.every((b) => !b.alive)) { message = touch ? "Bravo ! Touchez pour rejouer" : "Bravo, 404 vaincu ! Espace pour rejouer"; resetBall(); }
    updateHud();
  }

  // --- Dessin ---
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const b of bricks) {
      if (!b.alive) continue;
      ctx.shadowColor = b.color; ctx.shadowBlur = 10;
      ctx.fillStyle = b.color;
      roundRect(b.x, b.y, BW, BH, 4);
    }
    ctx.shadowBlur = 0;
    // traînée de la balle
    ball.trail.forEach((p, i) => {
      ctx.fillStyle = `rgba(255, 210, 122, ${(i + 1) / 20})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, ball.r * ((i + 1) / ball.trail.length), 0, Math.PI * 2); ctx.fill();
    });
    ctx.shadowColor = "#FFD27A"; ctx.shadowBlur = 16;
    ctx.fillStyle = "#FBF3E4";
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    // raquette en dégradé or → rouge
    const grad = ctx.createLinearGradient(paddle.x, 0, paddle.x + paddle.w, 0);
    grad.addColorStop(0, "#FFD27A"); grad.addColorStop(1, "#E2364F");
    ctx.shadowColor = "#F2B544"; ctx.shadowBlur = 14;
    ctx.fillStyle = grad;
    roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 6);
    ctx.shadowBlur = 0;
    if (message) {
      ctx.fillStyle = "#FBF3E4";
      // Le jeu est dessiné en 760 px de large puis réduit à la taille de l'écran :
      // on grossit le texte d'autant pour qu'il reste lisible (environ 14 px à l'écran) sur téléphone.
      const shown = canvas.getBoundingClientRect().width || W;
      const size = Math.min(Math.max(18, (14 * W) / shown), 40);
      let px = Math.round(size);
      ctx.font = `600 ${px}px 'JetBrains Mono', Consolas, monospace`;
      while (px > 12 && ctx.measureText(message).width > W - 40) { // le texte doit tenir dans l'écran
        px -= 1;
        ctx.font = `600 ${px}px 'JetBrains Mono', Consolas, monospace`;
      }
      ctx.textAlign = "center";
      ctx.fillText(message, W / 2, H - 70);
    }
  }

  function loop() { step(); draw(); requestAnimationFrame(loop); }
  buildBricks(); resetBall(); updateHud(); loop();
}
