class Mech {
  constructor(x, y, playerId, colors) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = MECH_WIDTH;
    this.height = MECH_HEIGHT;
    this.playerId = playerId;
    this.colors = colors;
    
    this.health = MAX_HEALTH;
    this.maxHealth = MAX_HEALTH;
    this.energy = MAX_ENERGY;
    this.maxEnergy = MAX_ENERGY;
    
    this.facing = playerId === 1 ? 1 : -1;
    this.state = MECH_STATE.IDLE;
    this.stateTimer = 0;
    this.attackCooldown = 0;
    this.isDefending = false;
    this.hurtTimer = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.onGround = false;
    this.attackHit = false;
  }

  update(input, deltaTime) {
    if (this.hurtTimer > 0) {
      this.hurtTimer--;
      if (this.hurtTimer <= 0) {
        this.state = MECH_STATE.IDLE;
      }
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown--;
    }

    if (this.state !== MECH_STATE.HURT && this.state !== MECH_STATE.ATTACK) {
      this.handleInput(input);
    }

    this.applyPhysics();
    this.updateAnimation();
    this.regenerateEnergy();
  }

  handleInput(input) {
    let moving = false;
    this.isDefending = false;

    if (this.onGround && input.defend) {
      this.isDefending = true;
      this.state = MECH_STATE.DEFEND;
      this.vx = 0;
      return;
    }

    if (input.attack && this.attackCooldown <= 0 && this.onGround) {
      this.attack();
      return;
    }

    if (input.left) {
      this.vx = -MECH_SPEED;
      this.facing = -1;
      moving = true;
    } else if (input.right) {
      this.vx = MECH_SPEED;
      this.facing = 1;
      moving = true;
    } else {
      this.vx *= 0.8;
      if (Math.abs(this.vx) < 0.1) this.vx = 0;
    }

    if (input.jump && this.onGround) {
      this.vy = JUMP_FORCE;
      this.onGround = false;
      this.state = MECH_STATE.JUMP;
    }

    if (this.onGround) {
      if (moving) {
        this.state = MECH_STATE.WALK;
      } else {
        this.state = MECH_STATE.IDLE;
      }
    }
  }

  applyPhysics() {
    this.vy += GRAVITY;
    
    this.x += this.vx;
    this.y += this.vy;

    if (this.y + this.height >= GROUND_Y) {
      this.y = GROUND_Y - this.height;
      this.vy = 0;
      if (!this.onGround && this.state === MECH_STATE.JUMP) {
        this.state = MECH_STATE.IDLE;
      }
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CANVAS_WIDTH) this.x = CANVAS_WIDTH - this.width;

    if (this.state === MECH_STATE.ATTACK) {
      this.stateTimer--;
      if (this.stateTimer <= 0) {
        this.state = MECH_STATE.IDLE;
        this.attackHit = false;
      }
    }
  }

  attack() {
    this.state = MECH_STATE.ATTACK;
    this.stateTimer = ATTACK_DURATION;
    this.attackCooldown = ATTACK_COOLDOWN;
    this.attackHit = false;
    this.vx = 0;
  }

  takeDamage(damage, attackerFacing) {
    if (this.hurtTimer > 0) return false;

    let actualDamage = damage;
    if (this.isDefending) {
      actualDamage = damage * DEFEND_DAMAGE_REDUCTION;
    }

    this.health -= actualDamage;
    if (this.health < 0) this.health = 0;

    this.hurtTimer = HURT_INVINCIBLE;
    this.state = MECH_STATE.HURT;
    this.vx = attackerFacing * KNOCKBACK_FORCE;
    this.vy = -3;
    this.onGround = false;

    return true;
  }

  regenerateEnergy() {
    if (this.energy < this.maxEnergy) {
      this.energy += 0.1;
      if (this.energy > this.maxEnergy) this.energy = this.maxEnergy;
    }
  }

  updateAnimation() {
    this.animTimer++;
    const frameSpeed = this.state === MECH_STATE.WALK ? 8 : 12;
    if (this.animTimer >= frameSpeed) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }
  }

  getHitbox() {
    if (this.state !== MECH_STATE.ATTACK) return null;
    
    const attackRange = 40;
    const attackWidth = 30;
    const attackHeight = 40;
    
    let hitboxX;
    if (this.facing === 1) {
      hitboxX = this.x + this.width;
    } else {
      hitboxX = this.x - attackWidth;
    }
    
    return {
      x: hitboxX,
      y: this.y + 15,
      width: attackRange,
      height: attackHeight
    };
  }

  getBodybox() {
    return {
      x: this.x + 8,
      y: this.y + 8,
      width: this.width - 16,
      height: this.height - 12
    };
  }

  isDead() {
    return this.health <= 0;
  }
}