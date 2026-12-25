/**
 * Clean stylized fallback renderer for Pico used ONLY when the real uploaded
 * Pico_FNF_assetss PNG/XML is absent from disk. Automatically bypassed the moment
 * the real Sparrow sprite sheet loads.
 */

import type { PicoAnimName } from './types';

export function drawPicoFallback(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  scale: number,
  anim: PicoAnimName,
  animTime: number,
  flipped: boolean
): void {
  const isMiss = anim.startsWith('miss') || anim === 'hitSprayCan';
  const isShoot = anim === 'shoot1' || anim === 'shoot2';
  const isReload = anim === 'reload';
  const bob = anim === 'idle' ? Math.sin(animTime * 9.5) * 6 : 0;
  const shake = anim === 'idleShaking' || isMiss ? Math.sin(animTime * 48) * 5 : 0;

  let leanX = 0;
  let leanY = bob;
  let headTilt = 0;
  let gunAngle = flipped ? -0.15 : -0.15;
  let gunExtend = 0;
  let mouthOpen = false;

  if (anim === 'singLEFT' || anim === 'missLEFT') {
    leanX = -22;
    headTilt = -0.12;
    mouthOpen = true;
  } else if (anim === 'singRIGHT' || anim === 'missRIGHT') {
    leanX = 22;
    headTilt = 0.12;
    mouthOpen = true;
  } else if (anim === 'singUP' || anim === 'missUP') {
    leanY = -20;
    headTilt = -0.06;
    mouthOpen = true;
  } else if (anim === 'singDOWN' || anim === 'missDOWN') {
    leanY = 26;
    headTilt = 0.08;
    mouthOpen = true;
  } else if (isShoot) {
    leanX = -16;
    gunExtend = 18;
    gunAngle = -0.06;
    mouthOpen = true;
  } else if (isReload) {
    leanY = 8;
    gunAngle = -0.75;
  }

  ctx.save();
  ctx.translate(anchorX, anchorY);
  if (flipped) ctx.scale(-1, 1);
  ctx.scale(scale * 1.15, scale * 1.15);
  ctx.translate(leanX + shake, leanY);

  // Sneakers
  ctx.fillStyle = '#090814';
  ctx.strokeStyle = '#090814';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';

  // Back foot
  ctx.beginPath();
  ctx.roundRect(-58, -32, 54, 30, 12);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-52, -22, 42, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-52, -30, 32, 10);

  // Front foot
  ctx.fillStyle = '#090814';
  ctx.beginPath();
  ctx.roundRect(10, -30, 56, 30, 12);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(16, -20, 44, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(16, -28, 34, 10);

  // Dark cargo trousers
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#090814';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-42, -110);
  ctx.lineTo(42, -110);
  ctx.lineTo(50, -28);
  ctx.lineTo(14, -28);
  ctx.lineTo(0, -70);
  ctx.lineTo(-14, -28);
  ctx.lineTo(-52, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torso (iconic bright lime-green shirt)
  ctx.fillStyle = isMiss ? '#6b7280' : '#4ade80';
  ctx.beginPath();
  ctx.roundRect(-48, -198, 96, 98, 22);
  ctx.fill();
  ctx.stroke();

  // Subtle shirt shade
  ctx.fillStyle = isMiss ? '#4b5563' : '#22c55e';
  ctx.beginPath();
  ctx.roundRect(8, -192, 34, 86, 16);
  ctx.fill();

  // Mic arm (front-right, holding mic toward player/side)
  ctx.fillStyle = isMiss ? '#6b7280' : '#4ade80';
  ctx.beginPath();
  ctx.roundRect(30, -184, 52, 26, 12);
  ctx.fill();
  ctx.stroke();

  // Mic
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(66, -208, 16, 42, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(74, -214, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Uzi / Gun arm (back-left pointing toward opponent)
  ctx.save();
  ctx.translate(-34, -168);
  ctx.rotate(gunAngle);
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-78 - gunExtend, -14, 62, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-46 - gunExtend, 6, 16, 28);
  ctx.strokeRect(-46 - gunExtend, 6, 16, 28);

  if (isShoot) {
    // Crisp cyan comic muzzle flash
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-80 - gunExtend, -2);
    ctx.lineTo(-142 - gunExtend, -30);
    ctx.lineTo(-124 - gunExtend, -2);
    ctx.lineTo(-150 - gunExtend, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(-92 - gunExtend, -2, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(0, -238);
  ctx.rotate(headTilt);

  // Face
  ctx.fillStyle = isMiss ? '#d8b4fe' : '#f1c6a7';
  ctx.beginPath();
  ctx.ellipse(0, 6, 56, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic spiky orange hair
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-58, -4);
  ctx.lineTo(-78, -32);
  ctx.lineTo(-42, -38);
  ctx.lineTo(-46, -78);
  ctx.lineTo(-6, -54);
  ctx.lineTo(18, -82);
  ctx.lineTo(36, -48);
  ctx.lineTo(74, -56);
  ctx.lineTo(58, -22);
  ctx.lineTo(78, -4);
  ctx.lineTo(52, 8);
  ctx.quadraticCurveTo(0, -34, -54, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes (white glowing fierce Pico eyes, or X when missing)
  if (isMiss) {
    ctx.strokeStyle = '#090814';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -6);
    ctx.lineTo(-12, 12);
    ctx.moveTo(-12, -6);
    ctx.lineTo(-30, 12);
    ctx.moveTo(8, -6);
    ctx.lineTo(26, 12);
    ctx.moveTo(26, -6);
    ctx.lineTo(8, 12);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#090814';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(-20, 4, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(16, 4, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Mouth
  ctx.fillStyle = '#7f1d1d';
  ctx.strokeStyle = '#090814';
  ctx.lineWidth = 4;
  if (mouthOpen) {
    ctx.beginPath();
    ctx.ellipse(-2, 30, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-18, 30);
    ctx.quadraticCurveTo(-2, 38, 16, 26);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}
