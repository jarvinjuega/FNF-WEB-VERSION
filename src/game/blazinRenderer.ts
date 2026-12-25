/**
 * Blazin' (Weekend 1 Finale) close-quarters fight choreography director.
 * Maps every `weekend-1-*` note kind from blazin-chart_f2969cc7.json onto
 * exact synchronized Adobe Animate timeline labels for Pico Blazin' & Darnell Blazin'.
 */

import type { AnimateAtlasRenderer } from './animateAtlas';

export interface FighterAnimState {
  label: string;
  timeSec: number;
  loop: boolean;
  lockSec: number;
  holdSec: number;
}

export interface BlazinImpactEffect {
  active: boolean;
  x: number;
  y: number;
  color: string;
  radius: number;
  life: number;
  maxLife: number;
}

export class BlazinChoreographer {
  public pico: FighterAnimState = { label: 'Idle', timeSec: 0, loop: true, lockSec: 0, holdSec: 0 };
  public darnell: FighterAnimState = { label: 'Idle', timeSec: 0, loop: true, lockSec: 0, holdSec: 0 };
  public punchAlt = false;
  public impactFlash = 0;
  public impacts: BlazinImpactEffect[] = [];

  public reset(): void {
    this.pico = { label: 'Idle', timeSec: 0, loop: true, lockSec: 0, holdSec: 0 };
    this.darnell = { label: 'Idle', timeSec: 0, loop: true, lockSec: 0, holdSec: 0 };
    this.punchAlt = false;
    this.impactFlash = 0;
    this.impacts = [];
  }

  private playPico(label: string, holdSec = 0.28, loop = false, lockSec = 0): void {
    this.pico = { label, timeSec: 0, loop, holdSec, lockSec };
  }

  private playDarnell(label: string, holdSec = 0.28, loop = false, lockSec = 0): void {
    this.darnell = { label, timeSec: 0, loop, holdSec, lockSec };
  }

  private spawnImpact(dx: number, dy: number, color: string, radius = 58): void {
    this.impactFlash = 0.45;
    this.impacts.push({ active: true, x: dx, y: dy, color, radius, life: 0, maxLife: 0.24 });
    if (this.impacts.length > 8) this.impacts.shift();
  }

  /**
   * Triggers synchronized fighter combat choreography when a Blazin' chart note is hit.
   * Returns screenShake impulse [0..1] for uppercuts/heavy hits.
   */
  public triggerNoteKind(kind: string | undefined, side: 'player' | 'opponent'): number {
    this.punchAlt = !this.punchAlt;
    const hiPunch = this.punchAlt ? 'Punch High 1' : 'Punch High 2';
    const loPunch = this.punchAlt ? 'Punch Low 1' : 'Punch Low 2';

    switch (kind) {
      // --- Player (Pico) defensive reactions to Darnell's attacks ---
      case 'weekend-1-blockhigh':
        this.playPico('Block', 0.28);
        this.playDarnell(hiPunch, 0.28);
        this.spawnImpact(42, -238, '#93c5fd', 44);
        return 0.14;
      case 'weekend-1-blocklow':
        this.playPico('Block', 0.28);
        this.playDarnell(loPunch, 0.28);
        this.spawnImpact(42, -168, '#93c5fd', 44);
        return 0.14;
      case 'weekend-1-blockspin':
        this.playPico('Block', 0.34);
        this.playDarnell('Hit Spin', 0.32);
        this.spawnImpact(44, -225, '#facc15', 56);
        return 0.22;
      case 'weekend-1-dodgehigh':
        this.playPico('Dodge', 0.3);
        this.playDarnell(hiPunch, 0.3);
        return 0.08;
      case 'weekend-1-dodgelow':
        this.playPico('Dodge', 0.3);
        this.playDarnell(loPunch, 0.3);
        return 0.08;

      // --- Player (Pico) attacks on Darnell ---
      case 'weekend-1-punchhigh':
        this.playPico(hiPunch, 0.28);
        this.playDarnell('Hit High', 0.28);
        this.spawnImpact(-18, -246, '#fb923c', 64);
        return 0.26;
      case 'weekend-1-punchlow':
        this.playPico(loPunch, 0.28);
        this.playDarnell('Hit Low', 0.28);
        this.spawnImpact(-12, -172, '#fb923c', 60);
        return 0.24;
      case 'weekend-1-punchhighblocked':
        this.playPico(hiPunch, 0.26);
        this.playDarnell('Block', 0.26);
        this.spawnImpact(28, -242, '#cbd5e1', 42);
        return 0.12;
      case 'weekend-1-punchlowblocked':
        this.playPico(loPunch, 0.26);
        this.playDarnell('Block', 0.26);
        this.spawnImpact(26, -172, '#cbd5e1', 42);
        return 0.12;
      case 'weekend-1-punchhighspin':
        this.playPico(hiPunch, 0.34);
        this.playDarnell('Hit Spin', 0.36);
        this.spawnImpact(-22, -238, '#fde047', 74);
        return 0.36;
      case 'weekend-1-punchlowspin':
        this.playPico(loPunch, 0.34);
        this.playDarnell('Hit Spin', 0.36);
        this.spawnImpact(-20, -178, '#fde047', 72);
        return 0.34;
      case 'weekend-1-punchlowdodged':
        this.playPico(loPunch, 0.28);
        this.playDarnell('Dodge', 0.28);
        return 0.06;

      // --- Opponent (Darnell) hits landed on Pico ---
      case 'weekend-1-hithigh':
        this.playDarnell(hiPunch, 0.28);
        this.playPico('Hit High', 0.28);
        this.spawnImpact(112, -245, '#f43f5e', 56);
        return 0.22;
      case 'weekend-1-hitlow':
        this.playDarnell(loPunch, 0.28);
        this.playPico('Hit Low', 0.28);
        this.spawnImpact(108, -175, '#f43f5e', 54);
        return 0.22;

      // --- Dramatic Uppercuts! ---
      case 'weekend-1-darnelluppercutprep':
        this.playDarnell('Uppercut Prep', 0.36, false, 0.24);
        this.playPico('Block', 0.34);
        return 0.1;
      case 'weekend-1-darnelluppercut':
        this.playDarnell('Uppercut Punch', 0.44, false, 0.32);
        this.playPico('Uppercut Hit', 0.48, false, 0.32);
        this.spawnImpact(82, -278, '#fb923c', 96);
        return 0.62;
      case 'weekend-1-picouppercutprep':
        this.playPico('Uppercut Prep', 0.36, false, 0.24);
        this.playDarnell('Cringe', 0.34);
        return 0.1;
      case 'weekend-1-picouppercut':
        this.playPico('Uppercut Punch', 0.44, false, 0.32);
        this.playDarnell('Uppercut Hit', 0.52, false, 0.32);
        this.spawnImpact(16, -284, '#4ade80', 102);
        return 0.68;

      // --- Special taunts & fake-outs ---
      case 'weekend-1-fakeout':
        this.playPico('Fake Hit', 0.36);
        this.playDarnell('Fake Hit', 0.36);
        return 0.1;
      case 'weekend-1-taunt':
        this.playPico('Taunt', 0.44);
        this.playDarnell('Pissed', 0.42);
        return 0.08;
      case 'weekend-1-idle':
        this.playPico('Idle', 0, true);
        this.playDarnell('Idle', 0, true);
        return 0;

      default:
        if (side === 'player') {
          this.playPico(hiPunch, 0.24);
          this.playDarnell('Block', 0.24);
        } else {
          this.playDarnell(hiPunch, 0.24);
          this.playPico('Block', 0.24);
        }
        return 0.1;
    }
  }

  public triggerMiss(kind?: string): number {
    if (kind === 'weekend-1-picouppercut' || kind === 'weekend-1-darnelluppercut') {
      this.playDarnell('Uppercut Punch', 0.42);
      this.playPico('Uppercut Hit', 0.48);
      this.spawnImpact(82, -278, '#f43f5e', 90);
      return 0.55;
    }
    this.playDarnell(this.punchAlt ? 'Punch High 1' : 'Punch Low 1', 0.3);
    this.playPico(this.punchAlt ? 'Hit High' : 'Hit Low', 0.32);
    this.spawnImpact(108, -225, '#f43f5e', 60);
    return 0.28;
  }

  public triggerDeath(subPhase: 'dies' | 'loop' | 'confirm'): void {
    if (subPhase === 'dies') {
      this.playPico('Low Death Intro', 99, false, 99);
    } else if (subPhase === 'loop') {
      this.playPico('Low Death Loop', 99, true, 99);
    } else {
      this.playPico('Low Death Confirm', 99, false, 99);
    }
  }

  public onBeat(beatInt: number): void {
    if (beatInt % 2 !== 0) return;
    if (this.pico.holdSec <= 0 && this.pico.lockSec <= 0 && this.pico.label === 'Idle') {
      this.pico.timeSec = 0;
    }
    if (this.darnell.holdSec <= 0 && this.darnell.lockSec <= 0 && this.darnell.label === 'Idle') {
      this.darnell.timeSec = 0;
    }
  }

  public update(dt: number): void {
    this.pico.timeSec += dt;
    this.darnell.timeSec += dt;
    this.pico.lockSec = Math.max(0, this.pico.lockSec - dt);
    this.darnell.lockSec = Math.max(0, this.darnell.lockSec - dt);
    this.impactFlash = Math.max(0, this.impactFlash - dt * 2.8);

    if (!this.pico.loop && this.pico.holdSec > 0) {
      this.pico.holdSec -= dt;
      if (this.pico.holdSec <= 0) {
        this.playPico('Idle', 0, true);
      }
    }
    if (!this.darnell.loop && this.darnell.holdSec > 0) {
      this.darnell.holdSec -= dt;
      if (this.darnell.holdSec <= 0) {
        this.playDarnell('Idle', 0, true);
      }
    }

    for (let i = this.impacts.length - 1; i >= 0; i--) {
      const imp = this.impacts[i];
      imp.life += dt;
      if (imp.life >= imp.maxLife) {
        this.impacts.splice(i, 1);
      }
    }
  }

  /**
   * Renders both Blazin' fighters locked nose-to-nose at the shared fighting origin.
   * Because both Adobe Animate atlases share the exact same coordinate space
   * (Darnell idle x: -331..+60, maxY: 92; Pico idle x: +83..+458, maxY: 72),
   * drawing both at the same `centerX` aligns every punch, block, dodge, and uppercut!
   */
  public renderFighters(
    ctx: CanvasRenderingContext2D,
    picoRenderer: AnimateAtlasRenderer | null,
    darnellRenderer: AnimateAtlasRenderer | null,
    centerX: number,
    groundY: number,
    scale: number,
    onlyPico = false
  ): void {
    // Shift origin slightly left so the pair's visual midpoint (x ≈ +63) sits dead center!
    const originX = centerX - 63 * scale;
    // Place feet flush on wet asphalt line (Darnell maxY=92, Pico maxY=72 -> offset +18px on Pico)
    const darnellOriginY = groundY - 92 * scale;
    const picoOriginY = groundY - 72 * scale;

    if (!onlyPico) {
      // Soft contact shadow directly under the pair fighting close together
      ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
      ctx.beginPath();
      ctx.ellipse(centerX - 135 * scale, groundY + 2, 138 * scale, 22 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(centerX + 145 * scale, groundY + 2, 132 * scale, 22 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.46)';
      ctx.beginPath();
      ctx.ellipse(centerX + 115 * scale, groundY + 2, 136 * scale, 22 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!onlyPico && darnellRenderer) {
      darnellRenderer.drawLabelAtOrigin(
        ctx,
        this.darnell.label,
        this.darnell.timeSec,
        this.darnell.loop,
        originX,
        darnellOriginY,
        scale
      );
    }

    if (picoRenderer) {
      picoRenderer.drawLabelAtOrigin(
        ctx,
        this.pico.label,
        this.pico.timeSec,
        this.pico.loop,
        originX,
        picoOriginY,
        scale
      );
    }

    // Crisp comic impact starbursts at punch/block contact coordinates
    if (!onlyPico) {
      for (const imp of this.impacts) {
        const p = Math.min(1, imp.life / imp.maxLife);
        const r = imp.radius * scale * (0.45 + p * 0.85);
        const ix = originX + imp.x * scale;
        const iy = groundY + imp.y * scale;
        ctx.save();
        ctx.translate(ix, iy);
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.fillStyle = imp.color;
        ctx.beginPath();
        const spikes = 8;
        for (let i = 0; i < spikes * 2; i++) {
          const rad = i % 2 === 0 ? r : r * 0.34;
          const a = (i / (spikes * 2)) * Math.PI * 2 + p * 0.35;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = Math.max(1.5, 4 * (1 - p));
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}
