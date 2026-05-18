class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.gridWidth = this.canvas.width / this.gridSize;
        this.gridHeight = this.canvas.height / this.gridSize;

        this.snake = null;
        this.food = null;
        this.score = 0;
        this.level = 1;
        this.highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
        
        this.gameState = 'idle';
        this.direction = 'right';
        this.nextDirection = 'right';
        
        this.baseSpeed = 150;
        this.speed = this.baseSpeed;
        this.gameLoop = null;

        this.init();
    }

    init() {
        this.updateUI();
        this.setupEventListeners();
        this.drawInitialScreen();
    }

    setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.restartGame());

        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    handleKeyDown(e) {
        if (this.gameState !== 'playing') {
            if (e.code === 'Space' || e.code === 'Enter') {
                this.startGame();
            }
            return;
        }

        switch (e.code) {
            case 'ArrowUp':
            case 'KeyW':
                if (this.direction !== 'down') this.nextDirection = 'up';
                break;
            case 'ArrowDown':
            case 'KeyS':
                if (this.direction !== 'up') this.nextDirection = 'down';
                break;
            case 'ArrowLeft':
            case 'KeyA':
                if (this.direction !== 'right') this.nextDirection = 'left';
                break;
            case 'ArrowRight':
            case 'KeyD':
                if (this.direction !== 'left') this.nextDirection = 'right';
                break;
            case 'Space':
                this.togglePause();
                break;
        }
    }

    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.level = 1;
        this.speed = this.baseSpeed;
        this.direction = 'right';
        this.nextDirection = 'right';

        this.snake = new Snake(this.gridWidth, this.gridHeight);
        this.food = new Food(this.gridWidth, this.gridHeight, this.snake.body);

        this.updateUI();
        this.startGameLoop();
    }

    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            clearInterval(this.gameLoop);
            this.drawPausedScreen();
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.startGameLoop();
        }
    }

    restartGame() {
        clearInterval(this.gameLoop);
        document.getElementById('gameOverModal').classList.remove('show');
        this.startGame();
    }

    startGameLoop() {
        clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => {
            this.update();
            this.render();
        }, this.speed);
    }

    update() {
        this.direction = this.nextDirection;
        this.snake.move(this.direction);

        if (this.checkWallCollision() || this.checkSelfCollision()) {
            this.gameOver();
            return;
        }

        if (this.snake.eat(this.food)) {
            this.score += 10;
            this.food = new Food(this.gridWidth, this.gridHeight, this.snake.body);
            
            if (this.score > 0 && this.score % 100 === 0) {
                this.levelUp();
            }
            
            this.updateUI();
        }
    }

    levelUp() {
        this.level++;
        this.speed = Math.max(50, this.baseSpeed - (this.level - 1) * 10);
        this.startGameLoop();
        this.updateUI();
    }

    checkWallCollision() {
        const head = this.snake.body[0];
        return (
            head.x < 0 ||
            head.x >= this.gridWidth ||
            head.y < 0 ||
            head.y >= this.gridHeight
        );
    }

    checkSelfCollision() {
        const head = this.snake.body[0];
        return this.snake.body.slice(1).some(segment => segment.x === head.x && segment.y === head.y);
    }

    gameOver() {
        this.gameState = 'gameover';
        clearInterval(this.gameLoop);

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore.toString());
        }

        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalLevel').textContent = this.level;
        document.getElementById('gameOverModal').classList.add('show');
        
        this.updateUI();
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('high-score').textContent = this.highScore;
    }

    render() {
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawGrid();
        this.food.draw(this.ctx, this.gridSize);
        this.snake.draw(this.ctx, this.gridSize);
    }

    drawGrid() {
        this.ctx.strokeStyle = '#1a1a2e';
        this.ctx.lineWidth = 1;

        for (let x = 0; x <= this.gridWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.gridSize, 0);
            this.ctx.lineTo(x * this.gridSize, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y <= this.gridHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.gridSize);
            this.ctx.lineTo(this.canvas.width, y * this.gridSize);
            this.ctx.stroke();
        }
    }

    drawInitialScreen() {
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawGrid();

        this.ctx.fillStyle = '#00ff88';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('贪吃蛇', this.canvas.width / 2, 150);

        this.ctx.fillStyle = '#aaa';
        this.ctx.font = '16px Arial';
        this.ctx.fillText('按 开始游戏 或 空格键', this.canvas.width / 2, 200);
        this.ctx.fillText('开始游戏', this.canvas.width / 2, 225);
    }

    drawPausedScreen() {
        this.render();
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 32px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏暂停', this.canvas.width / 2, this.canvas.height / 2);

        this.ctx.fillStyle = '#aaa';
        this.ctx.font = '16px Arial';
        this.ctx.fillText('按 空格键 继续', this.canvas.width / 2, this.canvas.height / 2 + 30);
    }
}

class Snake {
    constructor(gridWidth, gridHeight) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.body = [
            { x: Math.floor(gridWidth / 2), y: Math.floor(gridHeight / 2) },
            { x: Math.floor(gridWidth / 2) - 1, y: Math.floor(gridHeight / 2) },
            { x: Math.floor(gridWidth / 2) - 2, y: Math.floor(gridHeight / 2) }
        ];
        this.growing = false;
    }

    move(direction) {
        const head = { ...this.body[0] };

        switch (direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }

        this.body.unshift(head);

        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }
    }

    eat(food) {
        const head = this.body[0];
        if (head.x === food.x && head.y === food.y) {
            this.growing = true;
            return true;
        }
        return false;
    }

    draw(ctx, gridSize) {
        this.body.forEach((segment, index) => {
            const gradient = ctx.createLinearGradient(
                segment.x * gridSize,
                segment.y * gridSize,
                (segment.x + 1) * gridSize,
                (segment.y + 1) * gridSize
            );

            if (index === 0) {
                gradient.addColorStop(0, '#00ff88');
                gradient.addColorStop(1, '#00cc6a');
                
                ctx.fillStyle = gradient;
                ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);

                ctx.fillStyle = '#fff';
                ctx.beginPath();
                const eyeSize = 3;
                const eyeOffset = 4;
                
                if (this.body.length > 1) {
                    const nextSegment = this.body[1];
                    if (nextSegment.x < segment.x) {
                        ctx.arc(segment.x * gridSize + gridSize - eyeOffset, segment.y * gridSize + eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x * gridSize + gridSize - eyeOffset, segment.y * gridSize + gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                    } else if (nextSegment.x > segment.x) {
                        ctx.arc(segment.x * gridSize + eyeOffset, segment.y * gridSize + eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x * gridSize + eyeOffset, segment.y * gridSize + gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                    } else if (nextSegment.y < segment.y) {
                        ctx.arc(segment.x * gridSize + eyeOffset, segment.y * gridSize + gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x * gridSize + gridSize - eyeOffset, segment.y * gridSize + gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                    } else {
                        ctx.arc(segment.x * gridSize + eyeOffset, segment.y * gridSize + eyeOffset, eyeSize, 0, Math.PI * 2);
                        ctx.arc(segment.x * gridSize + gridSize - eyeOffset, segment.y * gridSize + eyeOffset, eyeSize, 0, Math.PI * 2);
                    }
                }
                ctx.fill();
            } else {
                const alpha = 1 - (index / this.body.length) * 0.5;
                gradient.addColorStop(0, `rgba(0, 204, 106, ${alpha})`);
                gradient.addColorStop(1, `rgba(0, 150, 80, ${alpha})`);
                
                ctx.fillStyle = gradient;
                ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
            }
        });
    }
}

class Food {
    constructor(gridWidth, gridHeight, snakeBody) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.snakeBody = snakeBody;
        this.spawn();
    }

    spawn() {
        let newX, newY;
        do {
            newX = Math.floor(Math.random() * this.gridWidth);
            newY = Math.floor(Math.random() * this.gridHeight);
        } while (this.isOnSnake(newX, newY));
        
        this.x = newX;
        this.y = newY;
    }

    isOnSnake(x, y) {
        return this.snakeBody.some(segment => segment.x === x && segment.y === y);
    }

    draw(ctx, gridSize) {
        const gradient = ctx.createRadialGradient(
            this.x * gridSize + gridSize / 2,
            this.y * gridSize + gridSize / 2,
            0,
            this.x * gridSize + gridSize / 2,
            this.y * gridSize + gridSize / 2,
            gridSize / 2
        );

        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(1, '#ff4757');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(
            this.x * gridSize + gridSize / 2,
            this.y * gridSize + gridSize / 2,
            gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(
            this.x * gridSize + gridSize / 3,
            this.y * gridSize + gridSize / 3,
            3,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});