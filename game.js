const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-button');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-button');
const startHighScoreEl = document.getElementById('start-high-score');
const endHighScoreEl = document.getElementById('end-high-score');
const newHighScoreMessage = document.getElementById('new-high-score-message');


canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let gameOver = false;
let score = 0;
let highScore = localStorage.getItem('spaceShooterHighScore') || 0;
startHighScoreEl.textContent = highScore;

// --- 난이도 설정 ---
const difficultySettings = {
    easy: { enemySpeed: 1.5, enemySpawnTimer: 1500 },
    normal: { enemySpeed: 2, enemySpawnTimer: 1000 },
    hard: { enemySpeed: 3, enemySpawnTimer: 700 }
};

let enemySpeed = 2;
let enemySpawnTimer = 1000;

// ----------------- 배경 (별) -----------------
const stars = [];
const numStars = 300;
for (let i = 0; i < numStars; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 1.5 + 0.5
    });
}

function drawStars() {
    ctx.fillStyle = 'white';
    for (const star of stars) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size / 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

function updateStars() {
    for (const star of stars) {
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    }
}

// ----------------- 이미지 로드 -----------------
const playerImg = new Image();
playerImg.src = 'assets/player.png';

const enemyImg = new Image();
enemyImg.src = 'assets/enemy.png';

const heartImg = new Image();
heartImg.src = 'assets/heart.png';

let assetsLoaded = 0;
const totalAssets = 3; // 로드할 총 에셋 수
let enemySpawnInterval;

function onAssetLoad() {
    assetsLoaded++;
    // 모든 에셋이 로드되면 난이도 버튼 활성화 (지금은 특별한 처리가 필요 없음)
}

playerImg.onload = onAssetLoad;
enemyImg.onload = onAssetLoad;
heartImg.onload = onAssetLoad;

// ----------------- 게임 시작 함수 -----------------
function startGame() {
    // 선택된 난이도 값 가져오기
    const selectedDifficulty = document.querySelector('input[name="difficulty"]:checked').value;

    // 난이도 설정 적용
    enemySpeed = difficultySettings[selectedDifficulty].enemySpeed;
    enemySpawnTimer = difficultySettings[selectedDifficulty].enemySpawnTimer;

    // 메뉴 숨기기
    startScreen.classList.add('hidden');

    // 게임 루프 및 적 생성 시작
    enemySpawnInterval = setInterval(spawnEnemy, enemySpawnTimer);
    gameLoop();
}

// ----------------- 플레이어 -----------------
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 7,
    dx: 0,
    lives: 3,
    isInvincible: false,
    invincibilityTimer: 0
};

function drawPlayer() {
    if (player.isInvincible) {
        if (Math.floor(player.invincibilityTimer / 10) % 2 === 0) {
            return;
        }
    }
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
}

function updatePlayer() {
    if (player.isInvincible) {
        player.invincibilityTimer--;
        if (player.invincibilityTimer <= 0) {
            player.isInvincible = false;
        }
    }
    player.x += player.dx;
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

// ----------------- 총알 / 적 / UI / 충돌 등 (이전과 동일) -----------------
const bullets = [];
const bulletSpeed = 10;

function drawBullets() {
    ctx.fillStyle = 'yellow';
    for (const bullet of bullets) {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }
}

function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        bullet.y -= bulletSpeed;
        if (bullet.y < 0) {
            bullets.splice(i, 1);
        }
    }
}

function shoot() {
    bullets.push({
        x: player.x + player.width / 2 - 2.5,
        y: player.y,
        width: 5,
        height: 10
    });
}

const enemies = [];

function drawEnemies() {
    for (const enemy of enemies) {
        ctx.drawImage(enemyImg, enemy.x, enemy.y, enemy.width, enemy.height);
    }
}

function updateEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.y += enemySpeed;
        if (enemy.y > canvas.height) {
            enemies.splice(i, 1);
        }
    }
}

function spawnEnemy() {
    enemies.push({
        x: Math.random() * (canvas.width - 40),
        y: -40,
        width: 40,
        height: 40
    });
}

function drawLives() {
    for (let i = 0; i < player.lives; i++) {
        ctx.drawImage(heartImg, 10 + (i * 35), 10, 30, 30);
    }
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`Score: ${score}`, canvas.width - 20, 30);
    ctx.fillStyle = '#aaa'; // 최고 점수는 다른 색으로 표시
    ctx.fillText(`High Score: ${highScore}`, canvas.width - 20, 55);
}

function drawGameOver() {
    // 최고 기록 확인 및 갱신
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('spaceShooterHighScore', highScore);
        newHighScoreMessage.classList.remove('hidden');
    } else {
        newHighScoreMessage.classList.add('hidden');
    }

    finalScoreEl.textContent = score;
    endHighScoreEl.textContent = highScore;
    gameOverScreen.classList.remove('hidden');
}

function checkCollisions() {
    // 총알 vs 적
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            const bullet = bullets[i];
            const enemy = enemies[j];
            if (bullet && enemy &&
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 100; // 적 파괴 점수
            }
        }
    }

    // 적 vs 플레이어
    if (!player.isInvincible) {
        for (let i = enemies.length - 1; i >= 0; i--) {
            const enemy = enemies[i];
            if (
                player.x < enemy.x + enemy.width &&
                player.x + player.width > enemy.x &&
                player.y < enemy.y + enemy.height &&
                player.y + player.height > enemy.y
            ) {
                enemies.splice(i, 1);
                player.lives--;
                player.isInvincible = true;
                player.invincibilityTimer = 120;
                if (player.lives <= 0) {
                    gameOver = true;
                }
                break;
            }
        }
    }
}

let gameLoopId;
let frameCount = 0;
function gameLoop() {
    if (gameOver) {
        drawGameOver();
        clearInterval(enemySpawnInterval);
        cancelAnimationFrame(gameLoopId);
        return;
    }
    gameLoopId = requestAnimationFrame(gameLoop);

    // 점수 업데이트 (생존 점수)
    frameCount++;
    if (frameCount % 10 === 0) { // 10프레임마다 1점씩
        score++;
    }

    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawStars();
    updateStars();
    drawPlayer();
    updatePlayer();
    drawBullets();
    updateBullets();
    drawEnemies();
    updateEnemies();
    drawLives();
    drawScore(); // 점수 그리기
    checkCollisions();
}

// ----------------- 이벤트 핸들러 -----------------
document.addEventListener('keydown', (e) => {
    if (gameOver) return;
    if (e.code === 'ArrowLeft') player.dx = -player.speed;
    if (e.code === 'ArrowRight') player.dx = player.speed;
    if (e.code === 'Space') shoot();
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' && player.dx < 0) player.dx = 0;
    if (e.code === 'ArrowRight' && player.dx > 0) player.dx = 0;
});

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 60;
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', () => {
    location.reload(); // 페이지 새로고침으로 재시작
});
