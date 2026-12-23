(() => {
  "use strict";

  const WIDTH = 480;
  const HEIGHT = 640;
  const GROUND_HEIGHT = 84;
  const BIRD_X = 138;
  const BIRD_RADIUS = 15;
  const PIPE_WIDTH = 66;
  const PIPE_GAP = 174;
  const PIPE_SPACING = 250;
  const GRAVITY = 0.42;
  const FLAP_VELOCITY = -7.3;

  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const overlay = document.querySelector("#overlay");
  const overlayIcon = document.querySelector("#overlay-icon");
  const overlayKicker = document.querySelector("#overlay-kicker");
  const overlayTitle = document.querySelector("#overlay-title");
  const overlayCopy = document.querySelector("#overlay-copy");
  const playButton = document.querySelector("#play-button");
  const scoreElement = document.querySelector("#score");
  const bestElement = document.querySelector("#best");

  let state = "ready";
  let birdY = HEIGHT * 0.43;
  let birdVelocity = 0;
  let pipes = [];
  let score = 0;
  let groundOffset = 0;
  let lastTime = 0;
  let spawnTimer = 0;
  let animationFrame = 0;
  let best = readBest();

  bestElement.textContent = String(best);

  function readBest() {
    try {
      return Number.parseInt(localStorage.getItem("sky-hop-best") || "0", 10) || 0;
    } catch {
      return 0;
    }
  }

  function saveBest() {
    try {
      localStorage.setItem("sky-hop-best", String(best));
    } catch {
      // The current game remains playable when browser storage is unavailable.
    }
  }

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * ratio;
    canvas.height = HEIGHT * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function showOverlay(mode) {
    overlay.classList.remove("is-hidden");
    if (mode === "over") {
      overlayIcon.textContent = "💫";
      overlayKicker.textContent = "NICE TRY!";
      overlayTitle.textContent = "Flight over";
      overlayCopy.textContent = `You scored ${score}. Ready for another go?`;
      playButton.textContent = "Play again";
    } else {
      overlayIcon.textContent = "🐤";
      overlayKicker.textContent = "READY, BIRD?";
      overlayTitle.textContent = "Let’s fly!";
      overlayCopy.textContent = "Tap, click, or press space to flap through the pipes.";
      playButton.textContent = "Start flying";
    }
  }

  function hideOverlay() {
    overlay.classList.add("is-hidden");
  }

  function startGame() {
    state = "playing";
    birdY = HEIGHT * 0.43;
    birdVelocity = 0;
    pipes = [];
    score = 0;
    spawnTimer = 0;
    scoreElement.textContent = "0";
    lastTime = performance.now();
    hideOverlay();
    flap();
    cancelAnimationFrame(animationFrame);
    animationFrame = requestAnimationFrame(loop);
  }

  function flap() {
    birdVelocity = FLAP_VELOCITY;
  }

  function handleInput(event) {
    if (event.type === "keydown") {
      if (event.code !== "Space" && event.code !== "ArrowUp") return;
      event.preventDefault();
    }
    if (state === "ready" || state === "over") {
      startGame();
    } else if (state === "playing") {
      flap();
    }
  }

  function createPipe() {
    const margin = 72;
    const topHeight = margin + Math.random() * (HEIGHT - GROUND_HEIGHT - PIPE_GAP - margin * 2);
    pipes.push({ x: WIDTH + 8, top: topHeight, scored: false });
  }

  function endGame() {
    if (state !== "playing") return;
    state = "over";
    if (score > best) {
      best = score;
      bestElement.textContent = String(best);
      saveBest();
    }
    showOverlay("over");
    draw();
  }

  function update(delta) {
    const step = delta / 16.67;
    birdVelocity += GRAVITY * step;
    birdY += birdVelocity * step;

    spawnTimer += delta;
    if (spawnTimer >= 1450) {
      spawnTimer -= 1450;
      createPipe();
    }

    const speed = 2.65 * step;
    groundOffset = (groundOffset + speed) % 40;
    pipes = pipes.filter((pipe) => pipe.x + PIPE_WIDTH > -8);

    for (const pipe of pipes) {
      pipe.x -= speed;
      if (!pipe.scored && pipe.x + PIPE_WIDTH < BIRD_X) {
        pipe.scored = true;
        score += 1;
        scoreElement.textContent = String(score);
      }

      const birdLeft = BIRD_X - BIRD_RADIUS + 3;
      const birdRight = BIRD_X + BIRD_RADIUS - 3;
      const birdTop = birdY - BIRD_RADIUS + 3;
      const birdBottom = birdY + BIRD_RADIUS - 3;
      const overlapsPipe = birdRight > pipe.x && birdLeft < pipe.x + PIPE_WIDTH;
      if (overlapsPipe && (birdTop < pipe.top || birdBottom > pipe.top + PIPE_GAP)) {
        endGame();
        return;
      }
    }

    if (birdY - BIRD_RADIUS < 0 || birdY + BIRD_RADIUS > HEIGHT - GROUND_HEIGHT) {
      endGame();
    }
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#83d7f6");
    sky.addColorStop(1, "#d4f4ff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "rgba(255, 255, 255, .72)";
    drawCloud(66, 122, 1);
    drawCloud(347, 193, .78);
    drawCloud(220, 75, .58);

    ctx.fillStyle = "#b5e9d2";
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT - GROUND_HEIGHT - 32);
    ctx.quadraticCurveTo(95, 424, 188, HEIGHT - GROUND_HEIGHT - 20);
    ctx.quadraticCurveTo(310, 426, 480, HEIGHT - GROUND_HEIGHT - 31);
    ctx.lineTo(480, HEIGHT - GROUND_HEIGHT);
    ctx.lineTo(0, HEIGHT - GROUND_HEIGHT);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#9cddc1";
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT - GROUND_HEIGHT - 12);
    ctx.quadraticCurveTo(122, 483, 241, HEIGHT - GROUND_HEIGHT - 18);
    ctx.quadraticCurveTo(359, 480, 480, HEIGHT - GROUND_HEIGHT - 8);
    ctx.lineTo(480, HEIGHT - GROUND_HEIGHT);
    ctx.lineTo(0, HEIGHT - GROUND_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  function drawCloud(x, y, scale) {
    ctx.beginPath();
    ctx.ellipse(x, y, 35 * scale, 13 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 15 * scale, y - 7 * scale, 16 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 5 * scale, y - 12 * scale, 19 * scale, 20 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 23 * scale, y - 4 * scale, 16 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPipe(pipe) {
    const bottomY = pipe.top + PIPE_GAP;
    const groundY = HEIGHT - GROUND_HEIGHT;
    const gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
    gradient.addColorStop(0, "#49b76d");
    gradient.addColorStop(.24, "#83df82");
    gradient.addColorStop(.55, "#61ca73");
    gradient.addColorStop(1, "#38a85f");
    ctx.fillStyle = gradient;
    ctx.strokeStyle = "#2b9953";
    ctx.lineWidth = 3;

    ctx.fillRect(pipe.x + 5, 0, PIPE_WIDTH - 10, pipe.top - 22);
    ctx.strokeRect(pipe.x + 5, -2, PIPE_WIDTH - 10, pipe.top - 20);
    ctx.fillRect(pipe.x, pipe.top - 24, PIPE_WIDTH, 24);
    ctx.strokeRect(pipe.x, pipe.top - 24, PIPE_WIDTH, 24);

    ctx.fillRect(pipe.x + 5, bottomY + 22, PIPE_WIDTH - 10, groundY - bottomY - 22);
    ctx.strokeRect(pipe.x + 5, bottomY + 22, PIPE_WIDTH - 10, groundY - bottomY - 20);
    ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, 24);
    ctx.strokeRect(pipe.x, bottomY, PIPE_WIDTH, 24);

    ctx.fillStyle = "rgba(255, 255, 255, .2)";
    ctx.fillRect(pipe.x + 12, 0, 7, Math.max(0, pipe.top - 26));
    ctx.fillRect(pipe.x + 12, bottomY + 28, 7, Math.max(0, groundY - bottomY - 28));
  }

  function drawBird() {
    const angle = state === "playing" ? Math.min(.55, Math.max(-.45, birdVelocity * .055)) : Math.sin(performance.now() / 230) * .06;
    ctx.save();
    ctx.translate(BIRD_X, birdY);
    ctx.rotate(angle);

    ctx.fillStyle = "rgba(54, 105, 130, .14)";
    ctx.beginPath();
    ctx.ellipse(1, 4, BIRD_RADIUS + 2, BIRD_RADIUS - 1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffd44d";
    ctx.strokeStyle = "#e7a72b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, BIRD_RADIUS, BIRD_RADIUS - 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f4b735";
    ctx.beginPath();
    ctx.ellipse(-5, 5 + Math.sin(performance.now() / 75) * 2, 8, 5, -.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(7, -5, 5.2, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#243d55";
    ctx.beginPath();
    ctx.arc(9, -5, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff8c4c";
    ctx.beginPath();
    ctx.moveTo(12, 1);
    ctx.lineTo(25, 4);
    ctx.lineTo(12, 8);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawGround() {
    const groundY = HEIGHT - GROUND_HEIGHT;
    ctx.fillStyle = "#8bd66e";
    ctx.fillRect(0, groundY, WIDTH, 13);
    ctx.fillStyle = "#67bf63";
    ctx.fillRect(0, groundY + 10, WIDTH, 5);
    ctx.fillStyle = "#f3d9a1";
    ctx.fillRect(0, groundY + 15, WIDTH, GROUND_HEIGHT - 15);
    ctx.fillStyle = "#e8c986";
    for (let x = -groundOffset; x < WIDTH + 40; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, groundY + 15);
      ctx.lineTo(x + 17, groundY + 15);
      ctx.lineTo(x + 40, HEIGHT);
      ctx.lineTo(x + 23, HEIGHT);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.32)";
    ctx.fillRect(0, groundY + 17, WIDTH, 3);
  }

  function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBackground();
    for (const pipe of pipes) drawPipe(pipe);
    drawBird();
    drawGround();
  }

  function loop(now) {
    if (state !== "playing") return;
    const delta = Math.min(now - lastTime, 40);
    lastTime = now;
    update(delta);
    draw();
    if (state === "playing") animationFrame = requestAnimationFrame(loop);
  }

  playButton.addEventListener("click", startGame);
  canvas.addEventListener("pointerdown", handleInput);
  window.addEventListener("keydown", handleInput);
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  showOverlay("ready");
})();
