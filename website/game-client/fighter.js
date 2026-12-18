// =======================================================================
// CLASH OF BYTES: 2D FIGHTER ENTITY CLASS
// Implements physics, collision hitboxes, state machine, and animation
// Enhanced with cyber armor rendering, damage lag easing, and forcefields
// =======================================================================

import { ARENA, CHARACTERS } from './constants.js';

export const FighterState = {
  IDLE: 'IDLE',
  WALKING: 'WALKING',
  JUMPING: 'JUMPING',
  BLOCKING: 'BLOCKING',
  LIGHT_ATTACK: 'LIGHT_ATTACK',
  HEAVY_ATTACK: 'HEAVY_ATTACK',
  SPECIAL: 'SPECIAL',
  HITSTUN: 'HITSTUN',
  KNOCKED_OUT: 'KNOCKED_OUT',
};

export class Fighter {
  constructor(playerIndex, characterId, startX, faceRight = true) {
    this.playerIndex = playerIndex;
    this.charConfig = CHARACTERS[characterId] || CHARACTERS[1];
    this.characterId = this.charConfig.id;
    this.name = this.charConfig.name;

    this.maxHp = this.charConfig.baseHp;
    this.hp = this.maxHp;
    this.lagHp = this.maxHp; // Delayed catch-up HP for arcade health bar trail
    this.baseAttack = this.charConfig.baseAttack;
    this.baseDefense = this.charConfig.baseDefense;
    this.speed = this.charConfig.speed;
    this.color = this.charConfig.color;
    this.accentColor = this.charConfig.accentColor;
    this.width = this.charConfig.width;
    this.height = this.charConfig.height;

    this.x = startX;
    this.y = ARENA.GROUND_Y - this.height;
    this.vx = 0;
    this.vy = 0;
    this.facing = faceRight ? 1 : -1;
    this.grounded = true;

    this.state = FighterState.IDLE;
    this.stateTimer = 0;
    this.specialCooldownTimer = 0;
    this.comboCounter = 0;
    this.comboTimer = 0;
    this.score = 0;
    this.roundsWon = 0;

    this.currentHitbox = null;
    this.hasHitOpponent = false;
  }

  resetForRound(startX, faceRight) {
    this.x = startX;
    this.y = ARENA.GROUND_Y - this.height;
    this.vx = 0;
    this.vy = 0;
    this.hp = this.maxHp;
    this.lagHp = this.maxHp;
    this.facing = faceRight ? 1 : -1;
    this.grounded = true;
    this.state = FighterState.IDLE;
    this.stateTimer = 0;
    this.currentHitbox = null;
    this.hasHitOpponent = false;
  }

  getHurtbox() {
    return {
      x: this.x - this.width / 2,
      y: this.y,
      w: this.width,
      h: this.height,
    };
  }

  getHitbox() {
    return this.currentHitbox;
  }

  update(dt, opponent, input, particleSystem, soundSystem) {
    // Easing lagHp for arcade health bar damage trail
    if (this.lagHp > this.hp) {
      this.lagHp = Math.max(this.hp, this.lagHp - (this.maxHp * 0.4 * dt));
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCounter = 0;
      }
    }

    if (this.specialCooldownTimer > 0) {
      this.specialCooldownTimer -= dt;
    }

    if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
      this.facing = opponent.x > this.x ? 1 : -1;
    }

    if (this.stateTimer > 0) {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.onStateTimeout();
      }
    }

    this.handleInput(input, soundSystem);

    this.x += this.vx;
    this.y += this.vy;

    if (!this.grounded) {
      this.vy += ARENA.GRAVITY;
      if (this.y >= ARENA.GROUND_Y - this.height) {
        this.y = ARENA.GROUND_Y - this.height;
        this.vy = 0;
        this.grounded = true;
        if (this.state === FighterState.JUMPING) {
          this.state = FighterState.IDLE;
        }
      }
    }

    // Arena boundary clamp
    const halfW = this.width / 2;
    if (this.x - halfW < 40) {
      this.x = 40 + halfW;
      this.vx = 0;
    }
    if (this.x + halfW > ARENA.WIDTH - 40) {
      this.x = ARENA.WIDTH - 40 - halfW;
      this.vx = 0;
    }

    this.updateAttackHitbox();
  }

  handleInput(input, soundSystem) {
    if (this.state === FighterState.HITSTUN || 
        this.state === FighterState.KNOCKED_OUT ||
        this.state === FighterState.LIGHT_ATTACK ||
        this.state === FighterState.HEAVY_ATTACK ||
        this.state === FighterState.SPECIAL) {
      return;
    }

    const isDefending = input.defence || input.block;
    if (isDefending && this.grounded) {
      this.state = FighterState.BLOCKING;
      this.vx = 0;
      return;
    } else if (this.state === FighterState.BLOCKING && !isDefending) {
      this.state = FighterState.IDLE;
    }

    if (input.jump && this.grounded) {
      this.vy = -14.5;
      this.grounded = false;
      this.state = FighterState.JUMPING;
    }

    if (input.left) {
      this.vx = -this.speed;
      if (this.grounded && this.state !== FighterState.JUMPING) {
        this.state = FighterState.WALKING;
      }
    } else if (input.right) {
      this.vx = this.speed;
      if (this.grounded && this.state !== FighterState.JUMPING) {
        this.state = FighterState.WALKING;
      }
    } else {
      this.vx = 0;
      if (this.grounded && this.state === FighterState.WALKING) {
        this.state = FighterState.IDLE;
      }
    }

    if (input.attack || input.lightAttack || input.heavyAttack) {
      this.triggerAttack(soundSystem);
    }
  }

  triggerAttack(soundSystem) {
    if (this.comboCounter % 2 === 0) {
      this.triggerLightAttack(soundSystem);
    } else {
      this.triggerHeavyAttack(soundSystem);
    }
  }

  triggerLightAttack(soundSystem) {
    this.state = FighterState.LIGHT_ATTACK;
    this.stateTimer = 0.28;
    this.hasHitOpponent = false;
    this.vx *= 0.3;
    soundSystem.playPunch();
  }

  triggerHeavyAttack(soundSystem) {
    this.state = FighterState.HEAVY_ATTACK;
    this.stateTimer = 0.45;
    this.hasHitOpponent = false;
    this.vx *= 0.1;
    soundSystem.playHeavySlash();
  }

  triggerSpecial(soundSystem) {
    if (this.specialCooldownTimer > 0) return;
    this.state = FighterState.SPECIAL;
    this.stateTimer = 0.65;
    this.specialCooldownTimer = this.charConfig.specialCooldown;
    this.hasHitOpponent = false;
    this.vx = this.facing * 3;
    soundSystem.playSpecial();
  }

  updateAttackHitbox() {
    if (this.hasHitOpponent) {
      this.currentHitbox = null;
      return;
    }

    if (this.state === FighterState.LIGHT_ATTACK && this.stateTimer < 0.22 && this.stateTimer > 0.08) {
      this.currentHitbox = {
        x: this.x + (this.facing > 0 ? this.width / 2 : -this.width / 2 - 45),
        y: this.y + 25,
        w: 45,
        h: 30,
        damage: this.baseAttack * 0.7,
        knockback: 4.0,
        type: 'LIGHT',
      };
    } else if (this.state === FighterState.HEAVY_ATTACK && this.stateTimer < 0.32 && this.stateTimer > 0.1) {
      this.currentHitbox = {
        x: this.x + (this.facing > 0 ? this.width / 2 : -this.width / 2 - 65),
        y: this.y + 15,
        w: 65,
        h: 45,
        damage: this.baseAttack * 1.35,
        knockback: 8.5,
        type: 'HEAVY',
      };
    } else if (this.state === FighterState.SPECIAL && this.stateTimer < 0.5 && this.stateTimer > 0.15) {
      this.currentHitbox = {
        x: this.x + (this.facing > 0 ? this.width / 2 : -this.width / 2 - 80),
        y: this.y + 10,
        w: 80,
        h: 70,
        damage: this.baseAttack * 2.1,
        knockback: 12.0,
        type: 'SPECIAL',
      };
    } else {
      this.currentHitbox = null;
    }
  }

  takeDamage(hitbox, attacker, particleSystem, soundSystem) {
    if (this.state === FighterState.KNOCKED_OUT) return;

    let incomingDmg = hitbox.damage;
    const isBlocking = (this.state === FighterState.BLOCKING);

    if (isBlocking) {
      const damageReduction = Math.min(0.85, (this.baseDefense * 0.08) + 0.5);
      incomingDmg *= (1.0 - damageReduction);
      this.vx = attacker.facing * (hitbox.knockback * 0.4);
      particleSystem.emitBlockSparks(this.x, this.y + 35);
      soundSystem.playBlock();
    } else {
      incomingDmg = Math.max(2.0, incomingDmg - (this.baseDefense * 0.35));
      this.vx = attacker.facing * hitbox.knockback;
      this.vy = -3.5;
      this.grounded = false;
      this.state = FighterState.HITSTUN;
      this.stateTimer = 0.32;
      attacker.comboCounter++;
      attacker.comboTimer = 2.0;
      attacker.score += Math.round(incomingDmg * 10);
      particleSystem.emitHitSparks(this.x, this.y + 35, attacker.color, hitbox.type === 'SPECIAL' ? 30 : 18);
    }

    this.hp = Math.max(0, this.hp - incomingDmg);

    if (this.hp <= 0) {
      this.state = FighterState.KNOCKED_OUT;
      this.stateTimer = 999;
      this.vx = attacker.facing * 8;
      this.vy = -6;
      attacker.score += 500;
    }
  }

  onStateTimeout() {
    if (this.state !== FighterState.KNOCKED_OUT) {
      this.state = FighterState.IDLE;
      this.currentHitbox = null;
      this.hasHitOpponent = false;
    }
  }

  draw(ctx) {
    ctx.save();
    const centerX = this.x;
    const isP1 = (this.playerIndex === 1);
    const dir = this.facing;
    const hurtbox = this.getHurtbox();
    const groundY = ARENA.GROUND_Y;
    const now = Date.now();

    // 1. Dynamic Contact Ground Shadow
    const shadowW = this.state === FighterState.KNOCKED_OUT ? this.height * 0.9 : this.width * 0.95;
    ctx.beginPath();
    ctx.ellipse(centerX, groundY - 2, shadowW / 2, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.fill();

    // 2. Hitstun Flashing
    if (this.state === FighterState.HITSTUN && Math.floor(now / 45) % 2 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hurtbox.x, hurtbox.y, hurtbox.w, hurtbox.h);
      ctx.restore();
      return;
    }

    // 3. Knockout Rotation Collapse
    if (this.state === FighterState.KNOCKED_OUT) {
      ctx.translate(centerX, groundY - 14);
      ctx.rotate(dir * Math.PI / 2.2);
      ctx.translate(-centerX, -(groundY - 14));
    }

    // Base local coordinates anchored at fighter feet (0, 0) = (centerX, groundY)
    // Scale 0.72 maps 165px C++ OpenGL height -> ~119px canvas height cleanly
    const s = 0.72;
    const baseY = (this.grounded ? groundY : hurtbox.y + this.height);
    const t = now / 1000;
    const bob = (this.grounded && this.state === FighterState.IDLE) ? Math.sin(t * 4.5) * 2.5 :
                (this.state === FighterState.WALKING) ? Math.abs(Math.sin(t * 12)) * 3.0 : 0;
    const walkSwing = (this.state === FighterState.WALKING) ? Math.sin(t * 12) * 10 : 0;
    const sway = Math.sin(t * 6.5) * 5 + (this.state === FighterState.WALKING ? Math.sin(t * 12) * 8 : 0);

    // Helper: draw C++ OpenGL-style rect (x, y from feet upward, w, h)
    const r = (lx, ly, lw, lh, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(centerX + lx * dir * s, baseY - (ly + lh) * s, lw * dir * s, lh * s);
    };
    const rGrad = (lx, ly, lw, lh, cBot, cTop) => {
      const gx = centerX + lx * dir * s;
      const gyTop = baseY - (ly + lh) * s;
      const gyBot = baseY - ly * s;
      const grad = ctx.createLinearGradient(gx, gyBot, gx, gyTop);
      grad.addColorStop(0, cBot);
      grad.addColorStop(1, cTop);
      ctx.fillStyle = grad;
      ctx.fillRect(gx, gyTop, lw * dir * s, lh * s);
    };
    const tri = (x1, y1, x2, y2, x3, y3, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(centerX + x1 * dir * s, baseY - y1 * s);
      ctx.lineTo(centerX + x2 * dir * s, baseY - y2 * s);
      ctx.lineTo(centerX + x3 * dir * s, baseY - y3 * s);
      ctx.closePath();
      ctx.fill();
    };

    const isAttacking = (this.state === FighterState.LIGHT_ATTACK || this.state === FighterState.HEAVY_ATTACK || this.state === FighterState.SPECIAL);
    const isHeavy = (this.state === FighterState.HEAVY_ATTACK || this.state === FighterState.SPECIAL);

    switch (Number(this.characterId)) {
      case 1: {
        // IRONCLAD WARRIOR (Red Sleeveless Karate Gi, Spiky Brown Hair, Black Belt)
        // Barefoot + white ankle wraps
        r(-26 - walkSwing * 0.6, 0, 18, 7, '#f0bda0');
        r(-24 - walkSwing * 0.6, 6, 15, 13, '#ebebef');
        r(8 + walkSwing * 0.6, 0, 20, 7, '#f5c7a6');
        r(8 + walkSwing * 0.6, 6, 17, 13, '#ebebef');

        // Baggy red karate gi pants
        rGrad(-26 - walkSwing * 0.4, 18, 20, 36 + bob * 0.5, '#bf1414', '#eb2929');
        rGrad(6 + walkSwing * 0.4, 18, 22, 36 + bob * 0.5, '#d11f1f', '#fa3838');
        r(-20, 52 + bob * 0.6, 40, 14, '#db2424');

        // Black belt & fluttering belt ends
        r(-22, 64 + bob, 44, 10, '#1f1f24');
        r(-4, 62 + bob, 10, 14, '#2e2e33');
        r(-2 + sway * 0.35, 36 + bob, 6, 28, '#1f1f24');
        r(4 + sway * 0.65, 32 + bob, 6, 32, '#1a1a1f');

        // Red gi jacket + exposed V-neck chest
        rGrad(-24, 74 + bob, 48, 44, '#d11f1f', '#fa3333');
        tri(-12, 118 + bob, 12, 118 + bob, 0, 76 + bob, '#f5c7a6');
        tri(-22, 118 + bob, -8, 118 + bob, -2, 74 + bob, '#b81414');
        tri(22, 118 + bob, 8, 118 + bob, 2, 74 + bob, '#b81414');

        // Head, face & spiky brown anime hair
        r(-6, 116 + bob, 12, 10, '#e6b894');
        r(-14, 124 + bob, 28, 22, '#f5c7a6');
        r(-10, 134 + bob, 7, 3, '#261f1a');
        r(3, 134 + bob, 8, 3, '#261f1a');
        r(-16, 140 + bob, 32, 14, '#6b381a');
        // Red headband & hair spikes
        r(-16, 139 + bob, 32, 4, '#eb2424');
        tri(-16, 150 + bob, -8, 150 + bob, -18, 165 + bob, '#613314');
        tri(-10, 152 + bob, 0, 152 + bob, -7, 170 + bob, '#854724');
        tri(-2, 152 + bob, 8, 152 + bob, 4, 172 + bob, '#945229');
        tri(6, 150 + bob, 16, 150 + bob, 17, 166 + bob, '#703d1a');

        // Arms & combat stance
        if (isAttacking) {
          r(14, 92 + bob, isHeavy ? 52 : 38, 14, '#f5c7a6');
          r(isHeavy ? 48 : 34, 90 + bob, 16, 18, '#1f1f24');
          r(isHeavy ? 34 : 22, 91 + bob, 16, 16, '#ebebef');
        } else {
          r(14, 86 + bob, 14, 26, '#f5c7a6');
          r(15, 76 + bob, 13, 14, '#ebebef');
          r(16, 68 + bob, 14, 12, '#1f1f24');
        }
        break;
      }

      case 2: {
        // BLAZE BERSERKER (Obsidian Armor, Lava Veins, Horned Helm, Greatsword)
        r(-23 - walkSwing * 0.5, 0, 18, 35, '#261a1f');
        r(5 + walkSwing * 0.5, 0, 18, 35, '#261a1f');
        tri(-23, 15, -30, 25, -23, 35, '#ff4d00');
        tri(23, 15, 30, 25, 23, 35, '#ff4d00');

        // Obsidian torso + molten veins
        r(-26, 35 + bob, 52, 75, '#1f1a1f');
        rGrad(-20, 45 + bob, 40, 55, '#e62600', '#ff5900');
        r(-12, 55 + bob, 24, 12, '#ffd91a');

        // Greatsword on back (idle) or swing
        if (!isAttacking) {
          r(-12, 45 + bob, 12, 90, '#4d4d59');
          r(-16, 70 + bob, 20, 10, '#ff661a');
        }

        // Horned helm & burning red eyes
        r(-18, 110 + bob, 36, 35, '#261f24');
        r(-12, 122 + bob, 8, 6, '#ff1a1a');
        r(4, 122 + bob, 8, 6, '#ff1a1a');
        tri(-18, 135 + bob, -32, 165 + bob, -10, 142 + bob, '#f2661a');
        tri(18, 135 + bob, 32, 165 + bob, 10, 142 + bob, '#f2661a');

        if (isAttacking) {
          r(18, 76 + bob, isHeavy ? 54 : 38, 18, '#f2590d');
          tri(isHeavy ? 68 : 52, 72 + bob, isHeavy ? 88 : 68, 85 + bob, isHeavy ? 68 : 52, 98 + bob, '#ffd933');
        } else {
          r(14, 55 + bob, 16, 40, '#33262e');
        }
        break;
      }

      case 3: {
        // SHADOW NINJA (Green Athletic Top, Olive Cargo Pants, Flowing Ponytail)
        // Green combat boots
        r(-24 - walkSwing * 0.6, 0, 17, 5, '#614024');
        r(-23 - walkSwing * 0.6, 4, 15, 15, '#33a64d');
        r(8 + walkSwing * 0.6, 0, 19, 5, '#614024');
        r(8 + walkSwing * 0.6, 4, 17, 15, '#38b352');

        // Olive cargo pants
        rGrad(-25 - walkSwing * 0.4, 18, 18, 36 + bob * 0.5, '#3d4d33', '#576647');
        rGrad(6 + walkSwing * 0.4, 18, 20, 36 + bob * 0.5, '#475738', '#61734d');
        r(-18, 52 + bob * 0.6, 36, 12, '#526142');

        // Brown tactical belt & gold buckle
        r(-19, 62 + bob, 38, 8, '#704729');
        r(-3, 61 + bob, 8, 10, '#e0c74d');

        // Bronze midriff & bright green crop top
        r(-14, 70 + bob, 28, 16, '#db9e73');
        rGrad(-17, 86 + bob, 34, 28, '#33cc47', '#47f261');
        r(-17, 84 + bob, 34, 3, '#1f732e');

        // Face & high voluminous ponytail
        r(-5, 114 + bob, 10, 9, '#d19466');
        r(-12, 122 + bob, 24, 20, '#db9e73');
        r(-8, 131 + bob, 6, 3, '#2e1f14');
        r(3, 131 + bob, 7, 3, '#2e1f14');
        r(-14, 138 + bob, 28, 12, '#472914');
        r(-18, 146 + bob, 10, 8, '#33d952');
        tri(-14, 148 + bob, -32 - sway * 0.5, 162 + bob, -42 - sway * 0.7, 152 + bob, '#3d210f');
        tri(-38 - sway * 0.6, 155 + bob, -50 - sway * 0.9, 136 + bob, -32 - sway * 0.4, 130 + bob, '#4f2b14');

        if (isAttacking) {
          r(14, 92 + bob, isHeavy ? 50 : 34, 13, '#db9e73');
          r(isHeavy ? 42 : 30, 91 + bob, 18, 15, '#33d952');
        } else {
          r(13, 76 + bob, 12, 30, '#db9e73');
          r(14, 74 + bob, 12, 14, '#33d952');
        }
        break;
      }

      case 4: {
        // CYBER BRAWLER (Gunmetal Slate Chassis, Neon Green/Cyan Core, Scanning Visor)
        r(-20 - walkSwing * 0.5, 0, 16, 35, '#242b38');
        r(4 + walkSwing * 0.5, 0, 16, 35, '#242b38');
        r(-17 - walkSwing * 0.5, 8, 10, 18, '#00e5cc');
        r(7 + walkSwing * 0.5, 8, 10, 18, '#00e5cc');

        // Chassis torso & neon core
        r(-24, 35 + bob, 48, 75, '#293342');
        rGrad(-16, 52 + bob, 32, 36, '#00ff8c', '#0080f2');
        r(-20, 40 + bob, 6, 65, '#00e5cc');
        r(14, 40 + bob, 6, 65, '#00e5cc');

        // Cyber head & visor + antenna
        r(-17, 110 + bob, 34, 34, '#1f2938');
        r(-14, 122 + bob, 28, 8, '#00f2ff');
        r(10, 144 + bob, 4, 16, '#00ff80');

        if (isAttacking) {
          r(18, 74 + bob, isHeavy ? 52 : 38, 18, '#2e3d52');
          r(isHeavy ? 58 : 44, 70 + bob, 18, 26, '#00ff8c');
        } else {
          r(14, 58 + bob, 16, 42, '#29384d');
          r(16, 62 + bob, 12, 8, '#00ff8c');
        }
        break;
      }

      case 5: {
        // AURA PALADIN (Silver Cuirass, Gold Breastplate, Winged Helm, Floating Halo)
        r(-22 - walkSwing * 0.5, 0, 18, 35, '#bfc7d1');
        r(4 + walkSwing * 0.5, 0, 18, 35, '#bfc7d1');
        r(-19 - walkSwing * 0.5, 6, 12, 20, '#f2cc33');
        r(7 + walkSwing * 0.5, 6, 12, 20, '#f2cc33');

        // Silver cuirass + gold breastplate + cross emblem
        r(-25, 35 + bob, 50, 75, '#e0e6f2');
        rGrad(-18, 48 + bob, 36, 52, '#d9a61a', '#ffd933');
        r(-3, 60 + bob, 6, 28, '#ffffcc');
        r(-12, 74 + bob, 24, 6, '#ffffcc');

        // Winged helm & golden visor
        r(-18, 110 + bob, 36, 35, '#d1d9e6');
        r(-14, 122 + bob, 28, 8, '#ffd933');
        tri(-18, 135 + bob, -28, 155 + bob, -12, 140 + bob, '#ffd933');
        tri(18, 135 + bob, 28, 155 + bob, 12, 140 + bob, '#ffd933');

        // Floating golden halo
        const haloY = 162 + bob + Math.sin(t * 4) * 4;
        ctx.strokeStyle = '#ffeb4d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(centerX, baseY - haloY * s, 14 * s, 0, Math.PI * 2);
        ctx.stroke();

        if (isAttacking) {
          r(18, 76 + bob, isHeavy ? 48 : 34, 14, '#ccb366');
          r(isHeavy ? 52 : 38, 62 + bob, 18, 38, '#f2d933');
        } else {
          // Tower shield
          r(16, 35 + bob, 16, 78, '#f2d940');
          r(19, 44 + bob, 10, 60, '#3380f2');
        }
        break;
      }

      default: {
        // TITAN GLADIATOR (Bronze Cuirass, Purple Sash, Centurion Crimson Crest)
        r(-23 - walkSwing * 0.5, 0, 18, 35, '#b3732e');
        r(5 + walkSwing * 0.5, 0, 18, 35, '#b3732e');

        r(-26, 35 + bob, 52, 75, '#bf7a33');
        rGrad(-22, 45 + bob, 44, 28, '#591473', '#801fa6');
        r(-24, 28 + bob, 48, 12, '#d99940');

        // Centurion helm & crimson crest
        r(-18, 110 + bob, 36, 35, '#c78538');
        r(-14, 120 + bob, 28, 8, '#261f1a');
        r(-4, 142 + bob, 8, 24, '#e02626');
        tri(-18, 142 + bob, 0, 168 + bob, 18, 142 + bob, '#f23333');

        if (isAttacking) {
          r(18, 74 + bob, isHeavy ? 48 : 34, 20, '#737380');
          tri(isHeavy ? 64 : 50, 70 + bob, isHeavy ? 82 : 66, 84 + bob, isHeavy ? 64 : 50, 98 + bob, '#f2d933');
        } else {
          r(15, 55 + bob, 18, 40, '#737380');
          tri(15, 65 + bob, 32, 70 + bob, 15, 75 + bob, '#f2d933');
        }
        break;
      }
    }

    // --- BLOCKING BARRIER (Matches Desktop Forcefield / Tower Shield) ---
    if (this.state === FighterState.BLOCKING) {
      ctx.save();
      const barrierX = centerX + dir * 32;
      const barrierY = hurtbox.y + this.height * 0.45;
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 3;
      ctx.shadowBlur = 14;
      ctx.shadowColor = '#00ff88';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const bx = barrierX + Math.cos(a) * 28;
        const by = barrierY + Math.sin(a) * 38;
        if (i === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 255, 136, 0.20)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // --- ATTACK SHOCKWAVE CRESCENT ---
    if (this.currentHitbox) {
      const hb = this.currentHitbox;
      ctx.save();
      ctx.strokeStyle = (hb.type === 'SPECIAL') ? '#ff2a6d' : '#ffaa1a';
      ctx.lineWidth = 3.5;
      ctx.shadowBlur = 14;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc(centerX + dir * 40, hurtbox.y + 42, (hb.type === 'SPECIAL' ? 52 : 34), -0.65, 0.65, dir < 0);
      ctx.stroke();
      ctx.restore();
    }

    // --- PLAYER INDICATOR PILL ---
    ctx.font = 'bold 11px "Orbitron", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = isP1 ? '#00e5ff' : '#ff2a6d';
    ctx.shadowBlur = 6;
    ctx.shadowColor = ctx.fillStyle;
    ctx.fillText(`P${this.playerIndex} • ${this.name}`, centerX, baseY - 130 * s);

    ctx.restore();
  }
}
