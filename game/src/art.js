// Canvas art, all procedural: the fisherman whose rod bends with
// line tension, ten species drawn from body parameters, dock, reeds
// and the dusk lake. No images anywhere.

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A fish facing right, centred at (x, y). length in px. wiggle is a
// phase for the tail beat; alpha for underwater silhouettes.
export function drawFish(ctx, x, y, length, species, wiggle = 0, alpha = 1) {
  const h = length * 0.42;
  const tailSwing = Math.sin(wiggle) * length * 0.1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  // tail fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.34, 0);
  ctx.quadraticCurveTo(-length * 0.58, -h * 0.72 + tailSwing, -length * 0.62, -h * 0.78 + tailSwing);
  ctx.quadraticCurveTo(-length * 0.5, tailSwing * 0.6, -length * 0.62, h * 0.78 + tailSwing);
  ctx.quadraticCurveTo(-length * 0.58, h * 0.72 + tailSwing, -length * 0.34, 0);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(length * 0.5, 0);
  ctx.quadraticCurveTo(length * 0.18, -h * 0.58, -length * 0.2, -h * 0.34);
  ctx.quadraticCurveTo(-length * 0.42, -h * 0.12, -length * 0.42, 0);
  ctx.quadraticCurveTo(-length * 0.42, h * 0.12, -length * 0.2, h * 0.34);
  ctx.quadraticCurveTo(length * 0.18, h * 0.58, length * 0.5, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.05, -h * 0.42);
  ctx.quadraticCurveTo(length * 0.08, -h * 0.85, length * 0.24, -h * 0.4);
  ctx.quadraticCurveTo(length * 0.08, -h * 0.3, -length * 0.05, -h * 0.42);
  ctx.fill();
  ctx.save();
  ctx.translate(length * 0.12, h * 0.18);
  ctx.rotate(0.7 + Math.sin(wiggle * 1.3) * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, h * 0.2, length * 0.07, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // gill curve + eye + mouth
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = Math.max(1.4, length * 0.02);
  ctx.beginPath();
  ctx.arc(length * 0.22, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#14202b';
  ctx.beginPath();
  ctx.arc(length * 0.34, -h * 0.12, Math.max(2, length * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(length * 0.355, -h * 0.16, Math.max(0.9, length * 0.018), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.5)';
  ctx.beginPath();
  ctx.arc(length * 0.47, h * 0.06, length * 0.05, 0.4, 2.2);
  ctx.stroke();
  // scale sparkle for the golden one
  if (species.id === 'golden') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 5; i++) {
      const sx = -length * 0.25 + i * length * 0.14;
      const sy = Math.sin(wiggle * 2 + i * 1.7) * h * 0.22;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The fisherman on the dock. bend 0..1 pulls the rod tip down and
// toward the water; lean shifts his whole body into the fight.
// Returns the rod tip position for the line.
export function drawFisherman(ctx, x, y, bend, lean, time) {
  const bob = Math.sin(time * 1.6) * 1.6;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(lean * 0.1);
  // legs + boots
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-13, -4);
  ctx.moveTo(2, -52);
  ctx.lineTo(17, -4);
  ctx.stroke();
  ctx.fillStyle = '#1b2836';
  roundedRect(ctx, -24, -8, 22, 9, 4);
  ctx.fill();
  roundedRect(ctx, 8, -8, 22, 9, 4);
  ctx.fill();
  // coat
  const coat = ctx.createLinearGradient(0, -118, 0, -48);
  coat.addColorStop(0, '#d96f32');
  coat.addColorStop(1, '#b34e22');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15, -50);
  ctx.quadraticCurveTo(-19, -92, -11, -112);
  ctx.quadraticCurveTo(0, -121, 13, -112);
  ctx.quadraticCurveTo(20, -88, 16, -50);
  ctx.quadraticCurveTo(0, -43, -15, -50);
  ctx.fill();
  ctx.fillStyle = '#8a3c18';
  ctx.fillRect(-14, -64, 29, 6);
  // head + hat
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath();
  ctx.arc(2, -128, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.arc(9, -120, 7, 0.2, Math.PI * 0.95);
  ctx.fill(); // beard
  ctx.fillStyle = '#31556e';
  ctx.beginPath();
  ctx.ellipse(1, -139, 23, 6.5, -0.06, 0, Math.PI * 2);
  ctx.fill();
  roundedRect(ctx, -12, -156, 27, 19, 7);
  ctx.fill();
  ctx.fillStyle = '#ffc53d';
  ctx.fillRect(-12, -142, 27, 5);
  // arms to the rod grip
  const gripX = 34 + lean * 8;
  const gripY = -88 + bend * 10;
  ctx.strokeStyle = '#c45f2a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(8, -104);
  ctx.quadraticCurveTo(24, -96, gripX, gripY);
  ctx.moveTo(4, -96);
  ctx.quadraticCurveTo(20, -84, gripX - 12, gripY + 9);
  ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath();
  ctx.arc(gripX, gripY, 6, 0, Math.PI * 2);
  ctx.fill();
  // rod: a quadratic curve whose control point sags with bend
  const rodLen = 218;
  const tipAngle = -0.72 + bend * 0.62;
  const tipX = gripX + Math.cos(tipAngle) * rodLen * (1 - bend * 0.16);
  const tipY = gripY + Math.sin(tipAngle) * rodLen * (1 - bend * 0.1);
  const ctrlX = gripX + Math.cos(-0.78) * rodLen * 0.55;
  const ctrlY = gripY + Math.sin(-0.78) * rodLen * 0.55 + bend * 66;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - 16, gripY + 12);
  ctx.lineTo(gripX, gripY);
  ctx.stroke();
  ctx.strokeStyle = '#6e4a2c';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#22303e';
  ctx.beginPath();
  ctx.arc(gripX - 4, gripY + 12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9fb6c4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  return { x: x + tipX, y: y + bob + tipY };
}

export function drawDock(ctx, waterY, time) {
  ctx.save();
  // planks
  const grad = ctx.createLinearGradient(0, waterY - 26, 0, waterY + 6);
  grad.addColorStop(0, '#8a6544');
  grad.addColorStop(1, '#66472e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, waterY - 24, 330, 20);
  ctx.strokeStyle = 'rgba(40,24,12,0.55)';
  ctx.lineWidth = 2;
  for (let x = 26; x < 330; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, waterY - 24);
    ctx.lineTo(x, waterY - 4);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.25)';
  ctx.fillRect(0, waterY - 24, 330, 4);
  // posts into the water
  ctx.fillStyle = '#54382a';
  for (const px of [36, 168, 300]) {
    ctx.fillRect(px, waterY - 8, 17, 96);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(px, waterY + 2 + Math.sin(time * 1.4 + px) * 2, 17, 5);
    ctx.fillStyle = '#54382a';
  }
  // bucket + lantern
  ctx.fillStyle = '#31556e';
  ctx.beginPath();
  ctx.moveTo(112, waterY - 24);
  ctx.lineTo(118, waterY - 52);
  ctx.lineTo(148, waterY - 52);
  ctx.lineTo(154, waterY - 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9fb6c4';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(133, waterY - 52, 15, Math.PI, 0);
  ctx.stroke();
  const glow = 0.75 + Math.sin(time * 3.1) * 0.12;
  const lampGrad = ctx.createRadialGradient(66, waterY - 58, 2, 66, waterY - 58, 58);
  lampGrad.addColorStop(0, `rgba(255,196,80,${0.5 * glow})`);
  lampGrad.addColorStop(1, 'rgba(255,196,80,0)');
  ctx.fillStyle = lampGrad;
  ctx.beginPath();
  ctx.arc(66, waterY - 58, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303e';
  roundedRect(ctx, 56, waterY - 76, 20, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  roundedRect(ctx, 60, waterY - 71, 12, 19, 4);
  ctx.fill();
  ctx.restore();
}

export function drawReeds(ctx, x, waterY, count, time, seed) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const rx = x + i * 13 + ((seed * (i + 3)) % 9);
    const h = 62 + ((seed * (i + 7)) % 46);
    const sway = Math.sin(time * 0.9 + i * 1.3 + seed) * 5;
    ctx.strokeStyle = i % 3 ? '#3e6b4f' : '#54855f';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(rx, waterY + 26);
    ctx.quadraticCurveTo(rx + sway * 0.4, waterY - h * 0.55, rx + sway, waterY - h);
    ctx.stroke();
    if (i % 4 === 1) {
      ctx.fillStyle = '#6e4a2c';
      roundedRect(ctx, rx + sway - 3.4, waterY - h - 4, 7, 24, 3.5);
      ctx.fill();
    }
  }
  ctx.restore();
}
