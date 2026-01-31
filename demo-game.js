/**
 * VoicePlay - Demo Game
 * A simple side-scrolling game to test voice controls
 */

class DemoGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        
        // Game state
        this.isRunning = false;
        this.isPaused = false;
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('voiceplay_highscore') || '0');
        
        // Player properties
        this.player = {
            x: 80,
            y: 0,
            width: 40,
            height: 50,
            velocityY: 0,
            velocityX: 0,
            isJumping: false,
            isOnGround: true
        };
        
        // Game world
        this.groundHeight = 60;
        this.gravity = 0.8;
        this.jumpForce = -15;
        this.moveSpeed = 5;
        
        // Obstacles
        this.obstacles = [];
        this.obstacleSpeed = 5;
        this.obstacleInterval = 1500;
        this.lastObstacleTime = 0;
        
        // Animation
        this.animationFrame = null;
        this.lastTime = 0;
        
        // Callbacks
        this.onScoreUpdate = null;
        this.onGameOver = null;
        this.onStateChange = null;
        
        // Input state
        this.keys = {
            left: false,
            right: false,
            jump: false
        };
        
        // Initialize
        if (this.canvas) {
            this._init();
        }
    }
    
    /**
     * Initialize the game
     */
    _init() {
        // Set canvas dimensions
        this._resizeCanvas();
        
        // Set initial player position
        this._resetPlayer();
        
        // Bind keyboard events
        this._bindEvents();
        
        // Initial draw
        this._draw();
    }
    
    /**
     * Resize canvas to fit container
     */
    _resizeCanvas() {
        const container = this.canvas.parentElement;
        if (container) {
            const rect = container.getBoundingClientRect();
            // Keep aspect ratio but fit width
            const aspectRatio = 600 / 300;
            const width = Math.min(600, rect.width - 4);
            const height = width / aspectRatio;
            
            this.canvas.style.width = width + 'px';
            this.canvas.style.height = height + 'px';
        }
    }
    
    /**
     * Bind keyboard events
     */
    _bindEvents() {
        // Keyboard down
        document.addEventListener('keydown', (e) => {
            if (!this.isRunning) return;
            
            switch (e.code) {
                case 'ArrowLeft':
                case 'KeyA':
                    this.keys.left = true;
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.keys.right = true;
                    e.preventDefault();
                    break;
                case 'Space':
                case 'ArrowUp':
                case 'KeyW':
                    this.keys.jump = true;
                    this.jump();
                    e.preventDefault();
                    break;
                case 'Escape':
                    this.togglePause();
                    e.preventDefault();
                    break;
            }
        });
        
        // Keyboard up
        document.addEventListener('keyup', (e) => {
            switch (e.code) {
                case 'ArrowLeft':
                case 'KeyA':
                    this.keys.left = false;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.keys.right = false;
                    break;
                case 'Space':
                case 'ArrowUp':
                case 'KeyW':
                    this.keys.jump = false;
                    break;
            }
        });
        
        // Canvas focus for accessibility
        this.canvas.addEventListener('focus', () => {
            this.canvas.style.outline = '3px solid #2563eb';
        });
        
        this.canvas.addEventListener('blur', () => {
            this.canvas.style.outline = '';
        });
        
        // Resize handler
        window.addEventListener('resize', () => this._resizeCanvas());
    }
    
    /**
     * Reset player position
     */
    _resetPlayer() {
        this.player.y = this.canvas.height - this.groundHeight - this.player.height;
        this.player.x = 80;
        this.player.velocityY = 0;
        this.player.velocityX = 0;
        this.player.isJumping = false;
        this.player.isOnGround = true;
    }
    
    /**
     * Start the game
     */
    start() {
        console.log('🎮 start() called!');
        if (this.isRunning) {
            console.log('🎮 Already running, returning');
            return;
        }
        
        this.isRunning = true;
        console.log('🎮 Game starting...');
        this.isPaused = false;
        this.score = 0;
        this.obstacles = [];
        this.lastObstacleTime = Date.now();
        this._resetPlayer();
        
        this._emitStateChange('running');
        this._emitScoreUpdate();
        
        this.lastTime = performance.now();
        this._gameLoop();
    }
    
    /**
     * Stop the game
     */
    stop() {
        this.isRunning = false;
        this.isPaused = false;
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        this._emitStateChange('stopped');
    }
    
    /**
     * Reset the game
     */
    reset() {
        this.stop();
        this.score = 0;
        this.obstacles = [];
        this._resetPlayer();
        this._emitScoreUpdate();
        this._draw();
    }
    
    /**
     * Toggle pause
     */
    togglePause() {
        if (!this.isRunning) return;
        
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this._emitStateChange('paused');
        } else {
            this.lastTime = performance.now();
            this._emitStateChange('running');
            this._gameLoop();
        }
    }
    
    /**
     * Make the player jump
     */
    jump() {
        if (!this.isRunning || this.isPaused) return;
        
        if (this.player.isOnGround) {
            this.player.velocityY = this.jumpForce;
            this.player.isJumping = true;
            this.player.isOnGround = false;
        }
    }
    
    /**
     * Move player left
     */
    moveLeft() {
        if (!this.isRunning || this.isPaused) return;
        this.keys.left = true;
        
        // Auto-release after short duration (for voice commands)
        setTimeout(() => {
            this.keys.left = false;
        }, 200);
    }
    
    /**
     * Move player right
     */
    moveRight() {
        if (!this.isRunning || this.isPaused) return;
        this.keys.right = true;
        
        // Auto-release after short duration (for voice commands)
        setTimeout(() => {
            this.keys.right = false;
        }, 200);
    }
    
    /**
     * Process voice command
     */
    processCommand(command) {
        const cmd = command.toLowerCase().trim();
        console.log('🎮 DemoGame.processCommand:', cmd, 'isRunning:', this.isRunning);
        
        switch (cmd) {
            case 'jump':
            case 'hop':
            case 'up':
                this.jump();
                return true;
            case 'left':
            case 'go left':
                this.moveLeft();
                return true;
            case 'right':
            case 'go right':
                this.moveRight();
                return true;
            case 'start':
            case 'go':
            case 'play':
                console.log('🎮 START command received, isRunning:', this.isRunning);
                if (!this.isRunning) {
                    console.log('🎮 Calling start()...');
                    this.start();
                }
                return true;
            case 'pause':
            case 'stop':
                if (this.isRunning) {
                    this.togglePause();
                }
                return true;
            case 'reset':
            case 'restart':
                this.reset();
                this.start();
                return true;
            default:
                return false;
        }
    }
    
    /**
     * Main game loop
     */
    _gameLoop(timestamp = 0) {
        if (!this.isRunning || this.isPaused) return;
        
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this._update(deltaTime);
        this._draw();
        
        this.animationFrame = requestAnimationFrame((t) => this._gameLoop(t));
    }
    
    /**
     * Update game state
     */
    _update(deltaTime) {
        // Update player horizontal movement
        if (this.keys.left) {
            this.player.x -= this.moveSpeed;
        }
        if (this.keys.right) {
            this.player.x += this.moveSpeed;
        }
        
        // Clamp player position
        this.player.x = Math.max(0, Math.min(this.canvas.width - this.player.width, this.player.x));
        
        // Apply gravity
        this.player.velocityY += this.gravity;
        this.player.y += this.player.velocityY;
        
        // Ground collision
        const groundY = this.canvas.height - this.groundHeight - this.player.height;
        if (this.player.y >= groundY) {
            this.player.y = groundY;
            this.player.velocityY = 0;
            this.player.isJumping = false;
            this.player.isOnGround = true;
        }
        
        // Spawn obstacles
        const now = Date.now();
        if (now - this.lastObstacleTime > this.obstacleInterval) {
            this._spawnObstacle();
            this.lastObstacleTime = now;
            
            // Increase difficulty
            this.obstacleInterval = Math.max(800, this.obstacleInterval - 10);
            this.obstacleSpeed = Math.min(12, this.obstacleSpeed + 0.05);
        }
        
        // Update obstacles
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.x -= this.obstacleSpeed;
            
            // Remove off-screen obstacles
            if (obstacle.x + obstacle.width < 0) {
                this.obstacles.splice(i, 1);
                this.score += 10;
                this._emitScoreUpdate();
                continue;
            }
            
            // Collision detection
            if (this._checkCollision(this.player, obstacle)) {
                this._gameOver();
                return;
            }
        }
    }
    
    /**
     * Spawn a new obstacle
     */
    _spawnObstacle() {
        const types = ['cactus', 'rock', 'bird'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        let obstacle;
        
        switch (type) {
            case 'cactus':
                obstacle = {
                    type: 'cactus',
                    x: this.canvas.width,
                    y: this.canvas.height - this.groundHeight - 45,
                    width: 25,
                    height: 45,
                    color: '#22c55e'
                };
                break;
            case 'rock':
                obstacle = {
                    type: 'rock',
                    x: this.canvas.width,
                    y: this.canvas.height - this.groundHeight - 30,
                    width: 40,
                    height: 30,
                    color: '#71717a'
                };
                break;
            case 'bird':
                obstacle = {
                    type: 'bird',
                    x: this.canvas.width,
                    y: this.canvas.height - this.groundHeight - 80 - Math.random() * 40,
                    width: 35,
                    height: 25,
                    color: '#ef4444'
                };
                break;
        }
        
        this.obstacles.push(obstacle);
    }
    
    /**
     * Check collision between two rectangles
     */
    _checkCollision(a, b) {
        // Add some padding for more forgiving collision
        const padding = 5;
        return (
            a.x + padding < b.x + b.width &&
            a.x + a.width - padding > b.x &&
            a.y + padding < b.y + b.height &&
            a.y + a.height - padding > b.y
        );
    }
    
    /**
     * Handle game over
     */
    _gameOver() {
        this.isRunning = false;
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('voiceplay_highscore', this.highScore.toString());
        }
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        this._emitStateChange('gameover');
        
        if (this.onGameOver) {
            this.onGameOver(this.score, this.highScore);
        }
        
        // Draw game over screen
        this._drawGameOver();
    }
    
    /**
     * Draw the game
     */
    _draw() {
        if (!this.ctx) return;
        
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Clear canvas
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, width, height);
        
        // Draw background elements (stars)
        this._drawBackground();
        
        // Draw ground
        ctx.fillStyle = '#4a5568';
        ctx.fillRect(0, height - this.groundHeight, width, this.groundHeight);
        
        // Ground texture lines
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 2;
        for (let x = 0; x < width; x += 50) {
            ctx.beginPath();
            ctx.moveTo(x, height - this.groundHeight);
            ctx.lineTo(x + 30, height);
            ctx.stroke();
        }
        
        // Draw obstacles
        this.obstacles.forEach(obstacle => {
            this._drawObstacle(obstacle);
        });
        
        // Draw player
        this._drawPlayer();
        
        // Draw score
        this._drawScore();
    }
    
    /**
     * Draw background elements
     */
    _drawBackground() {
        const ctx = this.ctx;
        
        // Simple stars
        ctx.fillStyle = '#ffffff';
        const starPositions = [
            [50, 30], [150, 50], [250, 25], [350, 45], [450, 35], [550, 55],
            [100, 70], [200, 90], [300, 75], [400, 85], [500, 65]
        ];
        
        starPositions.forEach(([x, y]) => {
            ctx.beginPath();
            ctx.arc(x, y, 1.5, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Moon
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(520, 50, 25, 0, Math.PI * 2);
        ctx.fill();
    }
    
    /**
     * Draw the player
     */
    _drawPlayer() {
        const ctx = this.ctx;
        const p = this.player;
        
        // Body
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(p.x, p.y + 15, p.width, p.height - 15);
        
        // Head
        ctx.fillStyle = '#fcd34d';
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + 12, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2 - 4, p.y + 10, 2, 0, Math.PI * 2);
        ctx.arc(p.x + p.width / 2 + 4, p.y + 10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Smile
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + 14, 4, 0, Math.PI);
        ctx.stroke();
        
        // Jump indicator
        if (p.isJumping) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.beginPath();
            ctx.ellipse(p.x + p.width / 2, this.canvas.height - this.groundHeight - 5, 20, 5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    /**
     * Draw an obstacle
     */
    _drawObstacle(obstacle) {
        const ctx = this.ctx;
        
        ctx.fillStyle = obstacle.color;
        
        switch (obstacle.type) {
            case 'cactus':
                // Main body
                ctx.fillRect(obstacle.x + 8, obstacle.y, 10, obstacle.height);
                // Arms
                ctx.fillRect(obstacle.x, obstacle.y + 10, 8, 8);
                ctx.fillRect(obstacle.x, obstacle.y + 10, 4, 20);
                ctx.fillRect(obstacle.x + 18, obstacle.y + 15, 7, 8);
                ctx.fillRect(obstacle.x + 21, obstacle.y + 15, 4, 18);
                break;
                
            case 'rock':
                ctx.beginPath();
                ctx.moveTo(obstacle.x, obstacle.y + obstacle.height);
                ctx.lineTo(obstacle.x + 10, obstacle.y);
                ctx.lineTo(obstacle.x + 30, obstacle.y + 5);
                ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'bird':
                // Body
                ctx.beginPath();
                ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 
                           obstacle.width / 2, obstacle.height / 2, 0, 0, Math.PI * 2);
                ctx.fill();
                // Wing
                const wingY = obstacle.y + obstacle.height / 2 + Math.sin(Date.now() / 100) * 5;
                ctx.beginPath();
                ctx.moveTo(obstacle.x + 10, wingY);
                ctx.lineTo(obstacle.x + 17, wingY - 15);
                ctx.lineTo(obstacle.x + 25, wingY);
                ctx.fill();
                // Eye
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(obstacle.x + 25, obstacle.y + 10, 3, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
    }
    
    /**
     * Draw score display
     */
    _drawScore() {
        const ctx = this.ctx;
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px -apple-system, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`Score: ${this.score}`, this.canvas.width - 20, 30);
        
        ctx.font = '14px -apple-system, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Best: ${this.highScore}`, this.canvas.width - 20, 50);
    }
    
    /**
     * Draw game over screen
     */
    _drawGameOver() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, width, height);
        
        // Game Over text
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 36px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', width / 2, height / 2 - 30);
        
        // Score
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px -apple-system, sans-serif';
        ctx.fillText(`Score: ${this.score}`, width / 2, height / 2 + 10);
        
        // High score
        if (this.score >= this.highScore) {
            ctx.fillStyle = '#fcd34d';
            ctx.fillText('NEW HIGH SCORE!', width / 2, height / 2 + 45);
        } else {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '18px -apple-system, sans-serif';
            ctx.fillText(`Best: ${this.highScore}`, width / 2, height / 2 + 45);
        }
        
        // Restart hint
        ctx.fillStyle = '#94a3b8';
        ctx.font = '16px -apple-system, sans-serif';
        ctx.fillText('Say "start" or click Start Game to play again', width / 2, height / 2 + 80);
    }
    
    /**
     * Draw paused screen
     */
    _drawPaused() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, width, height);
        
        // Paused text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 36px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', width / 2, height / 2);
        
        ctx.font = '18px -apple-system, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Say "pause" or press ESC to resume', width / 2, height / 2 + 35);
    }
    
    /**
     * Emit score update
     */
    _emitScoreUpdate() {
        if (this.onScoreUpdate) {
            this.onScoreUpdate(this.score, this.highScore);
        }
    }
    
    /**
     * Emit state change
     */
    _emitStateChange(state) {
        if (this.onStateChange) {
            this.onStateChange(state);
        }
        
        // Draw appropriate screen
        if (state === 'paused') {
            this._draw();
            this._drawPaused();
        }
    }
    
    /**
     * Get current game state
     */
    getState() {
        if (!this.isRunning) {
            return 'stopped';
        }
        if (this.isPaused) {
            return 'paused';
        }
        return 'running';
    }
}

// Export for use
window.DemoGame = DemoGame;
