// Projected ellipse measured in the 390 × 852 collection screen, minus the header.
const ring = [171.5, 108.37, 244.71, 72.58, 8.11 * Math.PI / 180];

function stripe(ctx, path, width, color, dx = 0, dy = 0) {
  ctx.save();
  ctx.translate(dx, dy);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke(path);
  ctx.restore();
}

function reflection(ctx, colors) {
  const sheen = ctx.createLinearGradient(...colors[0]);
  for (let i = 1; i < colors.length; i++) sheen.addColorStop(...colors[i]);
  return sheen;
}

export function drawRing(ctx, red) {
  const path = new Path2D();
  path.ellipse(...ring, 0, Math.PI * 2);
  // Two studio light strips and narrow dark horizon reflected in polished wire.
  const top = reflection(ctx, red ? [
    [0, 35, 390, 110], [0, '#ff371b'], [.19, '#ff8677'], [.32, '#ffd6ba'],
    [.48, '#ff2e15'], [.75, '#f00a19'], [.82, '#ffb2ba'], [1, '#ed0022']
  ] : [
    [0, 35, 390, 110], [0, '#463e47'], [.1, '#888e97'], [.23, '#fff9eb'],
    [.37, '#fff'], [.47, '#9eb6cf'], [.63, '#606272'], [.73, '#b8c6dd'],
    [.8, '#f6ede7'], [.9, '#ffb8ab'], [1, '#595969']
  ]);
  const band = reflection(ctx, red ? [
    [0, 130, 390, 190], [0, '#8e001b'], [.13, '#f62407'], [.2, '#ff7553'],
    [.35, '#e10013'], [.48, '#a40113'], [.65, '#ff1c0c'], [.84, '#ff5e48'], [1, '#990018']
  ] : [
    [0, 130, 390, 190], [0, '#606b87'], [.1, '#6b9fea'], [.19, '#c8f4ff'],
    [.25, '#79bdd7'], [.42, '#434550'], [.48, '#1f2533'], [.61, '#a5adba'],
    [.7, '#dad9d8'], [.82, '#aba595'], [.94, '#737182'], [1, '#24466a']
  ]);
  const glint = reflection(ctx, [
    [0, 35, 390, 170], [0, '#fffdff88'], [.13, '#fff'], [.35, '#fff'],
    [.46, '#fff6'], [.54, '#fff'], [.86, '#fff'], [1, '#fffb']
  ]);

  ctx.save();
  ctx.shadowColor = '#46313f36';
  ctx.shadowOffsetY = 3 * ctx.getTransform().d;
  ctx.shadowBlur = 5 * ctx.getTransform().d;
  stripe(ctx, path, 6.2, red ? '#9e0014' : '#626470');
  ctx.restore();
  stripe(ctx, path, 5.8, red ? '#ec2b15' : '#c2c1c5');
  stripe(ctx, path, 5.1, band, 0, -.1);
  stripe(ctx, path, 3.9, red ? '#ac0017' : '#323341', 0, -.53);
  stripe(ctx, path, 2.6, top, 0, -1.15);
  stripe(ctx, path, 1.6, glint, 0, .96);
  stripe(ctx, path, .58, red ? '#ff918f' : '#f0fbff', 0, -1.86);
  stripe(ctx, path, .47, red ? '#7d0018' : '#202733', 0, 2.36);
}

function link(ctx, y, rx, ry, tilt, front) {
  const wire = new Path2D();
  const start = front ? -Math.PI / 2 : Math.PI / 2;
  wire.ellipse(195, y, rx, ry, tilt, start, start + Math.PI);
  const steel = reflection(ctx, [
    [189, y - ry, 201, y + ry], [0, '#ffffff'], [.13, '#4b4c5e'], [.29, '#f0e9e2'],
    [.47, '#8c9bac'], [.63, '#31364e'], [.74, '#adb8c9'], [.8, '#fff'], [1, '#796878']
  ]);
  const spec = reflection(ctx, [
    [195, y - ry, 195, y + ry], [0, '#fff'], [.23, '#acb4c7'],
    [.37, '#fff'], [.59, '#fff'], [.75, '#c6e9ff'], [.85, '#8c8da0'], [1, '#fff']
  ]);
  stripe(ctx, wire, 3.8, '#353247');
  stripe(ctx, wire, 3.35, steel);
  stripe(ctx, wire, 1.4, spec, -.38, -.27);
  stripe(ctx, wire, .5, '#c1d1f8', 1.11, .45);
}

export function drawChain(ctx, front, angle) {
  ctx.save();
  ctx.lineCap = 'round';
  // The last loop is threaded through the glass and follows its rotation.
  const radius = Math.hypot(3, 13.5 * Math.sin(angle));
  const chain = [
    [191.6, 3.85, 11.7, .07],
    [207.7, 6.25, 10, -.06],
    [221, 3.55, 9.9, .12],
    [232.2, radius, 13, -.05]
  ];
  if (front) chain.reverse();
  for (const [y, rx, ry, tilt] of chain) link(ctx, y, rx, ry, tilt, front);
  ctx.restore();
}
