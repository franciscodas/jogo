const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

/* ================= IMAGENS ================= */
const marioImg = new Image();
marioImg.src = "imagem/vick.png";

const enemyImg = new Image();
enemyImg.src = "imagem/void.png";

const bgImg = new Image();
bgImg.src = "imagem/cartoon.jpg";

const stoneImg = new Image();
stoneImg.src = "imagem/pedra.png";

/* ================= PLAYER ================= */
const player = {
  x: 50,
  y: 100,
  width: 55,
  height: 90,
  speed: 4,
  dy: 0,
  gravity: 0.8,
  jumpForce: -15,
  grounded: false
};

/* ================= CONTROLES ================= */
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

/* ================= PLATAFORMAS ================= */
/*
  y / height = HITBOX (parte sólida)
  drawOffsetY = parte visual extra da pedra
*/
const platforms = [
  { x: 0,   y: 390, width: 800, height: 40, drawOffsetY: 0 }, // chão
  { x: 150, y: 310, width: 120, height: 40, drawOffsetY: 20 },
  { x: 350, y: 240, width: 120, height: 40, drawOffsetY: 20 },
  { x: 550, y: 200, width: 120, height: 40, drawOffsetY: 20 }
];

/* ================= INIMIGOS ================= */
const enemies = [
  {
    x: 300,
    y: 380 - 35,
    width: 30,
    height: 35,
    speed: 1.5,
    direction: 1,
    alive: true
  },
  {
    x: 500,
    y: 380 - 35,
    width: 30,
    height: 35,
    speed: 1,
    direction: -1,
    alive: true
  }
];

/* ================= UPDATE ================= */
function update() {
  const prevY = player.y;

  // movimento
  if (keys["ArrowRight"]) player.x += player.speed;
  if (keys["ArrowLeft"]) player.x -= player.speed;

  // pulo
  if (keys[" "] && player.grounded) {
    player.dy = player.jumpForce;
    player.grounded = false;
  }

  // gravidade
  player.dy += player.gravity;
  player.y += player.dy;

  player.grounded = false;

  // colisão com plataformas (APENAS POR CIMA)
  platforms.forEach(p => {
    const isFalling = player.dy >= 0;

    const hit =
      player.x < p.x + p.width &&
      player.x + player.width > p.x &&
      prevY + player.height <= p.y &&
      player.y + player.height >= p.y &&
      isFalling;

    if (hit) {
      player.y = p.y - player.height;
      player.dy = 0;
      player.grounded = true;
    }
  });

  // movimento inimigos
  enemies.forEach(enemy => {
    if (!enemy.alive) return;

    enemy.x += enemy.speed * enemy.direction;

    if (enemy.x <= 0 || enemy.x + enemy.width >= canvas.width) {
      enemy.direction *= -1;
    }
  });

  // colisão jogador x inimigo
  enemies.forEach(enemy => {
    if (!enemy.alive) return;

    const hit =
      player.x < enemy.x + enemy.width &&
      player.x + player.width > enemy.x &&
      player.y < enemy.y + enemy.height &&
      player.y + player.height > enemy.y;

    if (hit) {
      // matou inimigo pulando
      if (player.dy > 0 && player.y + player.height - enemy.y < 15) {
        enemy.alive = false;
        player.dy = player.jumpForce / 2;
      } else {
        resetGame();
      }
    }
  });

  // limites da tela
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width)
    player.x = canvas.width - player.width;
}

/* ================= RESET ================= */
function resetGame() {
  player.x = 50;
  player.y = 100;
  player.dy = 0;

  enemies.forEach((enemy, i) => {
    enemy.alive = true;
    enemy.x = i === 0 ? 300 : 500;
  });
}

/* ================= DRAW ================= */
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // fundo
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

  // plataformas (pedras)
  platforms.forEach(p => {
    for (let x = 0; x < p.width; x += 40) {
      ctx.drawImage(
        stoneImg,
        p.x + x,
        p.y - p.drawOffsetY,
        40,
        p.height + p.drawOffsetY
      );
    }
  });

  // inimigos
  enemies.forEach(enemy => {
    if (enemy.alive) {
      ctx.drawImage(
        enemyImg,
        enemy.x,
        enemy.y,
        enemy.width,
        enemy.height
      );
    }
  });

  // jogador
  ctx.drawImage(
    marioImg,
    player.x,
    player.y,
    player.width,
    player.height
  );

  // DEBUG (ative se quiser ver hitbox)
  /*
  ctx.strokeStyle = "red";
  platforms.forEach(p => {
    ctx.strokeRect(p.x, p.y, p.width, p.height);
  });
  */
}

/* ================= LOOP ================= */
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
