class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    
    this.gameState = GAME_STATE.START;
    this.winner = null;
    this.time = 0;
    
    this.screenShake = { x: 0, y: 0, intensity: 0, duration: 0 };
    
    this.input = new InputManager();
    this.renderer = new Renderer(this.ctx);
    
    this.mech1 = null;
    this.mech2 = null;
    
    this.particles = [];
    
    this.init();
  }

  init() {
    this.resetMechs();
    this.gameLoop();
  }

  resetMechs() {
    this.mech1 = new Mech(
      120,
      GROUND_Y - MECH_HEIGHT,
      1,
      COLORS.player1
    );
    this.mech2 = new Mech(
      CANVAS_WIDTH - 120 - MECH_WIDTH,
      GROUND_Y - MECH_HEIGHT,
      2,
      COLORS.player2
    );
    this.particles = [];
  }

  reset() {
    this.resetMechs();
    this.gameState = GAME_STATE.PLAYING;
    this.winner = null;
    this.screenShake.intensity = 0;
  }

  addScreenShake(intensity, duration) {
    this.screenShake.intensity = Math.max(this.screenShake.intensity, intensity);
    this.screenShake.duration = Math.max(this.screenShake.duration, duration);
  }

  addHitParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 2,
        size: 2 + Math.floor(Math.random() * 3),
        color: color,
        life: 20 + Math.floor(Math.random() * 15)
      });
    }
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3;
      p.life--;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  drawParticles() {
    this.particles.forEach(p => {
      const alpha = p.life / 35;
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = alpha;
      this.ctx.fillRect(
        Math.floor(p.x),
        Math.floor(p.y),
        p.size,
        p.size
      );
    });
    this.ctx.globalAlpha = 1;
  }

  checkCollision(box1, box2) {
    return box1.x < box2.x + box2.width &&
           box1.x + box1.width > box2.x &&
           box1.y < box2.y + box2.height &&
           box1.y + box1.height > box2.y;
  }

  handleAttacks() {
    const hitbox1 = this.mech1.getHitbox();
    const hitbox2 = this.mech2.getHitbox();
    const body1 = this.mech1.getBodybox();
    const body2 = this.mech2.getBodybox();

    if (hitbox1 && !this.mech1.attackHit) {
      if (this.checkCollision(hitbox1, body2)) {
        const hit = this.mech2.takeDamage(ATTACK_DAMAGE, this.mech1.facing);
        if (hit) {
          this.mech1.attackHit = true;
          this.addScreenShake(5, 10);
          const hitX = this.mech2.x + this.mech2.width / 2;
          const hitY = this.mech2.y + this.mech2.height / 3;
          this.addHitParticles(hitX, hitY, '#ffcc00');
          this.addHitParticles(hitX, hitY, '#ff6600');
        }
      }
    }

    if (hitbox2 && !this.mech2.attackHit) {
      if (this.checkCollision(hitbox2, body1)) {
        const hit = this.mech1.takeDamage(ATTACK_DAMAGE, this.mech2.facing);
        if (hit) {
          this.mech2.attackHit = true;
          this.addScreenShake(5, 10);
          const hitX = this.mech1.x + this.mech1.width / 2;
          const hitY = this.mech1.y + this.mech1.height / 3;
          this.addHitParticles(hitX, hitY, '#ffcc00');
          this.addHitParticles(hitX, hitY, '#ff6600');
        }
      }
    }
  }

  resolveBodyCollision() {
    const body1 = this.mech1.getBodybox();
    const body2 = this.mech2.getBodybox();

    if (this.checkCollision(body1, body2)) {
      const overlapLeft = (body1.x + body1.width) - body2.x;
      const overlapRight = (body2.x + body2.width) - body1.x;
      
      if (overlapLeft < overlapRight) {
        const push = overlapLeft / 2;
        this.mech1.x -= push;
        this.mech2.x += push;
      } else {
        const push = overlapRight / 2;
        this.mech1.x += push;
        this.mech2.x -= push;
      }
    }
  }

  update(deltaTime) {
    this.time++;

    if (this.gameState === GAME_STATE.START) {
      if (this.input.wasPressed('Space')) {
        this.reset();
      }
      return;
    }

    if (this.gameState === GAME_STATE.OVER) {
      if (this.input.wasPressed('KeyR')) {
        this.reset();
      }
      return;
    }

    const p1Input = this.input.getP1Input();
    const p2Input = this.input.getP2Input();

    this.mech1.update(p1Input, deltaTime);
    this.mech2.update(p2Input, deltaTime);

    this.resolveBodyCollision();
    this.handleAttacks();
    this.updateParticles();

    if (this.mech1.isDead()) {
      this.gameState = GAME_STATE.OVER;
      this.winner = 2;
      this.addScreenShake(10, 30);
    } else if (this.mech2.isDead()) {
      this.gameState = GAME_STATE.OVER;
      this.winner = 1;
      this.addScreenShake(10, 30);
    }

    if (this.screenShake.duration > 0) {
      this.screenShake.duration--;
      const intensity = this.screenShake.intensity * (this.screenShake.duration / 30);
      this.screenShake.x = (Math.random() - 0.5) * intensity * 2;
      this.screenShake.y = (Math.random() - 0.5) * intensity * 2;
    } else {
      this.screenShake.x = 0;
      this.screenShake.y = 0;
      this.screenShake.intensity = 0;
    }

    this.input.clearPressed();
  }

  render() {
    this.renderer.clear();
    this.renderer.drawBackground(this.time);

    if (this.gameState !== GAME_STATE.START) {
      this.renderer.drawScreenShake(this.screenShake);
      
      this.drawParticles();
      
      this.renderer.drawMech(this.mech1, this.time);
      this.renderer.drawMech(this.mech2, this.time);
      
      this.renderer.resetScreenShake();

      this.renderer.drawHealthBar(this.mech1, true);
      this.renderer.drawHealthBar(this.mech2, false);
      this.renderer.drawEnergyBar(this.mech1, true);
      this.renderer.drawEnergyBar(this.mech2, false);
    }

    if (this.gameState === GAME_STATE.START) {
      this.renderer.drawStartScreen(this.time);
    } else if (this.gameState === GAME_STATE.OVER) {
      this.renderer.drawGameOverScreen(this.winner, this.time);
    }
  }

  gameLoop() {
    this.update(1);
    this.render();
    requestAnimationFrame(() => this.gameLoop());
  }
}

window.addEventListener('load', () => {
  const game = new Game();
});