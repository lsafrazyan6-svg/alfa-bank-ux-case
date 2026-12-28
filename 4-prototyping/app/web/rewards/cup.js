// One continuous pendant. The handle and bail are part of the silhouette;
// the two inner contours are cut all the way through the glass.
const outline = new Path2D(`
  M -75 16 H -24
  C -17 16 -14 13 -14 6 V 0
  A 14 14 0 0 1 14 0 V 6
  C 14 13 17 16 24 16 H 61
  Q 71 16 71 26 V 29 H 76
  C 100 29 114 44 114 64
  C 114 85 99 101 76 101 H 58
  C 45 124 23 137 -7 137
  C -54 137 -84 104 -84 51 V 26
  Q -84 16 -75 16 Z
  M 71 46 H 76
  C 90 46 97 53 97 64
  C 97 76 89 84 76 84 H 65
  Q 71 67 71 46 Z
`);
outline.moveTo(6.4, 0);
outline.arc(0, 0, 6.4, 0, Math.PI * 2);
const thickness = 21;

// Orthographic projection of a local XY plane at a given depth.
function projection(angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const pitch = -.126;
  const a = Math.cos(pitch), b = Math.sin(pitch);
  return z => new DOMMatrix([c, -s * b, 0, a, 195 + s * z, 244 + c * b * z]);
}

function gradient(ctx, x1, y1, x2, y2, colors) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function stroke(ctx, path, color, width, x = 0, y = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(path);
  ctx.restore();
}

function surface(ctx, path, back, light) {
  const glass = gradient(ctx, 130, 250, 258, 379, [
    '#e69bffcd', '#ffabe978', '#a591fa96', '#fc8ceead', '#9540ffde'
  ]);
  const edge = gradient(ctx, 117 + light, 264, 296 + light, 363, [
    '#fc8aca', '#a63ac7', '#d280ff', '#7041c9', '#ffd4ee', '#781384', '#9776ef', '#f7caf5'
  ]);
  const bevel = gradient(ctx, 116 + light, 260, 287 + light, 324, [
    '#fff', '#e0c5ff', '#fffbff', '#fca1e7', '#fff', '#80d6ff', '#ffe2ff', '#fff'
  ]);
  ctx.save();
  ctx.clip(path, 'evenodd');
  ctx.fillStyle = glass;
  ctx.fill(path, 'evenodd');
  // Frosted diffusion is confined to the inscription side.
  if (back) {
    const frost = ctx.createRadialGradient(201, 309, 41, 201, 309, 74);
    frost.addColorStop(0, '#fff9fff0');
    frost.addColorStop(1, '#fff9ff00');
    ctx.fillStyle = frost;
    ctx.fill(path, 'evenodd');
  }
  const reflection = gradient(ctx, 116 + light, 248, 248 + light, 349, [
    '#fff0', '#ffffff0d', '#fff9', '#ffffff6b', '#fff0', '#fff0', '#fff0', '#fff3', '#fff0'
  ]);
  ctx.fillStyle = reflection;
  ctx.fill(path, 'evenodd');
  // Vary the thickness of opposing facets with the direction of the key light.
  stroke(ctx, path, '#8f38c71d', 17, .3, -.8);
  stroke(ctx, path, edge, 8, -.7, -1.15);
  stroke(ctx, path, bevel, 6.1, -.55, -.7);
  stroke(ctx, path, '#ffffffdf', 3, .23, .55);
  ctx.restore();
  stroke(ctx, path, '#ffc5f568', .8);
}

function lettering(ctx, matrix) {
  ctx.save();
  ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
  ctx.scale(-1, 1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#352042';
  ctx.font = '700 20px "Alfa Interface Sans", sans-serif';
  ctx.fillText('Кофеман', 7, 48);
  ctx.font = '500 14px "Alfa Interface Sans", sans-serif';
  ctx.fillText('5 ванильных', 7, 71);
  ctx.fillText('рафов за месяц', 7, 88);
  ctx.restore();
}

export function drawCup(ctx, angle) {
  const project = projection(angle);
  const back = Math.cos(angle) < 0;
  const half = (back ? -1 : 1) * thickness / 2;
  const plane = z => {
    const path = new Path2D();
    path.addPath(outline, project(z));
    return path;
  };
  const farFace = plane(-half), nearFace = plane(half);
  const light = 65 * Math.sin(2 * angle + .56);
  const wall = gradient(ctx, 100 + light * .18, 266, 265, 351, [
    '#fd5fa4', '#8f17bb', '#db54dd', '#5830b9', '#ef60ac', '#8630c2', '#6411b4', '#9b1ee5'
  ]);

  const shade = ctx.createRadialGradient(195, 398, 1, 195, 398, 88);
  shade.addColorStop(0, '#6230bc32');
  shade.addColorStop(.55, '#8c4dea19');
  shade.addColorStop(1, '#c875ff00');
  ctx.save();
  ctx.translate(195, 398);
  ctx.scale(.36 + Math.abs(Math.cos(angle)) * .74, .13);
  ctx.translate(-195, -398);
  ctx.fillStyle = shade;
  ctx.fillRect(106, 309, 178, 178);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#dea2f82e';
  ctx.fill(farFace, 'evenodd');
  stroke(ctx, farFace, wall, 3.25);
  stroke(ctx, farFace, '#fff2ff', 1.8);
  // Slice the extrusion along local Z. Width on screen follows the projected
  // depth, even edge-on when neither of the flat faces is visible.
  const slices = Math.max(4, Math.ceil(thickness * Math.abs(Math.sin(angle)) * 1.5));
  for (let i = 1; i < slices; i++) {
    const t = i / slices;
    const path = plane((2 * t - 1) * half);
    stroke(ctx, path, wall, 1.7);
    const amount = .02 + .37 * Math.pow(Math.cos(t * 3.5 + .4), 6);
    stroke(ctx, path, 'rgba(255,229,255,' + amount + ')', 1);
  }
  stroke(ctx, nearFace, wall, 2);
  surface(ctx, nearFace, back, light);
  if (back) lettering(ctx, project(half));
  else coffeeBean(ctx, project, light);
  ctx.restore();
}

// Shallow relief on the front, with a recessed crease along the centre.
const bean = new Path2D(`
  M 0 -29 C 15 -29 22 -16 22 0 C 22 16 13 29 0 29
  C -14 29 -22 16 -22 0 C -22 -16 -14 -29 0 -29 Z
`);
const crease = new Path2D('M -4 -27 C 17 -8 -17 6 4 27');
function coffeeBean(ctx, project, light) {
  const face = project(thickness / 2 + 4).translate(-7, 71).rotate(33);
  ctx.save();
  ctx.transform(face.a, face.b, face.c, face.d, face.e, face.f);
  ctx.lineCap = 'round';
  const color = gradient(ctx, -22, -20, 22, 23, [
    '#ffa9ef', '#e9a1ff', '#9361f3', '#dcaaf9', '#ff9ddb', '#9637c7'
  ]);
  const spec = gradient(ctx, -22, -27, 22, 26, [
    '#fff', '#ffe8f3', '#a27ee3', '#fff9ff', '#f7bdff'
  ]);
  const glint = ctx.createRadialGradient(light * .17 - 7, -18, 1, -12, -14, 23);
  glint.addColorStop(0, '#fff');
  glint.addColorStop(.27, '#fffc');
  glint.addColorStop(1, '#fff0');
  stroke(ctx, bean, '#9223b664', 4.7, 2.6, 1.1);
  stroke(ctx, bean, '#842cbd', 2.8, 1.1, .55);
  ctx.fillStyle = color;
  ctx.fill(bean);
  ctx.fillStyle = glint;
  ctx.fill(bean);
  stroke(ctx, bean, spec, 2.7);
  stroke(ctx, bean, '#fffaff', 1.4, -.6, -.65);
  stroke(ctx, crease, spec, 5.7, -.9, .17);
  stroke(ctx, crease, '#963ac8', 3);
  stroke(ctx, crease, '#f2baff', 1.5, 1.3, .1);
  ctx.restore();
}
