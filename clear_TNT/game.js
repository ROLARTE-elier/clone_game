class Minesweeper {
    constructor() {
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10 },
            medium: { rows: 16, cols: 16, mines: 40 },
            hard: { rows: 16, cols: 30, mines: 99 }
        };
        
        this.hexDifficulties = {
            easy: { rows: 7, cols: 8, mines: 8 },
            medium: { rows: 10, cols: 12, mines: 20 },
            hard: { rows: 13, cols: 16, mines: 40 }
        };
        
        this.currentDifficulty = 'easy';
        this.currentLayout = 'hex';
        this.board = [];
        this.gameBoard = document.getElementById('gameBoard');
        this.mineCountElement = document.querySelector('.mine-count');
        this.timerElement = document.querySelector('.timer');
        this.statusElement = document.querySelector('.game-status');
        this.resetButton = document.querySelector('.reset-btn');
        
        this.gameState = 'ready';
        this.flagCount = 0;
        this.timer = 0;
        this.timerInterval = null;
        
        this.lastClickedCell = null;
        
        this.init();
    }
    
    init() {
        this.setupDifficultyButtons();
        this.setupLayoutButtons();
        this.startNewGame();
    }
    
    setupDifficultyButtons() {
        const buttons = document.querySelectorAll('.diff-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const difficulty = btn.dataset.difficulty;
                if (difficulty !== this.currentDifficulty) {
                    this.currentDifficulty = difficulty;
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.startNewGame();
                }
            });
        });
        
        document.querySelector(`[data-difficulty="${this.currentDifficulty}"]`).classList.add('active');
    }
    
    setupLayoutButtons() {
        const buttons = document.querySelectorAll('.layout-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const layout = btn.dataset.layout;
                if (layout !== this.currentLayout) {
                    this.currentLayout = layout;
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.startNewGame();
                }
            });
        });
        
        document.querySelector(`[data-layout="${this.currentLayout}"]`).classList.add('active');
    }
    
    startNewGame() {
        this.stopTimer();
        this.gameState = 'ready';
        this.flagCount = 0;
        this.timer = 0;
        this.statusElement.textContent = '';
        this.statusElement.className = 'game-status';
        this.resetButton.textContent = '😊';
        
        const config = this.currentLayout === 'hex' 
            ? this.hexDifficulties[this.currentDifficulty]
            : this.difficulties[this.currentDifficulty];
        this.rows = config.rows;
        this.cols = config.cols;
        this.totalMines = config.mines;
        
        this.updateMineCount();
        this.updateTimer();
        this.createBoard();
    }
    
    createBoard() {
        this.board = [];
        this.gameBoard.innerHTML = '';
        
        const rowClass = this.currentLayout === 'hex' ? 'hex-row' : 'grid-row';
        
        for (let r = 0; r < this.rows; r++) {
            const row = [];
            const rowElement = document.createElement('div');
            rowElement.className = rowClass;
            
            for (let c = 0; c < this.cols; c++) {
                const cell = {
                    row: r,
                    col: c,
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0
                };
                row.push(cell);
                
                const button = document.createElement('button');
                button.className = `cell ${this.currentLayout} hidden`;
                button.dataset.row = r;
                button.dataset.col = c;
                button.addEventListener('click', (e) => this.handleClick(e));
                button.addEventListener('contextmenu', (e) => this.handleRightClick(e));
                rowElement.appendChild(button);
            }
            this.board.push(row);
            this.gameBoard.appendChild(rowElement);
        }
    }
    
    getNeighbors(row, col) {
        if (this.currentLayout === 'hex') {
            return this.getHexNeighbors(row, col);
        }
        return this.getGridNeighbors(row, col);
    }
    
    getGridNeighbors(row, col) {
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],          [0, 1],
            [1, -1],  [1, 0], [1, 1]
        ];
        
        const neighbors = [];
        for (const [dr, dc] of directions) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                neighbors.push([nr, nc]);
            }
        }
        return neighbors;
    }
    
    getHexNeighbors(row, col) {
        const directions = row % 2 === 0 
            ? [
                [-1, -1], [-1, 0],  
                [0, -1],  [0, 1],  
                [1, -1],  [1, 0]   
              ]
            : [
                [-1, 0],  [-1, 1],  
                [0, -1],  [0, 1],  
                [1, 0],   [1, 1]   
              ];
        
        const neighbors = [];
        for (const [dr, dc] of directions) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                neighbors.push([nr, nc]);
            }
        }
        return neighbors;
    }
    
    placeMines(excludeRow, excludeCol) {
        let minesPlaced = 0;
        while (minesPlaced < this.totalMines) {
            const r = Math.floor(Math.random() * this.rows);
            const c = Math.floor(Math.random() * this.cols);
            
            if (!this.board[r][c].isMine && 
                Math.abs(r - excludeRow) > 1 && 
                Math.abs(c - excludeCol) > 1) {
                this.board[r][c].isMine = true;
                minesPlaced++;
            }
        }
        this.calculateNeighbors();
    }
    
    calculateNeighbors() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c].isMine) continue;
                
                let count = 0;
                const neighbors = this.getNeighbors(r, c);
                for (const [nr, nc] of neighbors) {
                    if (this.board[nr][nc].isMine) count++;
                }
                this.board[r][c].neighborMines = count;
            }
        }
    }
    
    handleClick(e) {
        if (this.gameState === 'won' || this.gameState === 'lost') return;
        
        const button = e.target;
        const row = parseInt(button.dataset.row);
        const col = parseInt(button.dataset.col);
        const cell = this.board[row][col];
        
        if (cell.isFlagged || cell.isRevealed) return;
        
        if (this.gameState === 'ready') {
            this.placeMines(row, col);
            this.startTimer();
            this.gameState = 'playing';
        }
        
        this.revealCell(row, col);
    }
    
    handleRightClick(e) {
        e.preventDefault();
        if (this.gameState === 'won' || this.gameState === 'lost') return;
        
        const button = e.target;
        const row = parseInt(button.dataset.row);
        const col = parseInt(button.dataset.col);
        const cell = this.board[row][col];
        
        if (cell.isRevealed) return;
        
        if (cell.isFlagged) {
            cell.isFlagged = false;
            this.flagCount--;
            button.className = `cell ${this.currentLayout} hidden`;
            button.textContent = '';
        } else {
            cell.isFlagged = true;
            this.flagCount++;
            button.className = `cell ${this.currentLayout} flagged`;
            button.textContent = '🚩';
        }
        
        this.updateMineCount();
    }
    
    revealCell(row, col) {
        const cell = this.board[row][col];
        if (cell.isRevealed || cell.isFlagged) return;
        
        this.lastClickedCell = { row, col };
        
        cell.isRevealed = true;
        const button = this.getButton(row, col);
        
        if (cell.isMine) {
            button.className = `cell ${this.currentLayout} mine`;
            button.textContent = '💥';
            this.gameOver(false);
            return;
        }
        
        button.className = `cell ${this.currentLayout} revealed`;
        
        if (cell.neighborMines > 0) {
            button.textContent = cell.neighborMines;
            button.classList.add(`num-${cell.neighborMines}`);
        } else {
            this.revealAdjacent(row, col);
        }
        
        this.checkWin();
    }
    
    revealAdjacent(row, col) {
        const neighbors = this.getNeighbors(row, col);
        
        for (const [nr, nc] of neighbors) {
            const neighbor = this.board[nr][nc];
            if (!neighbor.isRevealed && !neighbor.isFlagged && !neighbor.isMine) {
                this.revealCell(nr, nc);
            }
        }
    }
    
    getButton(row, col) {
        return document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }
    
    checkWin() {
        let revealedCount = 0;
        const totalCells = this.rows * this.cols;
        
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c].isRevealed) {
                    revealedCount++;
                }
            }
        }
        
        if (revealedCount === totalCells - this.totalMines) {
            this.gameOver(true);
        }
    }
    
    gameOver(won) {
        this.gameState = won ? 'won' : 'lost';
        this.stopTimer();
        
        if (won) {
            this.statusElement.textContent = '🎉 恭喜获胜！';
            this.statusElement.className = 'game-status win';
            this.resetButton.textContent = '😎';
            this.revealAllMines();
        } else {
            this.statusElement.textContent = '💔 踩到地雷了！';
            this.statusElement.className = 'game-status lose';
            this.resetButton.textContent = '😵';
            this.revealAllMines();
        }
        
        this.showGameOverModal(won);
    }
    
    showGameOverModal(won) {
        const overlay = document.getElementById('gameOverlay');
        const icon = document.getElementById('modalIcon');
        const title = document.getElementById('modalTitle');
        const message = document.getElementById('modalMessage');
        const reviveBtn = document.getElementById('reviveBtn');
        const reviveInfo = document.getElementById('reviveInfo');
        const reviveCount = document.getElementById('reviveCount');
        
        if (won) {
            icon.textContent = '🎉';
            title.textContent = '恭喜获胜！';
            message.textContent = `用时：${String(this.timer).padStart(3, '0')}秒`;
            reviveBtn.style.display = 'none';
            reviveInfo.style.display = 'none';
        } else {
            icon.textContent = '💥';
            title.textContent = '游戏结束';
            message.textContent = '踩到地雷了！';
            
            const remainingRevives = this.getRemainingRevives();
            reviveCount.textContent = remainingRevives;
            
            if (remainingRevives > 0) {
                reviveBtn.style.display = 'inline-block';
                reviveBtn.disabled = false;
            } else {
                reviveBtn.style.display = 'inline-block';
                reviveBtn.disabled = true;
                reviveBtn.textContent = '❤️ 今日复活次数已用完';
            }
            reviveInfo.style.display = 'block';
        }
        
        overlay.classList.add('show');
    }
    
    getRemainingRevives() {
        const today = new Date().toDateString();
        const stored = localStorage.getItem('minesweeper_revives');
        
        if (stored) {
            const data = JSON.parse(stored);
            if (data.date === today) {
                return Math.max(0, 5 - data.count);
            }
        }
        
        return 5;
    }
    
    useRevive() {
        const today = new Date().toDateString();
        const stored = localStorage.getItem('minesweeper_revives');
        
        let data = { date: today, count: 0 };
        if (stored) {
            const oldData = JSON.parse(stored);
            if (oldData.date === today) {
                data = oldData;
            }
        }
        
        data.count++;
        localStorage.setItem('minesweeper_revives', JSON.stringify(data));
    }
    
    revive() {
        if (!this.lastClickedCell || this.gameState !== 'lost') return;
        
        this.useRevive();
        
        const { row, col } = this.lastClickedCell;
        const button = this.getButton(row, col);
        
        button.className = `cell ${this.currentLayout} hidden`;
        button.textContent = '';
        
        this.board[row][col].isRevealed = false;
        
        this.gameState = 'playing';
        this.statusElement.textContent = '';
        this.statusElement.className = 'game-status';
        this.resetButton.textContent = '😊';
        
        const overlay = document.getElementById('gameOverlay');
        overlay.classList.remove('show');
    }
    
    revealAllMines() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c].isMine) {
                    const button = this.getButton(r, c);
                    button.className = `cell ${this.currentLayout} mine`;
                    button.textContent = '💣';
                }
            }
        }
    }
    
    updateMineCount() {
        this.mineCountElement.textContent = this.totalMines - this.flagCount;
    }
    
    updateTimer() {
        const formatted = String(this.timer).padStart(3, '0');
        this.timerElement.textContent = formatted;
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
}

function resetGame() {
    const overlay = document.getElementById('gameOverlay');
    overlay.classList.remove('show');
    game.startNewGame();
}

function closeModal() {
    const overlay = document.getElementById('gameOverlay');
    overlay.classList.remove('show');
}

function reviveGame() {
    game.revive();
}

function updateRuleNeighbors(layout) {
    const ruleElement = document.getElementById('rule-neighbors');
    if (layout === 'hex') {
        ruleElement.textContent = '数字表示周围6格内的地雷数量';
    } else {
        ruleElement.textContent = '数字表示周围8格内的地雷数量';
    }
}

let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new Minesweeper();
    
    const layoutButtons = document.querySelectorAll('.layout-btn');
    layoutButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const layout = btn.dataset.layout;
            updateRuleNeighbors(layout);
        });
    });
});