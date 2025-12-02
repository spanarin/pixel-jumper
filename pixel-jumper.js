const canvas = document.getElementById("pixel-jumper");
const c = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// player and gravity
const gravity = 0.7;
const horizontalSpeed = 4;
const mripImage = new Image();
mripImage.src = "character.png";

class Player {
  constructor() {
    this.position = { x: 100, y: 100 };
    this.velocity = { x: 0, y: 0 };
    this.width = 40;
    this.height = 40;
    this.score = 0;
  }

  draw() {
    c.drawImage(
      mripImage,
      this.position.x,
      this.position.y,
      this.width,
      this.height
    );
  }
  update() {
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;
    this.draw();
    if (this.position.y + this.height + this.velocity.y <= canvas.height) {
      this.velocity.y += gravity;
    }
    if (this.position.x < 0) this.position.x = 0;
    if (this.position.x + this.width > canvas.width)
      this.position.x = canvas.width - player.width;
  }
}

function drawScore(player) {
  c.fillStyle = "white";
  c.font = "30px serif";
  c.fillText("Score: " + player.score.toString().padStart(4, "0"), 10, 30);
}

class Platform {
  constructor(x, y, width, height) {
    this.position = { x, y };
    this.width = width;
    this.height = height;
  }

  draw() {
    c.fillStyle = "green";
    c.fillRect(this.position.x, this.position.y, this.width, this.height);
  }
}

function collide(player, platform) {
  const offset = 0.7;
  const insideX =
    player.position.x + player.width * offset > platform.position.x &&
    player.position.x + player.width * (1 - offset) <
      platform.position.x + platform.width;
  const insideY =
    player.position.y + player.height <= platform.position.y &&
    player.position.y + player.height + player.velocity.y >=
      platform.position.y;
  return insideX && insideY;
}

class Coin {
  constructor(x, y, value = 100) {
    this.position = { x, y };
    this.radius = 15;
    this.value = value;

    this.collected = false;
    this.collectedTime = null;
  }
  draw() {
    if (this.collected) return;

    c.fillStyle = "gold";
    c.beginPath();
    c.arc(this.position.x, this.position.y, this.radius, 0, 2 * Math.PI);
    c.fill();
    c.fillStyle = "yellow";
    c.beginPath();
    c.arc(this.position.x, this.position.y, this.radius - 4, 0, 2 * Math.PI);
    c.fill();
    c.fillStyle = "gold";
    c.font = "12px serif";
    c.fillText(
      this.value,
      this.position.x - this.radius / 2 - 1,
      this.position.y + this.radius / 4
    );
  }
}

function circleRectCollision(circle, rect) {
  const distX = Math.abs(circle.position.x - rect.position.x - rect.width / 2);
  const distY = Math.abs(circle.position.y - rect.position.y - rect.height / 2);

  if (distX > rect.width / 2 + circle.radius) return false;
  if (distY > rect.height / 2 + circle.radius) return false;

  return true;
}

function drawFloatingText(text, x, y, alpha = 1) {
  c.globalAlpha = alpha;
  c.fillStyle = "gold";
  c.font = "20px Arial";
  c.fillText(text, x, y);
  c.globalAlpha = 1;
}

const player = new Player();
const platforms = [
  new Platform(0, canvas.height - 40, canvas.width, 40),
  new Platform(300, 400, 200, 20),
  new Platform(450, 300, 200, 20),
  new Platform(150, 500, 100, 20),
  new Platform(30, 600, 100, 20),
];
const coins = [new Coin(350, 360), new Coin(200, 460), new Coin(500, 260, 50)];

const keys = {
  right: false,
  left: false,
};

window.addEventListener("keydown", ({ key }) => {
  switch (key) {
    case "d":
      keys.right = true;
      break;
    case "ArrowRight":
      keys.right = true;
      break;
    case "a":
      keys.left = true;
      break;
    case "ArrowLeft":
      keys.left = true;
      break;
    case "w":
      player.velocity.y = -15;
      break;
    case "ArrowUp":
      player.velocity.y = -15;
    default:
      break;
  }
});

window.addEventListener("keyup", ({ key }) => {
  switch (key) {
    case "d":
      keys.right = false;
      break;
    case "ArrowRight":
      keys.right = false;
      break;
    case "a":
      keys.left = false;
      break;
    case "ArrowLeft":
      keys.left = false;
      break;
    default:
      break;
  }
});

function animate() {
  requestAnimationFrame(animate);
  c.clearRect(0, 0, canvas.width, canvas.height);
  drawScore(player);

  player.velocity.x = 0;
  if (keys.right) player.velocity.x = horizontalSpeed;
  if (keys.left) player.velocity.x = -horizontalSpeed;

  platforms.forEach((platform) => {
    platform.draw();

    if (collide(player, platform)) {
      player.velocity.y = 0;
    }
  });
  const now = Date.now();

  coins.forEach((coin, index) => {
    if (!coin.collected && circleRectCollision(coin, player)) {
      coin.collected = true;
      coin.collectedTime = now;
      player.score += coin.value;
    }

    if (coin.collected) {
      const timePassed = now - coin.collectedTime;
      drawFloatingText(
        `+${coin.value}`,
        coin.position.x,
        coin.position.y - timePassed * 0.05,
        1 - timePassed / 2000
      );

      if (timePassed > 2000) {
        coins.splice(index, 1);
      }
    } else coin.draw();
  });
  player.update();
}

animate();
