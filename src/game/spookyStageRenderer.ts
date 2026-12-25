/**
 * Spooky Mansion Erect stage renderer.
 * Faithfully recreates the eerie haunted hallway mood:
 *  - Tilted 4-pane bright window showing swaying bare trees & moonlit blue clouds
 *  - Coat rack on the left, crooked framed portrait, ceiling light fixture, doorway on right
 *  - Curved dark wooden staircase foreground/right edge
 *  - Dramatic lightning flashes synced to beats / random thunder intervals that illuminate:
 *    - pink/magenta & cyan rim light on the window curtains
 *    - warm yellow 4-pane window light pool projected onto the wooden floorboards
 *    - bright teal wall & doorway highlight and orange rim glow on the staircase finial
 */

export interface SpookyStageMetrics {
  groundY: number;
  gfX: number;
  gfY: number;
  oppX: number;
  playerX: number;
  charScale: number;
}

export function getSpookyStageMetrics(
  width: number,
  height: number,
  camFocusX = 0
): SpookyStageMetrics {
  const charScale = Math.max(0.5, Math.min(0.95, Math.min(width / 1320, height / 760)));
  const groundY = height * 0.84;
  const px = camFocusX * width * 0.025;
  return {
    groundY,
    gfX: width * 0.50 - px * 0.6,
    gfY: height * 0.77,
    oppX: width * 0.28 - px,
    playerX: width * 0.72 - px,
    charScale,
  };
}

function drawTreeBranches(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sway: number
): void {
  ctx.save();
  ctx.strokeStyle = '#1d1c44';
  ctx.fillStyle = '#1d1c44';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Main gnarled branch reaching from right edge across the blue moonlit sky
  ctx.beginPath();
  ctx.moveTo(x + w * 1.05, y + h * 0.26);
  ctx.quadraticCurveTo(x + w * 0.76, y + h * 0.14 + sway * 5, x + w * 0.55, y + h * 0.16 + sway * 8);
  ctx.quadraticCurveTo(x + w * 0.36, y + h * 0.18 + sway * 11, x + w * 0.18, y + h * 0.26 + sway * 15);
  ctx.lineTo(x + w * 0.20, y + h * 0.32 + sway * 15);
  ctx.quadraticCurveTo(x + w * 0.39, y + h * 0.25 + sway * 11, x + w * 0.58, y + h * 0.26 + sway * 8);
  ctx.quadraticCurveTo(x + w * 0.78, y + h * 0.28 + sway * 5, x + w * 1.05, y + h * 0.42);
  ctx.closePath();
  ctx.fill();

  // Secondary twig claws
  ctx.lineWidth = Math.max(2, h * 0.022);
  const twigs: Array<[number, number, number, number]> = [
    [0.52, 0.23, 0.34, 0.44],
    [0.44, 0.24, 0.28, 0.38],
    [0.32, 0.28, 0.16, 0.41],
    [0.64, 0.23, 0.50, 0.42],
  ];
  for (const [x1, y1, x2, y2] of twigs) {
    ctx.beginPath();
    ctx.moveTo(x + w * x1, y + h * y1 + sway * 9);
    ctx.quadraticCurveTo(
      x + w * ((x1 + x2) * 0.5 - 0.03),
      y + h * ((y1 + y2) * 0.5 - 0.03) + sway * 12,
      x + w * x2,
      y + h * y2 + sway * 16
    );
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSpookyMansionBackground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    clockSec: number;
    beatBounce: number;
    camFocusX: number;
    lightningAlpha: number;
  }
): SpookyStageMetrics {
  const { width: w, height: h, clockSec, camFocusX, lightningAlpha } = params;
  const flash = Math.max(0, Math.min(1, lightningAlpha));
  const m = getSpookyStageMetrics(w, h, camFocusX);
  const px = camFocusX * w * 0.025;

  // 1. Base dark haunted hallway walls & ceiling
  const wallGrad = ctx.createLinearGradient(0, 0, w, h);
  wallGrad.addColorStop(0, '#07091b');
  wallGrad.addColorStop(0.5, '#090d24');
  wallGrad.addColorStop(1, '#040612');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle floor plane with wood grain lines
  const floorTopY = h * 0.61;
  const floorGrad = ctx.createLinearGradient(0, floorTopY, 0, h);
  floorGrad.addColorStop(0, '#050819');
  floorGrad.addColorStop(0.55, '#081129');
  floorGrad.addColorStop(1, '#02040d');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.08 - px, floorTopY);
  ctx.lineTo(w * 0.72 - px, floorTopY - h * 0.02);
  ctx.lineTo(w * 1.08 - px, h * 0.85);
  ctx.lineTo(-w * 0.08 - px, h);
  ctx.closePath();
  ctx.fill();

  // Perspective floorboards
  ctx.save();
  ctx.strokeStyle = flash > 0.05 ? `rgba(56, 189, 248, ${0.12 + flash * 0.16})` : 'rgba(30, 58, 138, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    ctx.beginPath();
    ctx.moveTo(w * (0.04 + t * 0.82) - px, floorTopY);
    ctx.lineTo(w * (-0.18 + t * 1.38) - px, h);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Right hallway wall + doorway
  const wallRightX = w * 0.84 - px * 0.85;
  ctx.save();
  ctx.fillStyle = flash > 0.02 ? `rgba(22, 78, 99, ${0.35 + flash * 0.55})` : '#0e1b33';
  ctx.beginPath();
  ctx.moveTo(wallRightX, h * 0.14);
  ctx.lineTo(w + 20, -10);
  ctx.lineTo(w + 20, h * 0.86);
  ctx.lineTo(wallRightX, h * 0.61);
  ctx.closePath();
  ctx.fill();

  // Slightly ajar doorway on right wall
  ctx.fillStyle = '#02040a';
  ctx.beginPath();
  ctx.moveTo(w * 0.88 - px * 0.85, h * 0.24);
  ctx.lineTo(w * 0.94 - px * 0.85, h * 0.19);
  ctx.lineTo(w * 0.94 - px * 0.85, h * 0.72);
  ctx.lineTo(w * 0.88 - px * 0.85, h * 0.66);
  ctx.closePath();
  ctx.fill();

  // Door leaf edge catching moonlight
  ctx.fillStyle = flash > 0.02 ? `rgba(94, 234, 212, ${0.22 + flash * 0.45})` : '#1e3a5f';
  ctx.beginPath();
  ctx.moveTo(w * 0.88 - px * 0.85, h * 0.24);
  ctx.lineTo(w * 0.905 - px * 0.85, h * 0.23);
  ctx.lineTo(w * 0.905 - px * 0.85, h * 0.69);
  ctx.lineTo(w * 0.88 - px * 0.85, h * 0.66);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Crooked hallway frames & subtle moai silhouette on back wall
  ctx.save();
  const frameAlpha = 0.28 + flash * 0.52;
  ctx.strokeStyle = `rgba(56, 108, 128, ${frameAlpha})`;
  ctx.fillStyle = '#070a1c';
  ctx.lineWidth = Math.max(3, w * 0.004);
  // Left crooked picture
  ctx.save();
  ctx.translate(w * 0.23 - px * 0.5, h * 0.26);
  ctx.rotate(-0.22);
  ctx.fillRect(-w * 0.04, -h * 0.08, w * 0.08, h * 0.16);
  ctx.strokeRect(-w * 0.04, -h * 0.08, w * 0.08, h * 0.16);
  ctx.restore();
  // Right small portrait frame
  ctx.save();
  ctx.translate(w * 0.60 - px * 0.5, h * 0.42);
  ctx.rotate(0.08);
  ctx.fillRect(-w * 0.025, -h * 0.055, w * 0.05, h * 0.11);
  ctx.strokeRect(-w * 0.025, -h * 0.055, w * 0.05, h * 0.11);
  ctx.restore();
  // Oval spooky cat frame
  ctx.beginPath();
  ctx.ellipse(w * 0.66 - px * 0.5, h * 0.45, w * 0.024, h * 0.036, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Subtle Moai bust silhouette further down the hall
  ctx.fillStyle = `rgba(30, 58, 78, ${0.22 + flash * 0.48})`;
  ctx.beginPath();
  ctx.ellipse(w * 0.725 - px * 0.5, h * 0.48, w * 0.015, h * 0.045, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Tilted 4-pane spooky window showing moonlit blue sky + swaying bare trees
  const winTL: [number, number] = [w * 0.37 - px * 0.5, h * 0.19];
  const winTR: [number, number] = [w * 0.555 - px * 0.5, h * 0.28];
  const winBR: [number, number] = [w * 0.505 - px * 0.5, h * 0.53];
  const winBL: [number, number] = [w * 0.32 - px * 0.5, h * 0.51];

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(winTL[0], winTL[1]);
  ctx.lineTo(winTR[0], winTR[1]);
  ctx.lineTo(winBR[0], winBR[1]);
  ctx.lineTo(winBL[0], winBL[1]);
  ctx.closePath();
  ctx.clip();

  // Window sky gradient (bright moonlit blue; turns blazing white-cyan during lightning!)
  const winX = winBL[0];
  const winY = winTL[1];
  const winW = winTR[0] - winBL[0];
  const winH = winBR[1] - winTL[1];
  const wSky = ctx.createLinearGradient(winX, winY, winX, winY + winH);
  wSky.addColorStop(0, flash > 0.2 ? '#e0f2fe' : '#2563eb');
  wSky.addColorStop(0.55, flash > 0.2 ? '#ffffff' : '#60a5fa');
  wSky.addColorStop(1, flash > 0.2 ? '#f0f9ff' : '#93c5fd');
  ctx.fillStyle = wSky;
  ctx.fillRect(winX - 20, winY - 20, winW + 40, winH + 40);

  // Soft misty blue clouds behind the branches
  const cloudShift = Math.sin(clockSec * 0.45) * 14;
  ctx.fillStyle = flash > 0.25 ? 'rgba(255,255,255,0.75)' : 'rgba(186, 230, 253, 0.38)';
  ctx.beginPath();
  ctx.ellipse(winX + winW * 0.35 + cloudShift, winY + winH * 0.72, winW * 0.45, winH * 0.28, -0.1, 0, Math.PI * 2);
  ctx.ellipse(winX + winW * 0.72 - cloudShift * 0.7, winY + winH * 0.80, winW * 0.38, winH * 0.22, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Swaying bare tree branches (like bgtrees.png!)
  const sway = Math.sin(clockSec * 2.1);
  drawTreeBranches(ctx, winX, winY, winW, winH, sway);
  ctx.restore();

  // Window frame & mullions
  ctx.save();
  ctx.strokeStyle = flash > 0.08 ? '#38bdf8' : '#11223d';
  ctx.lineWidth = Math.max(6, w * 0.008);
  ctx.beginPath();
  ctx.moveTo(winTL[0], winTL[1]);
  ctx.lineTo(winTR[0], winTR[1]);
  ctx.lineTo(winBR[0], winBR[1]);
  ctx.lineTo(winBL[0], winBL[1]);
  ctx.closePath();
  ctx.stroke();

  // Cross mullions
  ctx.lineWidth = Math.max(5, w * 0.006);
  ctx.strokeStyle = '#070a1b';
  ctx.beginPath();
  ctx.moveTo((winTL[0] + winTR[0]) * 0.5, (winTL[1] + winTR[1]) * 0.5);
  ctx.lineTo((winBL[0] + winBR[0]) * 0.5, (winBL[1] + winBR[1]) * 0.5);
  ctx.moveTo((winTL[0] + winBL[0]) * 0.5, (winTL[1] + winBL[1]) * 0.5);
  ctx.lineTo((winTR[0] + winBR[0]) * 0.5, (winTR[1] + winBR[1]) * 0.5);
  ctx.stroke();
  ctx.restore();

  // 5. Window curtains (catching dramatic magenta/cyan glow on lightning flash like bgLight.png!)
  ctx.save();
  // Left curtain
  const lcGrad = ctx.createLinearGradient(winBL[0] - 40, winTL[1], winBL[0] + 24, winBL[1]);
  lcGrad.addColorStop(0, '#0a091f');
  lcGrad.addColorStop(1, flash > 0.05 ? `rgba(244, 63, 148, ${0.4 + flash * 0.6})` : '#141938');
  ctx.fillStyle = lcGrad;
  ctx.beginPath();
  ctx.moveTo(winTL[0] - w * 0.025, winTL[1] - h * 0.04);
  ctx.lineTo(winTL[0] + w * 0.02, winTL[1] - h * 0.02);
  ctx.quadraticCurveTo(winTL[0] - w * 0.01, h * 0.42, winBL[0] - w * 0.035, winBL[1] + h * 0.09);
  ctx.lineTo(winBL[0] - w * 0.07, winBL[1] + h * 0.07);
  ctx.closePath();
  ctx.fill();

  // Right curtain
  const rcGrad = ctx.createLinearGradient(winTR[0] - 12, winTR[1], winTR[0] + 40, winBR[1]);
  rcGrad.addColorStop(0, flash > 0.05 ? `rgba(192, 132, 252, ${0.35 + flash * 0.65})` : '#141938');
  rcGrad.addColorStop(1, '#09091d');
  ctx.fillStyle = rcGrad;
  ctx.beginPath();
  ctx.moveTo(winTR[0] - w * 0.008, winTR[1] - h * 0.01);
  ctx.lineTo(winTR[0] + w * 0.022, winTR[1] + h * 0.005);
  ctx.quadraticCurveTo(winTR[0] + w * 0.01, h * 0.44, winBR[0] + w * 0.04, winBR[1] + h * 0.06);
  ctx.lineTo(winBR[0] + w * 0.005, winBR[1] + h * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 6. Ceiling light dome fixture
  const lampX = w * 0.68 - px * 0.5;
  const lampY = h * 0.16;
  ctx.save();
  ctx.fillStyle = flash > 0.05 ? `rgba(253, 224, 71, ${0.15 + flash * 0.35})` : 'rgba(56, 108, 128, 0.25)';
  ctx.beginPath();
  ctx.ellipse(lampX, lampY, w * 0.058, h * 0.042, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flash > 0.1 ? '#fef08a' : '#1b2c47';
  ctx.beginPath();
  ctx.ellipse(lampX, lampY - h * 0.012, w * 0.048, h * 0.024, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  // 7. Warm yellow 4-pane window light pool cast onto wooden floor during lightning flash (bgLight.png signature!)
  if (flash > 0.04) {
    ctx.save();
    ctx.globalAlpha = flash * 0.88;
    ctx.fillStyle = '#fbbf24';
    // 4 trapezoid window panes projected on the floor
    const p1 = [w * 0.36 - px, h * 0.72];
    const p2 = [w * 0.56 - px, h * 0.78];
    const p3 = [w * 0.69 - px, h * 0.99];
    const p4 = [w * 0.41 - px, h * 0.99];
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.lineTo(p3[0], p3[1]);
    ctx.lineTo(p4[0], p4[1]);
    ctx.closePath();
    ctx.fill();

    // Dark mullion shadow lines cutting the light pool
    ctx.strokeStyle = '#070c1f';
    ctx.lineWidth = Math.max(8, w * 0.012);
    ctx.beginPath();
    ctx.moveTo((p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5);
    ctx.lineTo((p4[0] + p3[0]) * 0.5, (p4[1] + p3[1]) * 0.5);
    ctx.moveTo((p1[0] + p4[0]) * 0.5, (p1[1] + p4[1]) * 0.5);
    ctx.lineTo((p2[0] + p3[0]) * 0.5, (p2[1] + p3[1]) * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  // 8. Coat rack silhouette on the left edge
  const rackX = w * 0.23 - px * 0.9;
  const rackTop = h * 0.22;
  const rackBot = h * 0.74;
  ctx.save();
  ctx.fillStyle = '#050712';
  ctx.fillRect(rackX - 9, rackTop, 18, rackBot - rackTop);
  ctx.beginPath();
  ctx.arc(rackX, rackTop, 18, 0, Math.PI * 2);
  ctx.fill();
  // Coat hanging off the rack
  ctx.fillStyle = flash > 0.08 ? '#1e1b4b' : '#080b18';
  ctx.beginPath();
  ctx.moveTo(rackX - 10, rackTop + 18);
  ctx.lineTo(rackX - 46, rackTop + 120);
  ctx.lineTo(rackX - 30, rackBot - 80);
  ctx.lineTo(rackX - 4, rackBot - 110);
  ctx.closePath();
  ctx.fill();
  // Warm rim highlight on coat rack during lightning flash
  if (flash > 0.05) {
    ctx.strokeStyle = `rgba(251, 191, 36, ${flash * 0.8})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rackX + 9, rackTop + 26);
    ctx.lineTo(rackX + 9, rackBot - 120);
    ctx.stroke();
  }
  // Base tripod feet
  ctx.fillStyle = '#050712';
  ctx.beginPath();
  ctx.moveTo(rackX - 38, rackBot);
  ctx.lineTo(rackX + 38, rackBot);
  ctx.lineTo(rackX + 12, rackBot - 48);
  ctx.lineTo(rackX - 12, rackBot - 48);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  return m;
}

/**
 * Draws the curved haunted wooden staircase silhouette on the right foreground
 * plus subtle lightning flash atmosphere & vignette.
 */
export function drawSpookyMansionForeground(
  ctx: CanvasRenderingContext2D,
  params: {
    width: number;
    height: number;
    lightningAlpha: number;
    camFocusX: number;
  }
): void {
  const { width: w, height: h, lightningAlpha, camFocusX } = params;
  const flash = Math.max(0, Math.min(1, lightningAlpha));
  const px = camFocusX * w * 0.04;

  // Curved staircase silhouette on the far right (matches stairsDark/stairsLight composition)
  ctx.save();
  ctx.fillStyle = '#03040e';
  ctx.beginPath();
  ctx.moveTo(w + 20, h + 10);
  ctx.lineTo(w * 0.92 - px, h + 10);
  ctx.lineTo(w * 0.895 - px, h * 0.86);
  ctx.lineTo(w * 0.91 - px, h * 0.72);
  ctx.quadraticCurveTo(w * 0.97 - px, h * 0.56, w * 0.955 - px, h * 0.42);
  ctx.quadraticCurveTo(w * 0.94 - px, h * 0.24, w * 0.78 - px, -10);
  ctx.lineTo(w + 20, -10);
  ctx.closePath();
  ctx.fill();

  // Banister finial ball silhouette peeking in from right
  const ballX = w * 0.885 - px;
  const ballY = h * 0.56;
  ctx.beginPath();
  ctx.arc(ballX, ballY, Math.max(18, h * 0.04), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ballX - 7, ballY + 12, 14, h * 0.24);
  // Warm orange/coral rim-light on finial ball during lightning flash (stairsLight.png detail!)
  if (flash > 0.05) {
    ctx.strokeStyle = `rgba(251, 146, 60, ${flash * 0.85})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ballX, ballY, Math.max(18, h * 0.04), Math.PI * 0.78, Math.PI * 1.48);
    ctx.stroke();
  }
  ctx.restore();

  // Brief overall lightning atmospheric flash overlay
  if (flash > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(186, 230, 253, ${flash * 0.14})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Deep moody vignette so glowing BF Dark / GF Dark / Spooky Dark eyes pop
  const vig = ctx.createRadialGradient(
    w * 0.5,
    h * 0.52,
    Math.min(w, h) * 0.28,
    w * 0.5,
    h * 0.52,
    Math.max(w, h) * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2, 3, 10, 0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}
