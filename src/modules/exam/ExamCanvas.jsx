import { useCanvas } from '../../hooks/useCanvas.js';
import { Plot, COLORS, piTicks } from '../../lib/plot.js';
import { piText } from '../../lib/exact.js';
import { fmt } from '../../lib/format.js';

const TAU = Math.PI * 2;
const MONO = '"IBM Plex Mono", monospace';
const SERIF = '"Fraunces", serif';

const P = Math.PI;

function basePlot(ctx, w, h, { xMin, xMax, yMin, yMax, small }) {
  return new Plot(ctx, w, h, {
    padL: small ? 30 : 40,
    padR: 16,
    padT: 16,
    padB: 30,
    xMin,
    xMax,
    yMin,
    yMax,
  });
}

function axesPi(plot, { xMin, xMax, yTicks, small }) {
  const xt = piTicks(xMin, xMax, P / 2);
  plot.grid({ xTicks: xt, yTicks, color: '#EDF1F1' });
  plot.axes({
    xTicks: xt,
    yTicks,
    xFmt: (v) => piText(v),
    yFmt: (v) => fmt(v, 0),
    color: '#B6C2C4',
    tickSize: 3,
    fontSize: small ? 8 : 9,
    labelPills: true,
    xLabel: 'x',
    yLabel: 'y',
  });
}

function drawGeneral(plot, focusRoot, small) {
  const f = (x) => 2 * Math.cos(x) ** 2 + 3 * Math.sin(x) - 3;
  axesPi(plot, { xMin: -0.25, xMax: TAU + 0.25, yTicks: [-6, -4, -2, 0, 2], small });
  plot.hLine(0, { color: '#9FB0B0', width: 1.2 });
  plot.curve(f, { color: COLORS.blue, width: 2.4 });
  plot.xBracket(0, TAU, -6.35, '0 ≤ x < 2π', { color: COLORS.graphite, size: small ? 8 : 9 });

  const roots = [
    { x: P / 6, label: 'π/6', color: COLORS.signal },
    { x: P / 2, label: 'π/2', color: COLORS.coral },
    { x: (5 * P) / 6, label: '5π/6', color: COLORS.signal },
  ];
  for (const r of roots) {
    const active = focusRoot === r.label;
    plot.vLine(r.x, { color: r.color, width: active ? 1.6 : 1, dash: [3, 4], opacity: active ? 0.9 : 0.45 });
    plot.dot(r.x, 0, {
      r: active ? 7 : 4.5,
      fill: r.color,
      stroke: '#fff',
      strokeWidth: 2,
    });
    if (Math.abs(r.x - P / 2) > 1e-9) {
      plot.text(plot.sx(r.x), plot.sy(0) - 18, r.label, {
        color: r.color,
        size: small ? 8.5 : 9.5,
        font: MONO,
        align: 'center',
        baseline: 'bottom',
        pill: true,
      });
    }
  }

  // local maximum of the curve for orientation
  plot.text(plot.sx(0) + 10, plot.pad.t + 8, 'y = 2cos²x + 3sinx − 3', {
    color: COLORS.blue,
    size: small ? 8 : 9,
    font: MONO,
    align: 'left',
    baseline: 'top',
    pill: true,
  });
}

function drawIdentity(plot, theta, small) {
  const xMin = -0.35;
  const xMax = TAU + 0.35;
  axesPi(plot, { xMin, xMax, yTicks: [0, 1, 2, 3], small });
  plot.hLine(2, { color: COLORS.signal, width: 3 });

  const holes = [0, P / 2, P, (3 * P) / 2, TAU];
  for (const hx of holes) {
    plot.dot(hx, 2, { r: 4.6, fill: '#FDFDFB', stroke: COLORS.signal, strokeWidth: 2 });
    plot.text(plot.sx(hx), plot.sy(2) - 10, piText(hx), {
      color: COLORS.graphite,
      size: small ? 8 : 9,
      font: MONO,
      align: 'center',
      baseline: 'bottom',
      pill: true,
    });
  }

  plot.text(plot.sx(0.35), plot.sy(2) + 16, 'LHS ≡ 2', {
    color: COLORS.signal,
    size: 11,
    font: SERIF,
    align: 'left',
    baseline: 'top',
    pill: true,
  });
  plot.text(plot.sx(0.35), plot.sy(2) + 36, 'θ ≠ kπ/2', {
    color: COLORS.coral,
    size: small ? 8 : 9,
    font: MONO,
    align: 'left',
    baseline: 'top',
    pill: true,
  });

  // the tested value
  const isHole = Math.abs(Math.sin(theta) * Math.cos(theta)) < 1e-9;
  plot.vLine(theta, { color: isHole ? COLORS.coral : COLORS.blue, width: 1.4, dash: [4, 4] });
  if (isHole) {
    plot.dot(theta, 2, { r: 7, fill: '#FDFDFB', stroke: COLORS.coral, strokeWidth: 2.2 });
    plot.text(plot.sx(theta), plot.sy(2) + 52, 'undefined', {
      color: COLORS.coral,
      size: 9,
      font: MONO,
      align: 'center',
      pill: true,
    });
  } else {
    plot.dot(theta, 2, { r: 5, fill: COLORS.blue, stroke: '#fff', strokeWidth: 1.8 });
  }
  plot.text(plot.sx(theta) + 6, plot.sy(2) - 28, `θ=${fmt(theta, 3)}`, {
    color: COLORS.blue,
    size: 9,
    font: MONO,
    align: 'left',
    pill: true,
  });
}

function drawAux(plot, a, b, focus, small) {
  const R = Math.hypot(a, b);
  const alpha = Math.atan2(b, a);
  const f = (x) => a * Math.sin(x) + b * Math.cos(x);
  axesPi(plot, { xMin: -0.3, xMax: TAU + 0.3, yTicks: [-R, 0, R].map((v) => Math.round(v * 100) / 100), small });
  plot.hLine(0, { color: '#B6C2C4', width: 1 });
  plot.hLine(R, { color: COLORS.violet, width: 1.2, dash: [5, 4], opacity: 0.75 });
  plot.hLine(-R, { color: COLORS.violet, width: 1.2, dash: [5, 4], opacity: 0.75 });
  plot.text(plot.sx(TAU - 0.12), plot.sy(R + 0.3), `R = ${fmt(R, 3)}`, {
    color: COLORS.violet,
    size: 9,
    font: MONO,
    align: 'right',
    baseline: 'bottom',
    pill: true,
  });
  plot.text(plot.sx(0.1), plot.sy(-R - 0.38), `−R = ${fmt(-R, 3)}`, {
    color: COLORS.violet,
    size: 9,
    font: MONO,
    baseline: 'top',
    pill: true,
  });

  plot.curve((x) => a * Math.sin(x), { color: COLORS.blue, width: 1.2, dash: [5, 4], opacity: 0.55 });
  plot.curve((x) => b * Math.cos(x), { color: COLORS.coral, width: 1.2, dash: [2, 3], opacity: 0.6 });
  plot.curve(f, { color: COLORS.ink, width: 2.5 });

  const xMaxAt = ((P / 2 - alpha) % TAU + TAU) % TAU;
  const xMinAt = ((3 * P) / 2 - alpha + TAU) % TAU;
  const pts = [
    { x: xMaxAt, y: R, label: `max = ${fmt(R, 3)}`, color: COLORS.signal, key: 'max' },
    { x: xMinAt, y: -R, label: `min = ${fmt(-R, 3)}`, color: COLORS.coral, key: 'min' },
  ];
  for (const p of pts) {
    const active = focus === p.key;
    plot.dot(p.x, p.y, { r: active ? 6.5 : 4.6, fill: p.color, stroke: '#fff', strokeWidth: 2 });
    plot.vLine(p.x, { color: p.color, width: 1, dash: [3, 4], opacity: active ? 0.8 : 0.4 });
    plot.text(plot.sx(p.x), plot.sy(p.y) + (p.y > 0 ? -10 : 10), p.label, {
      color: p.color,
      size: small ? 8.5 : 9.5,
      font: MONO,
      align: p.x > P ? 'right' : 'left',
      baseline: p.y > 0 ? 'bottom' : 'top',
      pill: true,
    });
  }
}

function drawCalculus(plot, mode, x0, h, b, small) {
  const f = (x) => x * Math.sin(x);
  axesPi(plot, { xMin: -0.25, xMax: TAU + 0.25, yTicks: [-4, -2, 0, 2, 4], small });
  plot.hLine(0, { color: '#B6C2C4', width: 1 });
  plot.curve(f, { color: COLORS.blue, width: 2.4 });

  if (mode === 'tangent') {
    const y0 = f(x0);
    const m = Math.sin(x0) + x0 * Math.cos(x0);
    const x1 = Math.min(x0 + h, TAU);
    const y1 = f(x1);
    const sec = (y1 - y0) / (x1 - x0 || 1);

    // tangent line across a window
    const tw = 1.35;
    const xa = Math.max(x0 - tw, -0.2);
    const xb = Math.min(x0 + tw, TAU + 0.2);
    plot.segment(xa, y0 + m * (xa - x0), xb, y0 + m * (xb - x0), {
      color: COLORS.coral,
      width: 2.2,
    });
    // secant
    const sa = Math.max(x0 - 0.5, -0.2);
    const sb = Math.min(x1 + 0.5, TAU + 0.2);
    plot.segment(sa, y0 + sec * (sa - x0), sb, y0 + sec * (sb - x0), {
      color: COLORS.violet,
      width: 1.6,
      dash: [5, 4],
    });

    // slope triangle
    plot.segment(x0, y0, x0 + 1, y0, { color: '#9FB0B0', width: 1, dash: [3, 3] });
    plot.segment(x0 + 1, y0, x0 + 1, y0 + m, { color: COLORS.coral, width: 1.4 });
    plot.text(plot.sx(x0 + 1) + 5, plot.sy(y0 + m / 2), `m=${fmt(m, 3)}`, {
      color: COLORS.coral,
      size: 9,
      font: MONO,
      align: 'left',
      pill: true,
    });

    plot.dot(x0, y0, { r: 5.5, fill: COLORS.coral, stroke: '#fff', strokeWidth: 2 });
    plot.text(plot.sx(x0) - 7, plot.sy(y0) - 6, 'P', {
      color: COLORS.ink,
      size: 10,
      font: SERIF,
      align: 'right',
      baseline: 'bottom',
      pill: true,
    });
    plot.dot(x1, y1, { r: 4, fill: COLORS.violet, stroke: '#fff', strokeWidth: 1.6 });
    plot.text(plot.sx(x1) + 6, plot.sy(y1) - 6, 'Q', {
      color: COLORS.violet,
      size: 9,
      font: SERIF,
      align: 'left',
      baseline: 'bottom',
      pill: true,
    });

    plot.text(plot.sx(0.15), plot.sy(4.6), `secant slope = ${fmt(sec, 4)}`, {
      color: COLORS.violet,
      size: small ? 8 : 9,
      font: MONO,
      baseline: 'bottom',
      pill: true,
    });
  } else {
    plot.area(f, 0, b, { fill: 'rgba(14,124,123,0.22)', base: 0 });
    plot.vLine(b, { color: COLORS.signal, width: 1.6 });
    const area = Math.sin(b) - b * Math.cos(b);
    plot.text(plot.sx(b / 2), plot.sy(Math.max(f(b / 2) / 2, 0.4)), `A = ${fmt(area, 4)}`, {
      color: COLORS.signal,
      size: small ? 9 : 10.5,
      font: MONO,
      align: 'center',
      pill: true,
    });
    plot.dot(b, 0, { r: 4, fill: COLORS.signal, stroke: '#fff', strokeWidth: 1.6 });
    plot.text(plot.sx(b) + 6, plot.sy(0) - 8, `b=${fmt(b, 3)}`, {
      color: COLORS.signal,
      size: 9,
      font: MONO,
      align: 'left',
      baseline: 'bottom',
      pill: true,
    });
  }
}

export function ExamCanvas({ kind, focusRoot, theta, a, b, focusPoint, mode, x0, h, upper, lang }) {
  const canvasRef = useCanvas(
    (ctx, w, hgt) => {
      const small = w < 420;
      if (kind === 'general') {
        const plot = basePlot(ctx, w, hgt, { xMin: -0.25, xMax: TAU + 0.25, yMin: -6.6, yMax: 3.2, small });
        plot.clear('#FDFDFB');
        drawGeneral(plot, focusRoot, small);
      } else if (kind === 'identity') {
        const plot = basePlot(ctx, w, hgt, { xMin: -0.35, xMax: TAU + 0.35, yMin: -0.4, yMax: 3.4, small });
        plot.clear('#FDFDFB');
        drawIdentity(plot, theta, small);
      } else if (kind === 'aux') {
        const R = Math.hypot(a, b);
        const plot = basePlot(ctx, w, hgt, {
          xMin: -0.3,
          xMax: TAU + 0.3,
          yMin: -R - 1,
          yMax: R + 1,
          small,
        });
        plot.clear('#FDFDFB');
        drawAux(plot, a, b, focusPoint, small);
      } else {
        const plot = basePlot(ctx, w, hgt, { xMin: -0.25, xMax: TAU + 0.25, yMin: -5.4, yMax: 5.4, small });
        plot.clear('#FDFDFB');
        drawCalculus(plot, mode, x0, h, upper, small);
      }
    },
    [kind, focusRoot, theta, a, b, focusPoint, mode, x0, h, upper, lang],
    { animate: false },
  );

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      role="img"
      aria-label={lang === 'zh' ? 'DSE 解題圖像' : 'DSE problem graph'}
    />
  );
}
