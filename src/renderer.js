class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.stars = this.generateStars();
    this.buildings = this.generateBuildings();
  }

  generateStars() {
    const stars = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * (GROUND_Y - 50),
        size: Math.random() > 0.7 ? 2 : 1,
        twinkle: Math.random() * Math.PI * 2
      });
    }
    return stars;
  }

  generateBuildings() {
    const buildings = [];
    let x = -20;
    while (x < CANVAS_WIDTH + 40) {
      const width = 40 + Math.floor(Math.random() * 60);
      const height = 80 + Math.floor(Math.random() * 120);
      buildings.push({ x, width, height });
      x += width + 10 + Math.floor(Math.random() * 20);
    }
    return buildings;
  }

  clear() {
    this.ctx.fillStyle = COLORS.background;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawBackground(time) {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    gradient.addColorStop(0, '#0a0a1a');
    gradient.addColorStop(0.5, '#1a1a3a');
    gradient.addColorStop(1, '#2a1a3a');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

    this.stars.forEach((star, i) => {
      const alpha = 0.3 + 0.7 * Math.abs(Math.sin(time * 0.002 + star.twinkle));
      this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      this.ctx.fillRect(
        Math.floor(star.x),
        Math.floor(star.y),
        star.size,
        star.size
      );
    });

    this.buildings.forEach(building => {
      const buildingY = GROUND_Y - building.height;
      
      this.ctx.fillStyle = '#1a1a2e';
      this.ctx.fillRect(
        Math.floor(building.x),
        Math.floor(buildingY),
        building.width,
        building.height
      );

      this.ctx.fillStyle = '#2a2a4e';
      this.ctx.fillRect(
        Math.floor(building.x),
        Math.floor(buildingY),
        building.width,
        4
      );

      for (let wy = buildingY + 12; wy < GROUND_Y - 12; wy += 16) {
        for (let wx = building.x + 6; wx < building.x + building.width - 6; wx += 12) {
          if (Math.random() > 0.4) {
            const windowAlpha = 0.3 + Math.random() * 0.5;
            this.ctx.fillStyle = `rgba(255, 220, 100, ${windowAlpha})`;
            this.ctx.fillRect(Math.floor(wx), Math.floor(wy), 4, 6);
          }
        }
      }
    });

    this.ctx.fillStyle = COLORS.ground;
    this.ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

    this.ctx.fillStyle = COLORS.groundLine;
    this.ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 2);

    for (let x = 0; x < CANVAS_WIDTH; x += 32) {
      this.ctx.fillStyle = '#3d3d5c';
      this.ctx.fillRect(x, GROUND_Y + 8, 16, 2);
      this.ctx.fillRect(x + 8, GROUND_Y + 20, 12, 2);
    }
  }

  drawMech(mech, time) {
    const ctx = this.ctx;
    const { x, y, width, height, colors, facing, state, animFrame, hurtTimer, isDefending } = mech;

    if (hurtTimer > 0 && Math.floor(hurtTimer / 3) % 2 === 0) {
      return;
    }

    ctx.save();
    
    const centerX = x + width / 2;
    const baseY = y + height;

    const bobOffset = state === MECH_STATE.WALK ? Math.sin(animFrame * Math.PI / 2) * 2 : 0;
    const legOffset = state === MECH_STATE.WALK ? Math.sin(animFrame * Math.PI / 2) * 4 : 0;

    const drawPixel = (px, py, pw, ph, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(px), Math.floor(py), pw, ph);
    };

    const bodyY = y + 16 + bobOffset;
    const bodyWidth = 36;
    const bodyHeight = 28;
    const bodyX = x + (width - bodyWidth) / 2;

    const legY = y + 44 + bobOffset;
    const legWidth = 12;
    const legHeight = 20;
    const leftLegX = x + 10;
    const rightLegX = x + width - 10 - legWidth;

    drawPixel(leftLegX - legOffset / 2, legY, legWidth, legHeight - Math.abs(legOffset), colors.dark);
    drawPixel(rightLegX + legOffset / 2, legY, legWidth, legHeight - Math.abs(legOffset), colors.dark);
    
    drawPixel(leftLegX - legOffset / 2 + 2, legY, legWidth - 4, 4, colors.secondary);
    drawPixel(rightLegX + legOffset / 2 + 2, legY, legWidth - 4, 4, colors.secondary);

    const footY = baseY - 4;
    drawPixel(leftLegX - legOffset / 2 - 2, footY, legWidth + 4, 4, colors.dark);
    drawPixel(rightLegX + legOffset / 2 - 2, footY, legWidth + 4, 4, colors.dark);

    drawPixel(bodyX, bodyY, bodyWidth, bodyHeight, colors.primary);
    drawPixel(bodyX + 2, bodyY + 2, bodyWidth - 4, 4, colors.accent);
    drawPixel(bodyX + 2, bodyY + bodyHeight - 6, bodyWidth - 4, 4, colors.secondary);
    drawPixel(bodyX + 4, bodyY + 8, 8, 4, colors.dark);
    drawPixel(bodyX + bodyWidth - 12, bodyY + 8, 8, 4, colors.dark);

    const headY = bodyY - 14;
    const headWidth = 24;
    const headHeight = 16;
    const headX = x + (width - headWidth) / 2;

    drawPixel(headX, headY, headWidth, headHeight, colors.primary);
    drawPixel(headX + 2, headY + 2, headWidth - 4, 4, colors.accent);

    const eyeY = headY + 6;
    const eyeWidth = 6;
    const eyeHeight = 4;
    if (facing === 1) {
      drawPixel(headX + headWidth - 10, eyeY, eyeWidth, eyeHeight, '#ffff00');
      drawPixel(headX + headWidth - 9, eyeY + 1, 2, 2, '#ffffff');
    } else {
      drawPixel(headX + 4, eyeY, eyeWidth, eyeHeight, '#ffff00');
      drawPixel(headX + 5, eyeY + 1, 2, 2, '#ffffff');
    }

    const antennaX = facing === 1 ? headX + headWidth - 6 : headX + 2;
    drawPixel(antennaX, headY - 6, 2, 6, colors.secondary);
    drawPixel(antennaX - 1, headY - 8, 4, 2, '#ff0000');

    const armWidth = 10;
    const armHeight = 20;
    
    if (state === MECH_STATE.ATTACK) {
      const attackProgress = 1 - (mech.stateTimer / ATTACK_DURATION);
      const punchExtend = Math.sin(attackProgress * Math.PI) * 24;
      
      if (facing === 1) {
        const armX = bodyX + bodyWidth - 2;
        drawPixel(armX + punchExtend, bodyY + 6, armWidth + 4, armHeight - 4, colors.primary);
        drawPixel(armX + punchExtend + 2, bodyY + 8, armWidth, 4, colors.accent);
        drawPixel(armX + punchExtend + armWidth + 2, bodyY + 4, 12, 16, colors.dark);
        drawPixel(armX + punchExtend + armWidth + 4, bodyY + 6, 8, 4, colors.accent);
        
        if (attackProgress > 0.3 && attackProgress < 0.7) {
          ctx.fillStyle = 'rgba(255, 255, 100, 0.6)';
          ctx.fillRect(armX + punchExtend + armWidth + 10, bodyY + 2, 20, 20);
          ctx.fillStyle = 'rgba(255, 200, 50, 0.8)';
          ctx.fillRect(armX + punchExtend + armWidth + 14, bodyY + 6, 12, 12);
        }
      } else {
        const armX = bodyX - armWidth - 2;
        drawPixel(armX - punchExtend, bodyY + 6, armWidth + 4, armHeight - 4, colors.primary);
        drawPixel(armX - punchExtend + 2, bodyY + 8, armWidth, 4, colors.accent);
        drawPixel(armX - punchExtend - 14, bodyY + 4, 12, 16, colors.dark);
        drawPixel(armX - punchExtend - 12, bodyY + 6, 8, 4, colors.accent);
        
        if (attackProgress > 0.3 && attackProgress < 0.7) {
          ctx.fillStyle = 'rgba(255, 255, 100, 0.6)';
          ctx.fillRect(armX - punchExtend - 30, bodyY + 2, 20, 20);
          ctx.fillStyle = 'rgba(255, 200, 50, 0.8)';
          ctx.fillRect(armX - punchExtend - 26, bodyY + 6, 12, 12);
        }
      }
    } else if (isDefending) {
      const shieldX = facing === 1 ? bodyX + bodyWidth - 4 : bodyX - 18;
      drawPixel(shieldX, bodyY - 4, 18, bodyHeight + 8, 'rgba(100, 200, 255, 0.7)');
      drawPixel(shieldX + 2, bodyY - 2, 14, bodyHeight + 4, 'rgba(150, 220, 255, 0.5)');
      drawPixel(shieldX + 6, bodyY + 4, 6, bodyHeight - 8, 'rgba(200, 240, 255, 0.3)');
    } else {
      const leftArmX = bodyX - armWidth + 2;
      const rightArmX = bodyX + bodyWidth - 4;
      const armBob = state === MECH_STATE.WALK ? Math.sin(animFrame * Math.PI / 2 + Math.PI) * 3 : 0;
      
      drawPixel(leftArmX, bodyY + 8 + armBob, armWidth, armHeight, colors.secondary);
      drawPixel(leftArmX + 2, bodyY + 10 + armBob, armWidth - 4, 4, colors.accent);
      
      drawPixel(rightArmX, bodyY + 8 - armBob, armWidth, armHeight, colors.secondary);
      drawPixel(rightArmX + 2, bodyY + 10 - armBob, armWidth - 4, 4, colors.accent);
    }

    ctx.restore();
  }

  drawHealthBar(mech, isLeft) {
    const ctx = this.ctx;
    const barWidth = 200;
    const barHeight = 20;
    const y = 20;
    const x = isLeft ? 30 : CANVAS_WIDTH - 30 - barWidth;

    ctx.fillStyle = '#222233';
    ctx.fillRect(x - 2, y - 2, barWidth + 4, barHeight + 4);

    ctx.fillStyle = COLORS.healthBar.bg;
    ctx.fillRect(x, y, barWidth, barHeight);

    const healthPercent = mech.health / mech.maxHealth;
    const fillWidth = Math.floor(barWidth * healthPercent);
    
    let healthColor = COLORS.healthBar.fill;
    if (healthPercent < 0.3) {
      healthColor = '#ff4444';
    } else if (healthPercent < 0.6) {
      healthColor = '#ffaa00';
    }
    
    ctx.fillStyle = healthColor;
    if (isLeft) {
      ctx.fillRect(x, y, fillWidth, barHeight);
    } else {
      ctx.fillRect(x + barWidth - fillWidth, y, fillWidth, barHeight);
    }

    ctx.fillStyle = COLORS.healthBar.border;
    ctx.fillRect(x, y, barWidth, 2);
    ctx.fillRect(x, y + barHeight - 2, barWidth, 2);
    ctx.fillRect(x, y, 2, barHeight);
    ctx.fillRect(x + barWidth - 2, y, 2, barHeight);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.textBaseline = 'middle';
    if (isLeft) {
      ctx.textAlign = 'left';
      ctx.fillText(`P1`, x + 8, y + barHeight / 2);
    } else {
      ctx.textAlign = 'right';
      ctx.fillText(`P2`, x + barWidth - 8, y + barHeight / 2);
    }

    const healthText = `${Math.ceil(mech.health)}/${mech.maxHealth}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(healthText, x + barWidth / 2, y + barHeight / 2);
  }

  drawEnergyBar(mech, isLeft) {
    const ctx = this.ctx;
    const barWidth = 200;
    const barHeight = 8;
    const y = 48;
    const x = isLeft ? 30 : CANVAS_WIDTH - 30 - barWidth;

    ctx.fillStyle = COLORS.energyBar.bg;
    ctx.fillRect(x, y, barWidth, barHeight);

    const energyPercent = mech.energy / mech.maxEnergy;
    const fillWidth = Math.floor(barWidth * energyPercent);
    
    ctx.fillStyle = COLORS.energyBar.fill;
    if (isLeft) {
      ctx.fillRect(x, y, fillWidth, barHeight);
    } else {
      ctx.fillRect(x + barWidth - fillWidth, y, fillWidth, barHeight);
    }

    ctx.strokeStyle = COLORS.energyBar.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, barWidth - 1, barHeight - 1);
  }

  drawStartScreen(time) {
    const ctx = this.ctx;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const titleY = 120;
    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 48px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 10;
    ctx.fillText('MECH VS COMBAT', CANVAS_WIDTH / 2, titleY);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffcc00';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText('像素机甲对战', CANVAS_WIDTH / 2, titleY + 45);

    const controlsY = 220;
    ctx.fillStyle = '#8888aa';
    ctx.font = '14px "Courier New", monospace';
    
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4a9eff';
    ctx.fillText('玩家1 (P1)', 150, controlsY);
    ctx.fillStyle = '#aaaacc';
    ctx.fillText('移动: A / D', 150, controlsY + 25);
    ctx.fillText('跳跃: W', 150, controlsY + 45);
    ctx.fillText('攻击: F', 150, controlsY + 65);
    ctx.fillText('防御: G', 150, controlsY + 85);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff4a4a';
    ctx.fillText('玩家2 (P2)', CANVAS_WIDTH - 150, controlsY);
    ctx.fillStyle = '#aaaacc';
    ctx.fillText('移动: ← / →', CANVAS_WIDTH - 150, controlsY + 25);
    ctx.fillText('跳跃: ↑', CANVAS_WIDTH - 150, controlsY + 45);
    ctx.fillText('攻击: K', CANVAS_WIDTH - 150, controlsY + 65);
    ctx.fillText('防御: L', CANVAS_WIDTH - 150, controlsY + 85);

    const blinkAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.005));
    ctx.fillStyle = `rgba(0, 255, 136, ${blinkAlpha})`;
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('按 空格键 开始游戏', CANVAS_WIDTH / 2, 380);
  }

  drawGameOverScreen(winner, time) {
    const ctx = this.ctx;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const winnerColor = winner === 1 ? '#4a9eff' : '#ff4a4a';
    const winnerText = winner === 1 ? '玩家 1 胜利!' : '玩家 2 胜利!';

    const blinkAlpha = 0.6 + 0.4 * Math.abs(Math.sin(time * 0.008));
    ctx.fillStyle = `rgba(255, 215, 0, ${blinkAlpha})`;
    ctx.font = 'bold 52px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = winnerColor;
    ctx.shadowBlur = 20;
    ctx.fillText('K.O.!', CANVAS_WIDTH / 2, 140);
    ctx.shadowBlur = 0;

    ctx.fillStyle = winnerColor;
    ctx.font = 'bold 32px "Courier New", monospace';
    ctx.fillText(winnerText, CANVAS_WIDTH / 2, 210);

    const trophyY = 280;
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(CANVAS_WIDTH / 2 - 20, trophyY - 30, 40, 40);
    ctx.fillStyle = '#ffec8b';
    ctx.fillRect(CANVAS_WIDTH / 2 - 16, trophyY - 26, 32, 8);
    ctx.fillStyle = '#daa520';
    ctx.fillRect(CANVAS_WIDTH / 2 - 8, trophyY + 10, 16, 20);
    ctx.fillRect(CANVAS_WIDTH / 2 - 16, trophyY + 28, 32, 6);

    const restartBlink = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.005));
    ctx.fillStyle = `rgba(0, 255, 136, ${restartBlink})`;
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('按 R 键重新开始', CANVAS_WIDTH / 2, 380);
  }

  drawScreenShake(offset) {
    this.ctx.save();
    this.ctx.translate(offset.x, offset.y);
  }

  resetScreenShake() {
    this.ctx.restore();
  }
}