// Canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddleWidth = 10;
const paddleHeight = 100;
const ballSize = 8;
const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

// Player paddle (left side)
const player = {
    x: 20,
    y: canvasHeight / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 6
};

// Computer paddle (right side)
const computer = {
    x: canvasWidth - 30,
    y: canvasHeight / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 5
};

// Ball object
const ball = {
    x: canvasWidth / 2,
    y: canvasHeight / 2,
    dx: 5,
    dy: 5,
    radius: ballSize / 2,
    speed: 5
};

// Score
let playerScore = 0;
let computerScore = 0;

// Keyboard state
const keys = {};

// Mouse position
let mouseY = canvasHeight / 2;

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Draw functions
function drawPaddle(paddle) {
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawBall() {
    ctx.fillStyle = '#00ff00';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawCenterLine() {
    ctx.strokeStyle = '#00ff00';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvasWidth / 2, 0);
    ctx.lineTo(canvasWidth / 2, canvasHeight);
    ctx.stroke();
    ctx.setLineDash([]);
}

function updateScore() {
    document.getElementById('playerScore').textContent = playerScore;
    document.getElementById('computerScore').textContent = computerScore;
}

// Update functions
function updatePlayerPaddle() {
    // Mouse control
    if (mouseY - paddleHeight / 2 > 0 && mouseY + paddleHeight / 2 < canvasHeight) {
        player.y = mouseY - paddleHeight / 2;
    }

    // Arrow keys control
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y < canvasHeight - paddleHeight) {
        player.y += player.speed;
    }

    // Keep paddle within bounds
    if (player.y < 0) player.y = 0;
    if (player.y > canvasHeight - paddleHeight) player.y = canvasHeight - paddleHeight;
}

function updateComputerPaddle() {
    // Simple AI: follow the ball
    const computerCenter = computer.y + paddleHeight / 2;
    const ballCenter = ball.y;

    if (computerCenter < ballCenter - 35) {
        computer.y += computer.speed;
    } else if (computerCenter > ballCenter + 35) {
        computer.y -= computer.speed;
    }

    // Keep paddle within bounds
    if (computer.y < 0) computer.y = 0;
    if (computer.y > canvasHeight - paddleHeight) computer.y = canvasHeight - paddleHeight;
}

function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Top and bottom wall collision
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvasHeight) {
        ball.dy = -ball.dy;
        // Prevent ball from getting stuck in wall
        if (ball.y - ball.radius < 0) ball.y = ball.radius;
        if (ball.y + ball.radius > canvasHeight) ball.y = canvasHeight - ball.radius;
    }

    // Paddle collision detection
    // Player paddle collision
    if (
        ball.x - ball.radius < player.x + player.width &&
        ball.y > player.y &&
        ball.y < player.y + player.height
    ) {
        ball.dx = Math.abs(ball.dx);
        ball.x = player.x + player.width + ball.radius;

        // Add spin based on where ball hits paddle
        let collidePoint = ball.y - (player.y + paddleHeight / 2);
        collidePoint = collidePoint / (paddleHeight / 2);
        let angleRad = collidePoint * (Math.PI / 4);
        ball.dx = ball.speed * Math.cos(angleRad);
        ball.dy = ball.speed * Math.sin(angleRad);
    }

    // Computer paddle collision
    if (
        ball.x + ball.radius > computer.x &&
        ball.y > computer.y &&
        ball.y < computer.y + computer.height
    ) {
        ball.dx = -Math.abs(ball.dx);
        ball.x = computer.x - ball.radius;

        // Add spin based on where ball hits paddle
        let collidePoint = ball.y - (computer.y + paddleHeight / 2);
        collidePoint = collidePoint / (paddleHeight / 2);
        let angleRad = collidePoint * (Math.PI / 4);
        ball.dx = -ball.speed * Math.cos(angleRad);
        ball.dy = ball.speed * Math.sin(angleRad);
    }

    // Scoring
    if (ball.x - ball.radius < 0) {
        computerScore++;
        updateScore();
        resetBall();
    }
    if (ball.x + ball.radius > canvasWidth) {
        playerScore++;
        updateScore();
        resetBall();
    }
}

function resetBall() {
    ball.x = canvasWidth / 2;
    ball.y = canvasHeight / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() - 0.5) * ball.speed;
}

function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw elements
    drawCenterLine();
    drawPaddle(player);
    drawPaddle(computer);
    drawBall();

    // Update game state
    updatePlayerPaddle();
    updateComputerPaddle();
    updateBall();

    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
updateScore();