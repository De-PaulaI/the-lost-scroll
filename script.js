
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const forestImage = new Image();

// Imagem da arena do Guardião
const templeImage = new Image();
templeImage.src = "assets/arena/templo.png";

forestImage.src = "assets/mapa/floresta.png"

// Animação do Guardião
const bossIdleImage = new Image();
bossIdleImage.src = "assets/monstros/guardiao_idle.png";

// Animação de ataque do Guardião
const bossAttackImage = new Image();
bossAttackImage.src = "assets/monstros/guardiao_attack.png";

let bossAttacking = false;
let bossAttackFrame = 0;
let bossAttackAnimationTimer = 0;

let bossFrame = 0;
let bossFrameTimer = 0;

// Spritesheet animada do Void
const voidSpriteSheet = new Image();
voidSpriteSheet.src = "assets/personagem/void_spritesheet.png";

// Controle das animações do Void
let spriteFrame = 0;
let spriteTimer = 0;

const spriteFrameWidth = 256;
const spriteFrameHeight = 384;
const spriteFrameSpeed = 10;

// Controle do ataque
let attackActive = false;
let attackTimer = 0;
let attackCooldown = 0;

// Tamanho do mundo
const world = {
    width: 1592,
    height: 988,
};

// Controla se Void está na arena
let inArena = false;

// Colisões das árvores e pedras
const obstacles = [
    // Troncos das árvores
    { x: 45, y: 100, width: 130, height: 190 },
    { x: 1060, y: 30, width: 140, height: 180 },
    { x: 1370, y: 150, width: 140, height: 180 },
    { x: 0, y: 700, width: 100, height: 180 },
    { x: 1370, y: 700, width: 150, height: 190 },

    // Pedras
    { x: 420, y: 25, width: 150, height: 140 },
    { x: 320, y: 410, width: 140, height: 110 },
    { x: 1190, y: 275, width: 140, height: 90 },
    { x: 200, y: 690, width: 180, height: 120 },
    { x: 980, y: 720, width: 130, height: 100 }
];

// Câmera
const camera = {
    x: 0,
    y: 0
};

// Estado do baú
let chestOpened = false;
let chestMessageTime = 0;

// Configurações do jogador
const player = {
    x: 760,
    y: 500,
    width: 70,
    height:80,
    speed: 1,
    moving: false,
    direction: "down",
};

// Entrada secreta do templo
const templeEntrance = {
    x: 0,
    y: 410,
    width: 8,
    height: 70
};

// Posição do Guardião
const boss = {
    x: 746,
    y: 350,
    width: 100,
    height: 130,
    speed: 0.7,
    health: 500,
    active: true
    
};

// Controle do ataque do Guardião
let bossAttackTimer = 0;
let bossAttackCooldown = 180;
let playerHealth = 100;

// Teclas pressionadas
const keys = {};

// Detecta as teclas
document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    keys[key] = true;

    if (key === "e" && !inArena) {
    const distanceX = Math.abs(
        (player.x + player.width / 2) -
        (templeEntrance.x + templeEntrance.width / 2)
    );

    const distanceY = Math.abs(
        (player.y + player.height / 2) -
        (templeEntrance.y + templeEntrance.height / 2)
    );

    if (distanceX < 100 && distanceY < 100) {
    inArena = true;

    bossMusic.currentTime = 0;

bossMusic.play().catch(() => {
    console.log("Não foi possível iniciar a música da batalha.");
});

    player.x = 760;
    player.y = 800;

    camera.x = 0;
    camera.y = 0;
}
}

    if (event.code === "Space" && !event.repeat && attackCooldown <= 0) {
    attackActive = true;
    attackTimer = 12;
    attackCooldown = 30;

    // Causa dano ao Guardião
if (inArena && boss.active) {
    const distanceX = Math.abs(
        (player.x + player.width / 2) -
        (boss.x + boss.width / 2)
    );

    const distanceY = Math.abs(
        (player.y + player.height / 2) -
        (boss.y + boss.height / 2)
    );

    if (distanceX < 110 && distanceY < 130) {
        boss.health -= 10;

        if (boss.health <= 0) {
            boss.health = 0;
            boss.active = false;
            bossAttacking = false;

            bossMusic.pause();
            bossMusic.currentTime = 0;

            intro.active = false;
            startEnding();
        }
    }
}
}

    if (key === "e" && !chestOpened) {
        const distanceX = Math.abs((player.x + player.width / 2) - 1716);
        const distanceY = Math.abs((player.y + player.height / 2) - 1142);

        if (distanceX < 65 && distanceY < 65) {
            chestOpened = true;
            chestMessageTime = 300;
        }
    }
});

document.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    for (const key in keys) {
        keys[key] = false;
    }
});

// Verifica se Void pode ocupar uma posição
function canMove(newX, newY) {
    const nextPosition = {
        x: newX,
        y: newY,
        width: player.width,
        height: player.height
    };

    // Limites do mapa
    if (
        newX < 0 ||
        newY < 0 ||
        newX + player.width > world.width ||
        newY + player.height > world.height
    ) {
        return false;
    }

    // Verifica colisão com árvores e pedras
for (const obstacle of obstacles) {
    if (
        nextPosition.x < obstacle.x + obstacle.width &&
        nextPosition.x + nextPosition.width > obstacle.x &&
        nextPosition.y < obstacle.y + obstacle.height &&
        nextPosition.y + nextPosition.height > obstacle.y
    ) {
        return false;
    }
}

    return true;
}

// Movimentação do jogador
function update() {

    // Animação idle do Guardião
if (inArena && boss.active) {
    bossFrameTimer++;

    if (bossFrameTimer >= 65) {
        bossFrame++;
        bossFrame %= 3;
        bossFrameTimer = 0;
    }
}

// Animação de ataque do Guardião
if (bossAttacking) {
    bossAttackAnimationTimer++;

    if (bossAttackAnimationTimer >= 20) {
        bossAttackFrame++;
        bossAttackAnimationTimer = 0;

        if (bossAttackFrame >= 4) {
            bossAttackFrame = 0;
            bossAttacking = false;
        }
    }
}

    if (chestMessageTime > 0) {
    chestMessageTime--;
}

if (attackTimer > 0) {
    attackTimer--;
} else {
    attackActive = false;
}

if (attackCooldown > 0) {
    attackCooldown--;
}

        player.moving =
        keys["arrowup"] || keys["w"] ||
        keys["arrowdown"] || keys["s"] ||
        keys["arrowleft"] || keys["a"] ||
        keys["arrowright"] || keys["d"];

    let newX = player.x;
    let newY = player.y;

    
if (keys["arrowup"] || keys["w"]) {
    newY -= player.speed;
    player.direction = "up";
}

if (keys["arrowdown"] || keys["s"]) {
    newY += player.speed;
    player.direction = "down";
}

if (keys["arrowleft"] || keys["a"]) {
    newX -= player.speed;
    player.direction = "left";
}

if (keys["arrowright"] || keys["d"]) {
    newX += player.speed;
    player.direction = "right";
}

    // Permite movimentar nos dois eixos
    if (canMove(newX, player.y)) {
        player.x = newX;
    }

    if (canMove(player.x, newY)) {
        player.y = newY;
    }

    // Atualização da animação
if (player.moving) {
    spriteTimer++;

    if (spriteTimer >= spriteFrameSpeed) {
        spriteTimer = 0;
        spriteFrame = (spriteFrame + 1) % 4;
    }
} else {
    spriteFrame = 0;
    spriteTimer = 0;
}

// Movimento do Guardião em direção ao Void
if (inArena && boss.active) {
    const dx = player.x - boss.x;
    const dy = player.y - boss.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 35) {
        boss.x += (dx / distance) * boss.speed;
        boss.y += (dy / distance) * boss.speed;
    }
}

// Ataque do Guardião
if (inArena && boss.active) {
    const distanceX = Math.abs(
        (player.x + player.width / 2) -
        (boss.x + boss.width / 2)
    );

    const distanceY = Math.abs(
        (player.y + player.height / 2) -
        (boss.y + boss.height / 2)
    );

    if (distanceX < 90 && distanceY < 100) {
        bossAttackTimer++;

        if (bossAttackTimer >= bossAttackCooldown) {
            bossAttacking = true;
            bossAttackFrame = 0;
            bossAttackAnimationTimer = 0;
            playerHealth -= 10;

        if (playerHealth <= 0) {
    playerHealth = 0;

    bossMusic.pause();
    bossMusic.currentTime = 0;

    document.getElementById("game-over").style.display = "flex";
    inArena = false;
}

            document.getElementById("health-text").textContent =
    playerHealth + " / 100";

document.getElementById("health-fill").style.width =
    playerHealth + "%";

            bossAttackTimer = 0;
        }
    } else {
        bossAttackTimer = 0;
    }
}

}

function updateCamera() {
    // Centraliza a câmera no Void
    camera.x = player.x + player.width / 2 - canvas.width / 2;
    camera.y = player.y + player.height / 2 - canvas.height / 2;

    // Impede a câmera de sair do mundo
    camera.x = Math.max(0, Math.min(camera.x, world.width - canvas.width));
    camera.y = Math.max(0, Math.min(camera.y, world.height - canvas.height));
}

// Desenha Void
function drawChest() {
    const x = 1700;
    const y = 1130;

    // Sombra
    ctx.fillStyle = "#263c24";
    ctx.fillRect(x - 3, y + 20, 38, 7);

    // Corpo do baú
    ctx.fillStyle = "#68401f";
    ctx.fillRect(x, y + 7, 32, 17);

    // Tampa
    ctx.fillStyle = "#965b2c";

    if (chestOpened) {
        // Baú aberto
        ctx.fillRect(x, y - 5, 32, 7);
    } else {
        // Baú fechado
        ctx.fillRect(x, y, 32, 10);
    }

    // Detalhes dourados
    ctx.fillStyle = "#d1a34a";
    ctx.fillRect(x + 13, y + 7, 6, 14);
    ctx.fillRect(x + 2, y + 3, 28, 3);

    // Fechadura
    if (!chestOpened) {
        ctx.fillStyle = "#f0c65b";
        ctx.fillRect(x + 14, y + 11, 4, 5);
    }
}

function drawChestMessage() {
    if (chestMessageTime > 0) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(180, 190, 440, 100);

        ctx.fillStyle = "#d1a34a";
        ctx.font = "20px Georgia";
        ctx.textAlign = "center";

        ctx.fillText("Você encontrou um pergaminho antigo!", 400, 235);

        ctx.fillStyle = "#ffffff";
        ctx.font = "14px Georgia";
        ctx.fillText("O destino da floresta começa a mudar...", 400, 265);
    }
}


function drawPlayer() {
    if (!voidSpriteSheet.complete || voidSpriteSheet.naturalWidth === 0) {
        return;
    }

    if (attackActive) {
    ctx.save();

    ctx.fillStyle = "rgba(180, 0, 30, 0.45)";
    ctx.shadowColor = "#ff0033";
    ctx.shadowBlur = 25;

    ctx.beginPath();
    ctx.arc(
        player.x + player.width / 2,
        player.y + player.height / 2,
        35,
        0,
        Math.PI * 2
    );

    ctx.fill();
    ctx.restore();
}

if (attackActive) {
    ctx.save();

    ctx.strokeStyle = "#ff1744";
    ctx.lineWidth = 5;
    ctx.shadowColor = "#ff0033";
    ctx.shadowBlur = 20;
    ctx.lineCap = "round";

    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;

    ctx.beginPath();

    if (player.direction === "right") {
        ctx.arc(centerX + 15, centerY, 25, -Math.PI / 2, Math.PI / 2);
    } else if (player.direction === "left") {
        ctx.arc(centerX - 15, centerY, 25, Math.PI / 2, Math.PI * 1.5);
    } else if (player.direction === "up") {
        ctx.arc(centerX, centerY - 15, 25, Math.PI, Math.PI * 2);
    } else {
        ctx.arc(centerX, centerY + 15, 25, 0, Math.PI);
    }

    ctx.stroke();
    ctx.restore();
}

    let row = 0;

    if (player.moving) {
        if (player.direction === "down") row = 1;
        if (player.direction === "up") row = 2;
        if (player.direction === "left" || player.direction === "right") row = 3;
    } else {
        if (player.direction === "up") row = 2;
        if (player.direction === "left" || player.direction === "right") row = 3;
    }

    const sx = spriteFrame * spriteFrameWidth;
    const sy = row * spriteFrameHeight;

    if (player.direction === "left") {
        ctx.save();

        ctx.translate(player.x + player.width, player.y);
        ctx.scale(-1, 1);

        ctx.drawImage(
            voidSpriteSheet,
            sx, sy,
            spriteFrameWidth, spriteFrameHeight,
            0, 0,
            player.width, player.height
        );

        ctx.restore();
    } else {
        ctx.drawImage(
            voidSpriteSheet,
            sx, sy,
            spriteFrameWidth, spriteFrameHeight,
            player.x, player.y,
            player.width, player.height
        );
    }
}


// Desenha tudo
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();

    // Desloca o cenário de acordo com a câmera
    ctx.translate(-camera.x, -camera.y);

    const currentMapImage = inArena ? templeImage : forestImage;

if (currentMapImage.complete && currentMapImage.naturalWidth > 0) {
    ctx.drawImage(currentMapImage, 0, 0, world.width, world.height);
}
    drawChest();

if (inArena && boss.active) {

    if (bossAttacking && bossAttackImage.complete) {
        ctx.drawImage(
            bossAttackImage,
            bossAttackFrame * 543,
            0,
            543,
            724,
            boss.x,
            boss.y,
            boss.width,
            boss.height
        );

    } else if (bossIdleImage.complete) {
        ctx.drawImage(
            bossIdleImage,
            bossFrame * 180,
            0,
            180,
            240,
            boss.x,
            boss.y,
            boss.width,
            boss.height
        );
    }
}

drawTempleEntrance();
drawPlayer();

    ctx.restore();
    drawBossHealthBar();
    drawChestMessage();
}

// Loop principal do jogo
function gameLoop() {
    update();
    updateCamera();
    draw();
    requestAnimationFrame(gameLoop);
}

// Inicia o jogo
gameLoop();

document.getElementById("new-game").addEventListener("click", () => {
    const titleScreen = document.getElementById("title-screen");

    titleScreen.classList.add("fade-out");

    setTimeout(() => {
        titleScreen.style.display = "none";
        startIntro();
    }, 1200);
});

// PARTÍCULAS DA TELA DE TÍTULO

const particleCanvas = document.getElementById("title-particles");
const particleCtx = particleCanvas.getContext("2d");

function resizeParticleCanvas() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
}

resizeParticleCanvas();

window.addEventListener("resize", resizeParticleCanvas);

const particles = [];

for (let i = 0; i < 45; i++) {
    particles.push({
        x: Math.random() * particleCanvas.width,
        y: Math.random() * particleCanvas.height,
        size: Math.random() * 2 + 1,
        speedY: Math.random() * 0.4 + 0.1,
        opacity: Math.random() * 0.5 + 0.2
    });
}

function animateParticles() {
    particleCtx.clearRect(
        0,
        0,
        particleCanvas.width,
        particleCanvas.height
    );

    particles.forEach(particle => {
        particle.y -= particle.speedY;

        if (particle.y < -10) {
            particle.y = particleCanvas.height + 10;
            particle.x = Math.random() * particleCanvas.width;
        }

        particleCtx.beginPath();

        particleCtx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        particleCtx.fillStyle =
    `rgba(190, 45, 60, ${particle.opacity})`;

particleCtx.shadowBlur = 12;
particleCtx.shadowColor = "#a52a35";

        particleCtx.fill();
    });

    requestAnimationFrame(animateParticles);
}

animateParticles();

// Desenha a entrada secreta do templo
function drawTempleEntrance() {
    if (inArena) return;

    const x = templeEntrance.x;
    const y = templeEntrance.y;

    ctx.save();

    ctx.fillStyle = "rgba(150, 0, 30, 0.35)";
    ctx.shadowColor = "#ff0033";
    ctx.shadowBlur = 25;

    ctx.fillRect(x, y, templeEntrance.width, templeEntrance.height);

    ctx.strokeStyle = "#8b001e";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, templeEntrance.width, templeEntrance.height);

    ctx.restore();
}

// Barra de vida do Guardião
function drawBossHealthBar() {
    if (!inArena || !boss.active) return;

    const barWidth = 400;
    const barHeight = 22;
    const x = (canvas.width - barWidth) / 2;
    const y = 35;

    ctx.save();

    // Fundo
    ctx.fillStyle = "#222";
    ctx.fillRect(x, y, barWidth, barHeight);

    // Vida atual
    ctx.fillStyle = "#c00030";
    ctx.fillRect(
        x,
        y,
        barWidth * (boss.health / 500),
        barHeight
    );

    // Borda
    ctx.strokeStyle = "#494949";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, barWidth, barHeight);

    // Nome
    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GUARDIÃO", canvas.width / 2, y - 8);

    ctx.restore();
}

document.getElementById("retry-button").addEventListener("click", () => {
    document.getElementById("game-over").style.display = "none";

    playerHealth = 100;
    boss.health = 500;
    boss.active = true;

    bossAttackTimer = 0;
    inArena = true;

    bossMusic.currentTime = 0;

bossMusic.play().catch(() => {
    console.log("Não foi possível iniciar a música da batalha.");
});

    player.x = 760;
    player.y = 800;

    camera.x = 0;
    camera.y = 0;

    document.getElementById("health-text").textContent = "100 / 100";
    document.getElementById("health-fill").style.width = "100%";
});