const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'start'; // 'start', 'play', 'gameover', 'win'
let score = 0;
let highScore = localStorage.getItem('breakoutHighScore') || 0;

// konstante

const BRICK_ROW_COUNT = 5;
const BRICK_COLUMN_COUNT = 10;
const INITIAL_BALL_SPEED = 5;
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 15;
const PADDLE_MIN_WIDTH = 25;
const PADDLE_MIN_HEIGHT = 10;
const BALL_SIZE = 10;

// objekti

const paddle = {
    x: (canvas.width - PADDLE_WIDTH) / 2,
    y: canvas.height - PADDLE_HEIGHT - 20,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dx: 0,
    speed: 7
};

const ball = {
    x: canvas.width / 2,
    y: paddle.y - BALL_SIZE,
    size: BALL_SIZE,
    dx: 0,
    dy: 0,
    speed: INITIAL_BALL_SPEED
};

const brickInfo = {
    width: 40,
    height: 15,
    h_padding: 30,
    v_padding: 15,
    offsetTop: 40,
    offsetLeft: (canvas.width - (BRICK_COLUMN_COUNT * 40 + (BRICK_COLUMN_COUNT - 1) * 30)) / 2 // 65px
};

const brickColors = [
    'rgb(153, 51, 0)',   // smeđe
    'rgb(255, 0, 0)',     // crveno
    'rgb(255, 153, 204)', //ruzicasto
    'rgb(0, 255, 0)',     // zeleno
    'rgb(255, 255, 153)'  // zuto
];

let bricks = [];
function createBricks() {
    bricks = []; // resetiraj cigle
    for (let r = 0; r < BRICK_ROW_COUNT; r++) {
        bricks[r] = [];
        for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
            bricks[r][c] = {
                x: (c * (brickInfo.width + brickInfo.h_padding)) + brickInfo.offsetLeft,
                y: (r * (brickInfo.height + brickInfo.v_padding)) + brickInfo.offsetTop,
                status: 1, // 1 = vidljiva, 0 = unistena
                color: brickColors[r]
            };
        }
    }
}
createBricks();


// kontrole

let rightPressed = false;
let leftPressed = false;

document.addEventListener('keydown', keyDownHandler);
document.addEventListener('keyup', keyUpHandler);

function keyDownHandler(e) {
    if (e.key === 'Right' || e.key === 'ArrowRight') {
        rightPressed = true;
    } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        leftPressed = true;
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        if (gameState === 'start') {
            startGame();
        } else if (gameState === 'gameover' || gameState === 'win') {
            resetGame();
        }
    }
}

function keyUpHandler(e) {
    if (e.key === 'Right' || e.key === 'ArrowRight') {
        rightPressed = false;
    } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        leftPressed = false;
    }
}

// iscrtavanje

function drawRectWithShadow(x, y, w, h, color) {
    // glavna boja
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);

    // svjetliji rub
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(x, y, w, 1); // gornji
    ctx.fillRect(x, y, 1, h); // lijevi

    // tamniji rub
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(x, y + h - 1, w, 1); // donji
    ctx.fillRect(x + w - 1, y, 1, h); // desni
}

function drawBall() {
    drawRectWithShadow(ball.x, ball.y, ball.size, ball.size, 'rgb(220, 220, 220)'); // siva
}

function drawPaddle() {
    drawRectWithShadow(paddle.x, paddle.y, paddle.width, paddle.height, 'rgb(200, 200, 200)'); // tamnija siva
}

function drawBricks() {
    for (let r = 0; r < BRICK_ROW_COUNT; r++) {
        for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
            const b = bricks[r][c];
            if (b.status === 1) {
                drawRectWithShadow(b.x, b.y, brickInfo.width, brickInfo.height, b.color);
            }
        }
    }
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '16px Helvetica, Verdana';
    ctx.textBaseline = 'top';

    ctx.textAlign = 'left';
    ctx.fillText('Score: ' + score, 20, 20);

    ctx.textAlign = 'right';
    ctx.fillText('High Score: ' + highScore, canvas.width - 100, 20);
}

// logika

function movePaddle() {
    if (rightPressed && paddle.x < canvas.width - paddle.width) {
        paddle.x += paddle.speed;
    } else if (leftPressed && paddle.x > 0) {
        paddle.x -= paddle.speed;
    }
}

function moveBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // kolizije
    if (ball.x + ball.size > canvas.width || ball.x < 0) {
        ball.dx = -ball.dx;
    }

    if (ball.y < 0) {
        ball.dy = -ball.dy;
    }

    if (
        ball.y + ball.size > paddle.y &&
        ball.y < paddle.y + paddle.height &&
        ball.x + ball.size > paddle.x &&
        ball.x < paddle.x + paddle.width
    ) {
        ball.dy = -ball.dy;
        ball.y = paddle.y - ball.size;
    }

    if (ball.y + ball.size > canvas.height) {
        gameState = 'gameover';
        updateHighScore();
    }
}

function collisionDetection() {
    let allBricksDestroyed = true;
    for (let r = 0; r < BRICK_ROW_COUNT; r++) {
        for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
            const b = bricks[r][c];
            if (b.status === 1) {
                allBricksDestroyed = false;
                if (
                    ball.x < b.x + brickInfo.width &&
                    ball.x + ball.size > b.x &&
                    ball.y < b.y + brickInfo.height &&
                    ball.y + ball.size > b.y
                ) {
                    ball.dy = -ball.dy;
                    b.status = 0;
                    score++;
                }
            }
        }
    }

    if (allBricksDestroyed) {
        gameState = 'win';
        updateHighScore();
    }
}

function updateHighScore() {
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('breakoutHighScore', highScore);
    }
}

// stanja

function startGame() {
    ball.x = paddle.x + paddle.width / 2 - ball.size / 2;
    ball.y = paddle.y - ball.size;
    ball.dx = ball.speed * (Math.random() < 0.5 ? 1 : -1); // desno ili lijevo
    ball.dy = -ball.speed; // uvijek gore
    gameState = 'play';
}

function resetGame() {
    score = 0;
    createBricks();
    paddle.x = (canvas.width - PADDLE_WIDTH) / 2;
    ball.x = canvas.width / 2;
    ball.y = paddle.y - BALL_SIZE;
    ball.dx = 0;
    ball.dy = 0;
    gameState = 'start';
}

function drawStartScreen() {
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 36px Helvetica, Verdana';
    ctx.fillText('BREAKOUT', canvas.width / 2, canvas.height / 2);

    ctx.font = 'bold italic 18px Helvetica, Verdana';
    ctx.fillText('Press SPACE to begin', canvas.width / 2, canvas.height / 2 + 36 + 10);
}

function drawGameOverScreen() {
    ctx.fillStyle = 'yellow';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 40px Helvetica, Verdana';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);

    ctx.fillStyle = 'white';
    ctx.font = '18px Helvetica, Verdana';
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 20);
}

function drawWinScreen() {
    ctx.fillStyle = 'rgb(0, 255, 0)'; // zelena
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 40px Helvetica, Verdana';
    ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2 - 20);

    ctx.fillStyle = 'white';
    ctx.font = '18px Helvetica, Verdana';
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 20);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === 'play') {
        drawBricks();
        drawBall();
        drawPaddle();
        drawScore();
    } else if (gameState === 'start') {
        drawStartScreen();
    } else if (gameState === 'gameover') {
        drawGameOverScreen();
    } else if (gameState === 'win') {
        drawWinScreen();
    }
}

function update() {
    if (gameState === 'play') {
        movePaddle();
        moveBall();
        collisionDetection();
    }
}

// main loop

function gameLoop() {
    update();
    draw();

    requestAnimationFrame(gameLoop);
}

gameLoop();