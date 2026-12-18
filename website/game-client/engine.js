// =======================================================================
// CLASH OF BYTES: 2D COMBAT GAME ENGINE
// 60 FPS Fixed-Timestep Loop, AABB Collision, HUD & Match Persistence
// Enhanced with Pushbox Separation, Arcade Lag-Damage Trails & Combo VFX
// =======================================================================

import { ARENA, INPUT_MAPPINGS } from './constants.js';
import { Fighter } from './fighter.js';
import { ParticleSystem } from './particles.js';
import { sounds } from './audio.js';

export class ClashGameEngine {
  constructor(
    canvas,
    p1Config = { id: 4, name: 'Cyber Brawler' },
    p2Config = { id: 3, name: 'Shadow Ninja' },
    onMatchEnd = null,
    options = {}
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onMatchEnd = onMatchEnd;

    this.p1CharId = p1Config.id;
    this.p2CharId = p2Config.id;
    this.p1Name = p1Config.name || 'Player 1';
    this.p2Name = p2Config.name || 'Player 2';

    // Match Options (from Launcher / Character Selection)
    this.arenaTheme = options.arenaTheme || 'MANSION'; // 'MANSION' | 'DOJO' | 'CYBER'
    this.totalRounds = Number(options.totalRounds || 3);
    this.roundsToWin = Math.max(1, Math.ceil(this.totalRounds / 2));
    this.maxRoundSeconds = Number(options.roundSeconds || ARENA.ROUND_TIME_SECONDS);
    this.tutorialMode = Boolean(options.tutorialMode);
    this.debugHitboxes = false;

    // Entities
    this.p1 = new Fighter(1, this.p1CharId, 220, true);
    this.p2 = new Fighter(2, this.p2CharId, ARENA.WIDTH - 220, false);
    this.particles = new ParticleSystem();

    // Round Management
    this.roundNumber = 1;
    this.roundTimer = this.maxRoundSeconds;
    this.roundState = 'INTRO'; // 'INTRO', 'FIGHTING', 'ROUND_OVER', 'MATCH_OVER'
    this.roundStateTimer = 1.6;
    this.roundWinner = null;
    this.matchWinner = null;
    this.roundHistory = [];

    // Keys State
    this.activeKeys = new Set();
    this.p1Input = { left: false, right: false, jump: false, block: false, attack: false, defence: false, lightAttack: false, heavyAttack: false, special: false };
    this.p2Input = { left: false, right: false, jump: false, block: false, attack: false, defence: false, lightAttack: false, heavyAttack: false, special: false };

    // Loop
    this.isRunning = false;
    this.lastTime = 0;
    this.boundLoop = this.loop.bind(this);
    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);
  }

  start() {
    this.canvas.width = ARENA.WIDTH;
    this.canvas.height = ARENA.HEIGHT;
    this.isRunning = true;
    this.lastTime = performance.now();

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);

    sounds.init();
    sounds.playRoundStart();

    requestAnimationFrame(this.boundLoop);
  }

  stop() {
    this.isRunning = false;
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
  }

  handleKeyDown(e) {
    sounds.init();
    this.activeKeys.add(e.code);
    this.updateInputs();

    if (!e.repeat) {
      if (e.code === 'KeyM' || e.code === 'F3') {
        this.tutorialMode = !this.tutorialMode;
        e.preventDefault();
      } else if (e.code === 'F1') {
        this.debugHitboxes = !this.debugHitboxes;
        e.preventDefault();
      }
    }

    // Prevent default browser scrolling and shortcuts for fighting keys
    const combatKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyK', 'KeyL', 'F1', 'F3'];
    if (combatKeys.includes(e.code)) {
      e.preventDefault();
    }
  }

  handleKeyUp(e) {
    this.activeKeys.delete(e.code);
    this.updateInputs();
  }

  updateInputs() {
    const k = this.activeKeys;
    const m1 = INPUT_MAPPINGS.PLAYER_1;
    const m2 = INPUT_MAPPINGS.PLAYER_2;

    this.p1Input = {
      left: m1.LEFT.some(c => k.has(c)),
      right: m1.RIGHT.some(c => k.has(c)),
      jump: m1.JUMP.some(c => k.has(c)),
      attack: (m1.ATTACK || m1.LIGHT_ATTACK).some(c => k.has(c)),
      defence: (m1.DEFENCE || m1.BLOCK).some(c => k.has(c)),
      block: (m1.DEFENCE || m1.BLOCK).some(c => k.has(c)),
      lightAttack: (m1.ATTACK || m1.LIGHT_ATTACK).some(c => k.has(c)),
      heavyAttack: (m1.ATTACK || m1.HEAVY_ATTACK).some(c => k.has(c)),
      special: (m1.SPECIAL || m1.ATTACK).some(c => k.has(c)),
    };

    this.p2Input = {
      left: m2.LEFT.some(c => k.has(c)),
      right: m2.RIGHT.some(c => k.has(c)),
      jump: m2.JUMP.some(c => k.has(c)),
      attack: (m2.ATTACK || m2.LIGHT_ATTACK).some(c => k.has(c)),
      defence: (m2.DEFENCE || m2.BLOCK).some(c => k.has(c)),
      block: (m2.DEFENCE || m2.BLOCK).some(c => k.has(c)),
      lightAttack: (m2.ATTACK || m2.LIGHT_ATTACK).some(c => k.has(c)),
      heavyAttack: (m2.ATTACK || m2.HEAVY_ATTACK).some(c => k.has(c)),
      special: (m2.SPECIAL || m2.ATTACK).some(c => k.has(c)),
    };
  }

  loop(currentTime) {
    if (!this.isRunning) return;

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.05); // Cap to 50ms to prevent spiral
    this.lastTime = currentTime;

    this.update(dt);
    this.render();

    requestAnimationFrame(this.boundLoop);
  }

  update(dt) {
    this.particles.update();

    if (this.roundState === 'INTRO') {
      this.roundStateTimer -= dt;
      if (this.roundStateTimer <= 0) {
        this.roundState = 'FIGHTING';
      }
      return;
    }

    if (this.roundState === 'ROUND_OVER') {
      this.roundStateTimer -= dt;
      if (this.roundStateTimer <= 0) {
        this.prepareNextRound();
      }
      return;
    }

    if (this.roundState === 'MATCH_OVER') {
      return;
    }

    // FIGHTING STATE
    if (this.maxRoundSeconds < 999) {
      this.roundTimer = Math.max(0, this.roundTimer - dt);
    }

    // Update Entities
    this.p1.update(dt, this.p2, this.p1Input, this.particles, sounds);
    this.p2.update(dt, this.p1, this.p2Input, this.particles, sounds);

    // Sparring HP regeneration in Practice Dojo / Tutorial Mode
    if (this.arenaTheme === 'DOJO' || this.tutorialMode) {
      if (this.p1.hp > 0 && this.p1.hp < this.p1.maxHp * 0.4) {
        this.p1.hp = Math.min(this.p1.maxHp, this.p1.hp + dt * 22);
      }
      if (this.p2.hp > 0 && this.p2.hp < this.p2.maxHp * 0.4) {
        this.p2.hp = Math.min(this.p2.maxHp, this.p2.hp + dt * 22);
      }
    }

    // Pushbox collision to keep fighters from clipping into each other
    const minDistance = (this.p1.width + this.p2.width) * 0.42;
    const dist = Math.abs(this.p1.x - this.p2.x);
    if (dist < minDistance && this.p1.grounded && this.p2.grounded) {
      const push = (minDistance - dist) / 2;
      if (this.p1.x < this.p2.x) {
        this.p1.x = Math.max(40 + this.p1.width / 2, this.p1.x - push);
        this.p2.x = Math.min(ARENA.WIDTH - 40 - this.p2.width / 2, this.p2.x + push);
      } else {
        this.p1.x = Math.min(ARENA.WIDTH - 40 - this.p1.width / 2, this.p1.x + push);
        this.p2.x = Math.max(40 + this.p2.width / 2, this.p2.x - push);
      }
    }

    // Collision Detection: P1 attack against P2 hurtbox
    this.checkCollisions(this.p1, this.p2);
    this.checkCollisions(this.p2, this.p1);

    // Check Round Termination Conditions (HP <= 0 or Timer == 0)
    if (this.p1.hp <= 0 || this.p2.hp <= 0 || (this.maxRoundSeconds < 999 && this.roundTimer <= 0)) {
      this.finishRound();
    }
  }

  checkCollisions(attacker, defender) {
    const hitbox = attacker.getHitbox();
    if (!hitbox || attacker.hasHitOpponent) return;

    const hurtbox = defender.getHurtbox();

    // AABB Intersection Check
    if (
      hitbox.x < hurtbox.x + hurtbox.w &&
      hitbox.x + hitbox.w > hurtbox.x &&
      hitbox.y < hurtbox.y + hurtbox.h &&
      hitbox.y + hitbox.h > hurtbox.y
    ) {
      attacker.hasHitOpponent = true;
      defender.takeDamage(hitbox, attacker, this.particles, sounds);
    }
  }

  finishRound() {
    this.roundState = 'ROUND_OVER';
    this.roundStateTimer = 3.0; // 3 seconds victory screen

    let winnerNum = 0;
    if (this.p1.hp > this.p2.hp) {
      winnerNum = 1;
      this.p1.roundsWon++;
      this.roundWinner = this.p1;
    } else if (this.p2.hp > this.p1.hp) {
      winnerNum = 2;
      this.p2.roundsWon++;
      this.roundWinner = this.p2;
    } else {
      this.roundWinner = null; // Draw
    }

    // Save Round Telemetry
    this.roundHistory.push({
      roundNumber: this.roundNumber,
      winnerPlayerIndex: winnerNum,
      p1Score: this.p1.score,
      p2Score: this.p2.score,
    });

    // Check Match Win Condition
    if (this.p1.roundsWon >= this.roundsToWin) {
      this.matchWinner = 1;
      this.roundState = 'MATCH_OVER';
      sounds.playVictory();
      this.triggerMatchCompletion();
    } else if (this.p2.roundsWon >= this.roundsToWin) {
      this.matchWinner = 2;
      this.roundState = 'MATCH_OVER';
      sounds.playVictory();
      this.triggerMatchCompletion();
    }
  }

  prepareNextRound() {
    this.roundNumber++;
    this.roundTimer = this.maxRoundSeconds;
    this.roundState = 'INTRO';
    this.roundStateTimer = 1.6;
    this.roundWinner = null;

    this.p1.resetForRound(220, true);
    this.p2.resetForRound(ARENA.WIDTH - 220, false);
    this.particles.clear();

    sounds.playRoundStart();
  }

  triggerMatchCompletion() {
    if (this.onMatchEnd) {
      const payload = {
        winnerPlayerIndex: this.matchWinner,
        p1Score: this.p1.score,
        p2Score: this.p2.score,
        totalRounds: this.roundNumber,
        rounds: this.roundHistory,
      };
      this.onMatchEnd(payload);
    }
  }

  render() {
    const ctx = this.ctx;
    const w = ARENA.WIDTH;
    const h = ARENA.HEIGHT;

    ctx.clearRect(0, 0, w, h);

    // 1. Arena Backdrop
    if (this.arenaTheme === 'DOJO') {
      this.renderDojoArena(ctx, w, h);
    } else if (this.arenaTheme === 'CYBER') {
      this.renderCyberArena(ctx, w, h);
    } else {
      this.renderArena(ctx, w, h);
    }

    // 2. Entities
    this.p1.draw(ctx);
    this.p2.draw(ctx);

    // Optional AABB Hitbox Outlines ([F1])
    if (this.debugHitboxes) {
      this.renderDebugHitboxes(ctx);
    }

    // 3. VFX & Particles
    this.particles.draw(ctx);

    // 4. Arcade Fighting HUD
    this.renderHUD(ctx, w, h);

    // 5. Tutorial Mode Cues
    if (this.tutorialMode) {
      this.renderTutorialOverlays(ctx, w, h);
    }

    // 6. Round State Banners
    this.renderBanners(ctx, w, h);
  }

  renderDebugHitboxes(ctx) {
    ctx.save();
    [this.p1, this.p2].forEach((f) => {
      const hurt = f.getHurtbox();
      ctx.strokeStyle = '#33f233';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hurt.x, hurt.y, hurt.w, hurt.h);
      const hit = f.getHitbox();
      if (hit) {
        ctx.strokeStyle = '#ff2a2a';
        ctx.lineWidth = 2;
        ctx.strokeRect(hit.x, hit.y, hit.w, hit.h);
      }
    });
    ctx.restore();
  }

  renderTutorialOverlays(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 24, 0.88)';
    ctx.fillRect(w / 2 - 220, 4, 440, 18);
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(w / 2 - 220, 4, 440, 18);
    ctx.font = 'bold 10px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00ff88';
    ctx.fillText('TUTORIAL PRACTICE MODE | PRESS [M] OR [F3] FOR REAL FIGHT', w / 2, 16);

    const dist = Math.abs(this.p1.x - this.p2.x);
    const p1Cue = dist > 145 ? 'P1: APPROACH [D]' : 'P1: STRIKE [F] / DEF [G]';
    const p2Cue = dist > 145 ? 'P2: APPROACH [←]' : 'P2: STRIKE [K] / DEF [L]';

    const drawCue = (x, y, text, color) => {
      ctx.fillStyle = 'rgba(10, 18, 34, 0.88)';
      ctx.fillRect(x - 74, y, 148, 18);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x - 74, y, 148, 18);
      ctx.font = 'bold 10px "Orbitron", monospace';
      ctx.fillStyle = color;
      ctx.fillText(text, x, y + 12);
    };
    drawCue(this.p1.x, Math.max(84, this.p1.y - 36), p1Cue, '#00ff88');
    drawCue(this.p2.x, Math.max(84, this.p2.y - 36), p2Cue, '#33d9ff');
    ctx.restore();
  }

  renderDojoArena(ctx, w, h) {
    const floorTop = ARENA.GROUND_Y - 22;
    const bg = ctx.createLinearGradient(0, 0, 0, floorTop);
    bg.addColorStop(0, '#050d14');
    bg.addColorStop(1, '#0d1f2e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, floorTop);

    // Shoji wall panels & telemetry banner
    ctx.fillStyle = 'rgba(10, 25, 41, 0.9)';
    ctx.fillRect(230, 96, 500, 34);
    ctx.strokeStyle = '#33d9f2';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(230, 96, 500, 34);
    const dist = Math.abs(this.p1.x - this.p2.x);
    ctx.font = 'bold 12px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#33f2ff';
    ctx.fillText(`DOJO TELEMETRY | DIST: ${Math.round(dist)} px (${(dist / 60).toFixed(2)}m) | SPARRING REGEN ON`, w / 2, 117);

    // Dojo perspective grid floor (0m to 10m)
    const floorGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    floorGrad.addColorStop(0, '#142433');
    floorGrad.addColorStop(1, '#0a141f');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorTop, w, h - floorTop);

    ctx.strokeStyle = 'rgba(38, 115, 166, 0.55)';
    ctx.lineWidth = 1;
    const vpX = w / 2;
    const vpY = floorTop - 75;
    for (let gx = 60; gx <= w - 60; gx += 52) {
      ctx.beginPath();
      ctx.moveTo(gx, h);
      ctx.lineTo(vpX + (gx - vpX) * 0.45, vpY);
      ctx.stroke();
    }
    for (let gy = floorTop; gy <= h; gy += 18) {
      ctx.beginPath();
      ctx.moveTo(30, gy);
      ctx.lineTo(w - 30, gy);
      ctx.stroke();
    }

    // Meter markers (-5m .. +5m)
    ctx.font = 'bold 10px "Orbitron", monospace';
    ctx.textAlign = 'center';
    for (let m = -5; m <= 5; m++) {
      const mx = w / 2 + m * 60;
      ctx.fillStyle = '#33f273';
      ctx.fillRect(mx - 1, floorTop, 2, 14);
      ctx.fillText(m === 0 ? '0m' : `${Math.abs(m)}m`, mx, floorTop + 26);
    }

    // 145px Combat Sweet-Spot Ring
    const midX = (this.p1.x + this.p2.x) / 2;
    const inSweet = dist <= 145;
    ctx.strokeStyle = inSweet ? '#33f273' : '#d93333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(midX, ARENA.GROUND_Y - 6, 54, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = inSweet ? '#33fa80' : '#d95933';
    ctx.fillText('145px SWEET SPOT', midX, ARENA.GROUND_Y - 26);
  }

  renderCyberArena(ctx, w, h) {
    const floorTop = ARENA.GROUND_Y - 22;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, floorTop);
    skyGrad.addColorStop(0, '#040711');
    skyGrad.addColorStop(0.65, '#0b1329');
    skyGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, floorTop);

    ctx.fillStyle = '#090d1a';
    [[80, 140, 90], [200, 200, 130], [360, 120, 110], [520, 160, 140], [700, 100, 120], [840, 220, 80]].forEach(([bx, by, bw]) => {
      ctx.fillRect(bx, by, bw, floorTop - by);
    });
    ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
    for (let bx = 90; bx < 880; bx += 70) {
      for (let by = 180; by < floorTop - 20; by += 42) {
        if ((bx + by) % 3 === 0) ctx.fillRect(bx, by, 8, 14);
      }
    }

    const floorGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    floorGrad.addColorStop(0, '#0f172a');
    floorGrad.addColorStop(1, '#020617');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorTop, w, h - floorTop);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorTop);
    ctx.lineTo(w, floorTop);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, floorTop);
      ctx.lineTo(x + (x - w / 2) * 0.7, h);
      ctx.stroke();
    }
  }

  renderArena(ctx, w, h) {
    const floorTop = ARENA.GROUND_Y - 22; // 438
    const time = performance.now() / 1000;

    // 1. Dark Gothic Hall Wall Backdrop (Deep Indigo & Midnight Violet)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorTop);
    wallGrad.addColorStop(0, '#07050c');
    wallGrad.addColorStop(0.55, '#0c091a');
    wallGrad.addColorStop(1, '#120f24');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, floorTop);

    // 2. Three High Gothic Arched Stained Glass Windows + Volumetric Moonlight
    const winX = [180, 480, 780];
    winX.forEach((wx) => {
      const winTop = 50;
      const winW = 112;
      const winH = 225;

      // Stone window frame
      ctx.fillStyle = '#2b2636';
      ctx.fillRect(wx - winW / 2 - 6, winTop, winW + 12, winH + 6);
      ctx.strokeStyle = '#57506b';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx - winW / 2 - 6, winTop, winW + 12, winH + 6);

      // Arched top stone peak
      ctx.beginPath();
      ctx.moveTo(wx - winW / 2 - 6, winTop);
      ctx.lineTo(wx, winTop - 26);
      ctx.lineTo(wx + winW / 2 + 6, winTop);
      ctx.closePath();
      ctx.fillStyle = '#2b2636';
      ctx.fill();
      ctx.stroke();

      // Night sky stained glass gradient
      const glassGrad = ctx.createLinearGradient(wx, winTop - 20, wx, winTop + winH);
      glassGrad.addColorStop(0, '#263873');
      glassGrad.addColorStop(1, '#0d1433');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(wx - winW / 2, winTop + 4, winW, winH - 4);
      ctx.beginPath();
      ctx.moveTo(wx - winW / 2, winTop + 4);
      ctx.lineTo(wx, winTop - 18);
      ctx.lineTo(wx + winW / 2, winTop + 4);
      ctx.closePath();
      ctx.fill();

      // Leaded lattice mullions
      ctx.strokeStyle = '#3f4759';
      ctx.lineWidth = 1.5;
      for (let row = 1; row <= 5; row++) {
        const my = winTop + row * 38;
        ctx.beginPath();
        ctx.moveTo(wx - winW / 2, my);
        ctx.lineTo(wx + winW / 2, my);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(wx, winTop - 16);
      ctx.lineTo(wx, winTop + winH);
      ctx.stroke();

      // Soft volumetric moonlight beam
      const beamGrad = ctx.createLinearGradient(wx, winTop + 20, wx, floorTop);
      beamGrad.addColorStop(0, 'rgba(115, 165, 242, 0.11)');
      beamGrad.addColorStop(1, 'rgba(50, 102, 217, 0.015)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(wx - 34, winTop + 24);
      ctx.lineTo(wx + 34, winTop + 24);
      ctx.lineTo(wx + 82, floorTop);
      ctx.lineTo(wx - 82, floorTop);
      ctx.closePath();
      ctx.fill();
    });

    // 3. Ornate Classical Oil Paintings in Gilded Gold Baroque Frames
    [98, 638].forEach((px) => {
      ctx.fillStyle = '#e0bd40';
      ctx.fillRect(px, 195, 68, 90);
      ctx.strokeStyle = '#8c6b1f';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px, 195, 68, 90);

      const canvasGrad = ctx.createLinearGradient(px + 6, 201, px + 6, 279);
      canvasGrad.addColorStop(0, '#472e1f');
      canvasGrad.addColorStop(1, '#1f140f');
      ctx.fillStyle = canvasGrad;
      ctx.fillRect(px + 6, 201, 56, 78);

      // Portrait silhouette
      ctx.fillStyle = '#735238';
      ctx.fillRect(px + 24, 224, 20, 22);
      ctx.fillStyle = '#593826';
      ctx.beginPath();
      ctx.moveTo(px + 15, 276);
      ctx.lineTo(px + 53, 276);
      ctx.lineTo(px + 34, 244);
      ctx.closePath();
      ctx.fill();
    });

    // 4. Victorian Dark Mahogany Wood Wainscoting along back wall
    const wainscotGrad = ctx.createLinearGradient(0, floorTop - 68, 0, floorTop);
    wainscotGrad.addColorStop(0, '#472919');
    wainscotGrad.addColorStop(1, '#2e1a0f');
    ctx.fillStyle = wainscotGrad;
    ctx.fillRect(30, floorTop - 68, w - 60, 68);
    ctx.fillStyle = '#1f120a';
    for (let px = 45; px < w - 45; px += 30) {
      ctx.fillRect(px, floorTop - 64, 2, 62);
    }
    ctx.fillStyle = '#d9b840';
    ctx.fillRect(30, floorTop - 71, w - 60, 4);

    // 5. Carved Stone Fireplace with Animated Roaring Flames & Sparks
    const fX = 345;
    const fY = floorTop - 120;
    ctx.fillStyle = '#403d47';
    ctx.fillRect(fX, fY, 135, 120);
    ctx.strokeStyle = '#736b7a';
    ctx.lineWidth = 2;
    ctx.strokeRect(fX, fY, 135, 120);

    // Mantel shelf with gold trim
    ctx.fillStyle = '#595261';
    ctx.fillRect(fX - 8, fY - 12, 151, 13);
    ctx.fillStyle = '#d9b840';
    ctx.fillRect(fX - 6, fY - 4, 147, 3);

    // Dark hearth opening
    ctx.fillStyle = '#140f14';
    ctx.fillRect(fX + 18, fY + 34, 98, 86);
    ctx.beginPath();
    ctx.moveTo(fX + 18, fY + 34);
    ctx.lineTo(fX + 67, fY + 18);
    ctx.lineTo(fX + 116, fY + 34);
    ctx.closePath();
    ctx.fill();

    // Glowing embers & animated flames
    ctx.fillStyle = '#f24d0d';
    ctx.fillRect(fX + 30, floorTop - 12, 75, 11);
    ctx.fillStyle = '#ffa626';
    ctx.fillRect(fX + 36, floorTop - 14, 63, 6);

    const f1 = Math.sin(time * 16) * 8;
    const f2 = Math.sin(time * 22 + 1.5) * 10;
    const f3 = Math.cos(time * 18 + 0.8) * 7;
    const drawFlame = (x1, x2, tipX, tipY, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x1, floorTop - 10);
      ctx.lineTo(x2, floorTop - 10);
      ctx.lineTo(tipX, tipY);
      ctx.closePath();
      ctx.fill();
    };
    drawFlame(fX + 41, fX + 64, fX + 52 + f1 * 0.25, floorTop - 58 - f1, '#ff400d');
    drawFlame(fX + 60, fX + 86, fX + 71 + f2 * 0.25, floorTop - 68 - f2, '#ff8c1a');
    drawFlame(fX + 79, fX + 101, fX + 90 + f3 * 0.25, floorTop - 54 - f3, '#ff590d');
    drawFlame(fX + 56, fX + 79, fX + 67, floorTop - 44 - f2 * 0.4, '#ffe640');

    // Rising ember sparks
    ctx.fillStyle = 'rgba(255, 191, 51, 0.85)';
    for (let sp = 0; sp < 4; sp++) {
      const progress = ((time * 45 + sp * 22) % 58);
      const sy = floorTop - 45 - progress;
      const sx = fX + 64 + Math.sin(sy * 0.1 + sp) * 14;
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }

    // 6. Grand Golden Chandeliers with Glowing Candle Flames
    [270, 690].forEach((cx) => {
      // Brass chain
      ctx.strokeStyle = '#bfa640';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, 102);
      ctx.stroke();

      // Golden curving arms
      ctx.fillStyle = '#d9b838';
      ctx.fillRect(cx - 52, 100, 104, 6);
      ctx.beginPath();
      ctx.moveTo(cx - 60, 103);
      ctx.lineTo(cx + 60, 103);
      ctx.lineTo(cx, 122);
      ctx.closePath();
      ctx.fillStyle = '#b3942e';
      ctx.fill();

      // Warm chandelier bloom
      const halo = ctx.createRadialGradient(cx, 95, 10, cx, 110, 120);
      halo.addColorStop(0, 'rgba(255, 217, 89, 0.16)');
      halo.addColorStop(1, 'rgba(255, 166, 38, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(cx - 125, 45, 250, 145);

      // 5 Candles with flickering flames
      for (let k = -2; k <= 2; k++) {
        const kx = cx + k * 22;
        ctx.fillStyle = '#f2f2eb';
        ctx.fillRect(kx - 2.5, 86, 5, 14);
        const flicker = Math.sin(time * 20 + k) * 2;
        ctx.fillStyle = '#ffd940';
        ctx.beginPath();
        ctx.moveTo(kx - 3, 86);
        ctx.lineTo(kx + 3, 86);
        ctx.lineTo(kx, 74 - flicker);
        ctx.closePath();
        ctx.fill();
      }
    });

    // 7. Checkered Cyber-Blue / Dark Marble Arena Floor (matches run_gui.bat / clash_of_bytes.exe)
    const floorGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    floorGrad.addColorStop(0, '#0c2345');
    floorGrad.addColorStop(0.3, '#071730');
    floorGrad.addColorStop(1, '#020612');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorTop, w, h - floorTop);

    // Tile grid & '+' markers matching the C++ textured floor
    ctx.strokeStyle = 'rgba(56, 152, 236, 0.35)';
    ctx.lineWidth = 1;
    const tileStep = 28;
    for (let tx = 30; tx <= w - 30; tx += tileStep) {
      ctx.beginPath();
      ctx.moveTo(tx, floorTop);
      ctx.lineTo(tx, h);
      ctx.stroke();
    }
    for (let ty = floorTop; ty <= h; ty += 20) {
      ctx.beginPath();
      ctx.moveTo(30, ty);
      ctx.lineTo(w - 30, ty);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(96, 195, 255, 0.45)';
    for (let tx = 44; tx < w - 40; tx += tileStep) {
      for (let ty = floorTop + 10; ty < h - 4; ty += 20) {
        ctx.fillRect(tx - 3, ty, 6, 1.5);
        ctx.fillRect(tx - 0.75, ty - 2.5, 1.5, 6);
      }
    }

    // Gilded & cyber floor trim rail
    ctx.fillStyle = 'rgba(255, 217, 115, 0.55)';
    ctx.fillRect(30, floorTop, w - 60, 2.5);

    // 8. Heavy Crimson Velvet Drapes with Golden Tiebacks & Tassels
    const drawCurtain = (xStart, width, isRight) => {
      const drapeGrad = ctx.createLinearGradient(xStart, 0, xStart + width, 0);
      drapeGrad.addColorStop(0, isRight ? '#61080d' : '#940d14');
      drapeGrad.addColorStop(0.5, '#780a10');
      drapeGrad.addColorStop(1, isRight ? '#940d14' : '#61080d');
      ctx.fillStyle = drapeGrad;
      ctx.fillRect(xStart, 0, width, floorTop);

      ctx.fillStyle = '#47050a';
      ctx.fillRect(xStart + 14, 0, 9, floorTop);
      ctx.fillRect(xStart + 38, 0, 10, floorTop);
      ctx.fillRect(xStart + 60, 0, 9, floorTop);

      // Gold tieback & tassel
      ctx.fillStyle = '#ebc738';
      ctx.fillRect(xStart + (isRight ? 0 : 6), 248, width - 6, 6);
      const tasselX = isRight ? xStart + 16 : xStart + width - 16;
      ctx.fillStyle = '#f2d140';
      ctx.beginPath();
      ctx.moveTo(tasselX - 7, 254);
      ctx.lineTo(tasselX + 7, 254);
      ctx.lineTo(tasselX, 278);
      ctx.closePath();
      ctx.fill();
    };
    drawCurtain(0, 76, false);
    drawCurtain(w - 76, 76, true);
  }

  drawPortraitCard(ctx, characterId, boxX, boxY) {
    const s = 40;
    ctx.fillStyle = '#141a2e';
    ctx.fillRect(boxX, boxY, s, s);
    ctx.strokeStyle = '#f2c733';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, s, s);

    switch (Number(characterId)) {
      case 1: // Ironclad Warrior (Red Gi, Spiky Hair, Red Headband)
        ctx.fillStyle = '#eb2929';
        ctx.fillRect(boxX + 7, boxY + 20, 26, 15);
        ctx.fillStyle = '#f5c7a6';
        ctx.fillRect(boxX + 11, boxY + 12, 18, 13);
        ctx.fillStyle = '#73401f';
        ctx.fillRect(boxX + 9, boxY + 5, 22, 9);
        ctx.fillStyle = '#f22626';
        ctx.fillRect(boxX + 8, boxY + 11, 24, 3);
        break;
      case 2: // Blaze Berserker (Obsidian, Horns, Molten Eyes)
        ctx.fillStyle = '#241a24';
        ctx.fillRect(boxX + 7, boxY + 20, 26, 15);
        ctx.fillStyle = '#402e2e';
        ctx.fillRect(boxX + 11, boxY + 10, 18, 14);
        ctx.fillStyle = '#d9331a';
        ctx.fillRect(boxX + 10, boxY + 5, 20, 7);
        break;
      case 3: // Shadow Ninja (Green Top, Bronze Skin, Ponytail)
        ctx.fillStyle = '#38d952';
        ctx.fillRect(boxX + 7, boxY + 21, 26, 14);
        ctx.fillStyle = '#db9e73';
        ctx.fillRect(boxX + 11, boxY + 12, 18, 13);
        ctx.fillStyle = '#472914';
        ctx.fillRect(boxX + 9, boxY + 5, 22, 9);
        break;
      case 4: // Cyber Brawler (Gunmetal Slate, Cyan Visor)
        ctx.fillStyle = '#2e3847';
        ctx.fillRect(boxX + 7, boxY + 20, 26, 15);
        ctx.fillStyle = '#596680';
        ctx.fillRect(boxX + 11, boxY + 10, 18, 14);
        ctx.fillStyle = '#1af2ff';
        ctx.fillRect(boxX + 9, boxY + 15, 22, 6);
        break;
      case 5: // Aura Paladin (Silver Armor, Gold Halo)
        ctx.fillStyle = '#ccd9eb';
        ctx.fillRect(boxX + 7, boxY + 20, 26, 15);
        ctx.fillStyle = '#f5d1b3';
        ctx.fillRect(boxX + 11, boxY + 11, 18, 13);
        ctx.fillStyle = '#f2d94d';
        ctx.fillRect(boxX + 9, boxY + 5, 22, 8);
        break;
      default: // Titan Gladiator (Bronze Helm, Crimson Crest)
        ctx.fillStyle = '#bf7a33';
        ctx.fillRect(boxX + 7, boxY + 20, 26, 15);
        ctx.fillStyle = '#e0ad80';
        ctx.fillRect(boxX + 11, boxY + 12, 18, 13);
        ctx.fillStyle = '#d92626';
        ctx.fillRect(boxX + 10, boxY + 5, 20, 8);
        break;
    }
  }

  renderHUD(ctx, w, h) {
    ctx.save();

    const barWidth = 315;
    const barHeight = 20;
    const topY = 34;

    // 1. Top Arcade Scores
    ctx.font = 'bold 12px "Orbitron", monospace';
    ctx.fillStyle = '#f2f2f2';
    ctx.textAlign = 'left';
    ctx.fillText(`P1 SCORE: ${String(this.p1.score).padStart(8, '0')}`, 96, 15);
    ctx.textAlign = 'right';
    ctx.fillText(`P2 SCORE: ${String(this.p2.score).padStart(8, '0')}`, w - 96, 15);

    // 2. Fighter Names & Win Counters
    ctx.font = 'bold 13px "Orbitron", sans-serif';
    ctx.fillStyle = '#fad933';
    ctx.textAlign = 'left';
    ctx.fillText(this.p1.name.toUpperCase(), 96, 30);

    ctx.font = 'bold 11px "Orbitron", monospace';
    ctx.fillStyle = '#40f273';
    ctx.textAlign = 'right';
    ctx.fillText(`[ WINS: ${this.p1.roundsWon} ]`, 96 + barWidth, 30);

    ctx.font = 'bold 11px "Orbitron", monospace';
    ctx.fillStyle = '#40f273';
    ctx.textAlign = 'left';
    const p2BarX = w - 96 - barWidth;
    ctx.fillText(`[ WINS: ${this.p2.roundsWon} ]`, p2BarX, 30);

    ctx.font = 'bold 13px "Orbitron", sans-serif';
    ctx.fillStyle = '#fad933';
    ctx.textAlign = 'right';
    ctx.fillText(this.p2.name.toUpperCase(), w - 96, 30);

    // 3. Portrait Cards & [L]/[R] Controller Badges
    this.drawPortraitCard(ctx, this.p1.characterId, 28, 22);
    this.drawPortraitCard(ctx, this.p2.characterId, w - 68, 22);

    ctx.fillStyle = '#2673f2';
    ctx.fillRect(72, topY, 18, barHeight);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(72, topY, 18, barHeight);
    ctx.font = 'bold 12px "Orbitron", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('L', 81, topY + 14);

    ctx.fillStyle = '#f24040';
    ctx.fillRect(w - 90, topY, 18, barHeight);
    ctx.strokeRect(w - 90, topY, 18, barHeight);
    ctx.fillText('R', w - 81, topY + 14);

    // 4. Dual Golden-Orange Gouraud Health Bars (draining toward center)
    const p1HpRatio = Math.max(0, Math.min(1, this.p1.hp / this.p1.maxHp));
    const p1LagRatio = Math.max(0, Math.min(1, this.p1.lagHp / this.p1.maxHp));

    ctx.fillStyle = '#a61414';
    ctx.fillRect(96, topY, barWidth, barHeight);
    ctx.fillStyle = '#ff6600';
    ctx.fillRect(96 + barWidth * (1 - p1LagRatio), topY, barWidth * p1LagRatio, barHeight);
    const p1W = barWidth * p1HpRatio;
    const p1Grad = ctx.createLinearGradient(96, topY, 96, topY + barHeight);
    p1Grad.addColorStop(0, '#ffe033');
    p1Grad.addColorStop(1, '#ff8c0d');
    ctx.fillStyle = p1Grad;
    ctx.fillRect(96 + (barWidth - p1W), topY, p1W, barHeight);
    ctx.strokeStyle = '#f2d940';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(96, topY, barWidth, barHeight);

    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(p1HpRatio * 100)}%`, 96 + barWidth / 2, topY + 14);

    const p2HpRatio = Math.max(0, Math.min(1, this.p2.hp / this.p2.maxHp));
    const p2LagRatio = Math.max(0, Math.min(1, this.p2.lagHp / this.p2.maxHp));

    ctx.fillStyle = '#a61414';
    ctx.fillRect(p2BarX, topY, barWidth, barHeight);
    ctx.fillStyle = '#ff6600';
    ctx.fillRect(p2BarX, topY, barWidth * p2LagRatio, barHeight);
    const p2W = barWidth * p2HpRatio;
    const p2Grad = ctx.createLinearGradient(p2BarX, topY, p2BarX, topY + barHeight);
    p2Grad.addColorStop(0, '#ffe033');
    p2Grad.addColorStop(1, '#ff8c0d');
    ctx.fillStyle = p2Grad;
    ctx.fillRect(p2BarX, topY, p2W, barHeight);
    ctx.strokeStyle = '#f2d940';
    ctx.strokeRect(p2BarX, topY, barWidth, barHeight);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${Math.round(p2HpRatio * 100)}%`, p2BarX + barWidth / 2, topY + 14);

    // 5. Central Digital Timer Box
    ctx.fillStyle = 'rgba(13, 18, 36, 0.96)';
    ctx.fillRect(w / 2 - 46, 16, 92, 52);
    ctx.strokeStyle = (this.roundTimer <= 10) ? '#ff2a6d' : '#fad933';
    ctx.lineWidth = 2;
    ctx.strokeRect(w / 2 - 46, 16, 92, 52);

    ctx.font = 'bold 26px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = (this.roundTimer <= 10) ? '#ff2a6d' : '#ffeb1f';
    const secStr = this.maxRoundSeconds >= 999 ? 'INF' : String(Math.max(0, Math.ceil(this.roundTimer))).padStart(2, '0');
    ctx.fillText(secStr, w / 2, 46);

    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.fillStyle = '#fad933';
    ctx.fillText(`ROUND ${this.roundNumber}`, w / 2, 62);

    // 6. Bottom Arcade Super/Ultra Cards & Telemetry Strip
    const cardY = h - 68;
    const cardH = 58;
    const cardW = 190;

    // P1 Super Card
    ctx.fillStyle = 'rgba(13, 18, 36, 0.94)';
    ctx.fillRect(28, cardY, cardW, cardH);
    ctx.strokeStyle = '#f2bf26';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(28, cardY, cardW, cardH);
    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fad933';
    ctx.fillText('P1', 36, cardY + 15);
    const p1SuperPct = this.p1.specialCooldownTimer <= 0 ? 100 : Math.max(0, Math.round((1 - this.p1.specialCooldownTimer / this.p1.charConfig.specialCooldown) * 100));
    ctx.fillStyle = '#33f2ff';
    ctx.fillText(`SUPER: ${p1SuperPct}%`, 64, cardY + 15);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, cardY + 20, cardW - 16, 4);
    ctx.fillStyle = '#33d9f2';
    ctx.fillRect(36, cardY + 20, ((cardW - 16) * p1SuperPct) / 100, 4);
    ctx.font = '10px "Rajdhani", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${this.p1Name} • [W/A/D] + [F] ATK / [G] DEF`, 36, cardY + 42);

    // P2 Ultra Card
    const p2CardX = w - 28 - cardW;
    ctx.fillStyle = 'rgba(13, 18, 36, 0.94)';
    ctx.fillRect(p2CardX, cardY, cardW, cardH);
    ctx.strokeStyle = '#33d9ff';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(p2CardX, cardY, cardW, cardH);
    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.fillStyle = '#33f2ff';
    ctx.fillText('P2', p2CardX + 8, cardY + 15);
    const p2SuperPct = this.p2.specialCooldownTimer <= 0 ? 100 : Math.max(0, Math.round((1 - this.p2.specialCooldownTimer / this.p2.charConfig.specialCooldown) * 100));
    ctx.fillStyle = '#f273d9';
    ctx.fillText(`ULTRA: ${p2SuperPct}%`, p2CardX + 36, cardY + 15);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(p2CardX + 8, cardY + 20, cardW - 16, 4);
    ctx.fillStyle = '#f273d9';
    ctx.fillRect(p2CardX + 8, cardY + 20, ((cardW - 16) * p2SuperPct) / 100, 4);
    ctx.font = '10px "Rajdhani", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${this.p2Name} • [ARROWS] + [K] ATK / [L] DEF`, p2CardX + 8, cardY + 42);

    // Center Telemetry Bar
    const stripX = 228;
    const stripW = w - 456;
    ctx.fillStyle = 'rgba(10, 13, 20, 0.90)';
    ctx.fillRect(stripX, h - 46, stripW, 36);
    ctx.strokeStyle = '#33bfe8';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(stripX, h - 46, stripW, 36);
    ctx.font = 'bold 10px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#40f273';
    const arenaLabel = this.arenaTheme === 'DOJO'
      ? 'VIRTUAL PRACTICE DOJO (0m-10m GRID)'
      : this.arenaTheme === 'CYBER'
        ? 'CYBERPUNK SCI-FI ARENA'
        : 'VICTORIAN MANSION GRAND HALL';
    ctx.fillText(`ARENA: ${arenaLabel} • [M/F3] MODE • [F1] HITBOXES`, w / 2, h - 30);
    ctx.fillStyle = '#f2d933';
    ctx.font = '10px "Rajdhani", sans-serif';
    ctx.fillText('P1: [A/D] MOVE • [W] JUMP • [F] ATTACK • [G] DEFENCE  |  P2: [←/→] MOVE • [↑] JUMP • [K] ATTACK • [L] DEFENCE', w / 2, h - 16);

    // 7. Combo Hit Banners
    if (this.p1.comboCounter >= 2) {
      ctx.save();
      ctx.font = 'bold 20px "Orbitron", sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#00e5ff';
      ctx.textAlign = 'left';
      ctx.fillText(`${this.p1.comboCounter} HITS!`, 96, 86);
      ctx.restore();
    }

    if (this.p2.comboCounter >= 2) {
      ctx.save();
      ctx.font = 'bold 20px "Orbitron", sans-serif';
      ctx.fillStyle = '#ff2a6d';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff2a6d';
      ctx.textAlign = 'right';
      ctx.fillText(`${this.p2.comboCounter} HITS!`, w - 96, 86);
      ctx.restore();
    }

    ctx.restore();
  }

  renderBanners(ctx, w, h) {
    ctx.save();
    ctx.textAlign = 'center';

    if (this.roundState === 'INTRO') {
      ctx.font = 'bold 46px "Orbitron", sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.shadowBlur = 24;
      ctx.shadowColor = '#00e5ff';
      ctx.fillText(`ROUND ${this.roundNumber}`, w / 2, h / 2 - 20);

      ctx.font = 'bold 30px "Orbitron", sans-serif';
      ctx.fillStyle = '#ffcc00';
      ctx.shadowColor = '#ffcc00';
      ctx.fillText('READY... FIGHT!', w / 2, h / 2 + 30);
    } else if (this.roundState === 'ROUND_OVER') {
      ctx.font = 'bold 54px "Orbitron", sans-serif';
      ctx.fillStyle = '#ff2a6d';
      ctx.shadowBlur = 28;
      ctx.shadowColor = '#ff2a6d';
      ctx.fillText('KNOCKOUT!', w / 2, h / 2 - 20);

      const winName = this.roundWinner ? (this.roundWinner.playerIndex === 1 ? this.p1Name : this.p2Name) : 'DRAW';
      ctx.font = 'bold 24px "Orbitron", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${winName} WINS ROUND ${this.roundNumber}`, w / 2, h / 2 + 30);
    } else if (this.roundState === 'MATCH_OVER') {
      ctx.font = 'bold 56px "Orbitron", sans-serif';
      ctx.fillStyle = '#ffcc00';
      ctx.shadowBlur = 32;
      ctx.shadowColor = '#ffcc00';
      ctx.fillText('VICTORY!', w / 2, h / 2 - 20);

      const champ = this.matchWinner === 1 ? this.p1Name : this.p2Name;
      ctx.font = 'bold 28px "Orbitron", sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.fillText(`${champ} IS THE CLASH CHAMPION!`, w / 2, h / 2 + 30);
    }

    ctx.restore();
  }
}
