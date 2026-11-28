import { useRef } from 'react';
import { useCanvas } from '../../hooks/useCanvas.js';
import { Plot, COLORS, piTicks, ticksFor } from '../../lib/plot.js';
import { piText } from '../../lib/exact.js';
import { fmt } from '../../lib/format.js';
import { asymptoteValue, baseFn, periodValue } from './math.js';

const TAU = Math.PI * 2;

const COLORS_BY_BASE = { sin: '#2563EB', cos: '#E4572E', tan: '#6D4AFF' };

export function TransformCanvas({ base, A, B, C, D, lang }) {
  const animRef = useRef({ A, B, C, D });

  const canvasRef = useCanvas(
    (ctx, w, h) => {
      const cur = animRef.current;
      const ease = 0.16;
      for (const k of ['A', 'B', 'C', 'D']) {
        cur[k] += (Number({ A, B, C, D }[k]) - cur[k]) * ease;
        if (Math.abs(Number({ A, B, C, D }[k]) - cur[k]) < 1e-4) cur[k] = Number({ A, B, C, D }[k]);
      }
      const absA = Math.abs(A);
      const yHalf = base === 'tan' ? 4 : Math.max(1.15, absA + 0.9);
      const yMin = D - yHalf;
      const yMax = D + yHalf;
      const color = COLORS_BY_BASE[base];
      const small = w < 420;

      const plot = new Plot(ctx, w, h, {
        padL: small ? 32 : 40,
        padR: 14,
        padT: 16,
        padB: 28,
        xMin: -TAU,
        xMax: TAU,
        yMin,
        yMax,
      });
      plot.clear('#FDFDFB');

      const gridX = piTicks(-TAU, TAU, Math.PI / 2);
      const labelX = piTicks(-TAU, TAU, Math.PI);
      const yTicks = ticksFor(yMin, yMax, 6);
      plot.grid({ xTicks: gridX, yTicks, color: '#E9EEED' });
      plot.axes({
        xTicks: labelX,
        yTicks,
        xFmt: (v) => piText(v),
        yFmt: (v) => fmt(v, 1),
        color: '#B6C2C4',
        tickSize: 4,
        fontSize: small ? 8.5 : 9.5,
        labelPills: true,
        xLabel: 'x',
      });

      // asymptotes of the transformed tan graph
      if (base === 'tan') {
        const asym = [];
        for (let k = -4; k <= 4; k += 1) {
          const x = asymptoteValue(k, C, B);
          if (x > -TAU + 0.02 && x < TAU - 0.02) asym.push({ x, k });
        }
        plot.asymptotes(asym.map((a) => a.x), { color: '#6D4AFF', showLabel: false });
        asym.slice(0, 4).forEach((a, i) => {
          plot.text(plot.sx(a.x), plot.pad.t + 6 + (i % 2) * 12, `x = ${piText(a.x, 48)}`, {
            color: '#6D4AFF',
            size: small ? 7.5 : 8.5,
            font: '"IBM Plex Mono", monospace',
            pill: true,
          });
        });
      }

      // original function, grey dashed
      plot.curve(baseFn(base), { color: '#AEBABC', width: 1.5, dash: [5, 4], samples: 900, opacity: 0.95 });

      // transformed function
      const f = (x) => A * baseFn(base)(B * (x - C)) + D;
      plot.curve(f, { color, width: 2.8, samples: 1400 });

      // midline
      plot.hLine(D, { color: '#8B9AA0', width: 1, dash: [2, 3], opacity: 0.8 });

      if (base !== 'tan') {
        // max / min guides
        const yMaxCurve = D + absA;
        const yMinCurve = D - absA;
        plot.hLine(yMaxCurve, { color: '#C3CFD0', width: 1, dash: [4, 4] });
        plot.hLine(yMinCurve, { color: '#C3CFD0', width: 1, dash: [4, 4] });
        plot.text(small ? plot.pad.l + 6 : plot.pad.l + plot.plotW - 4, plot.sy(yMaxCurve) - 7, `max = ${fmt(yMaxCurve, 2)}`, {
          color,
          size: small ? 8 : 9,
          font: '"IBM Plex Mono", monospace',
          align: small ? 'left' : 'right',
          pill: true,
        });
        plot.text(small ? plot.pad.l + 6 : plot.pad.l + plot.plotW - 4, plot.sy(yMinCurve) + 7, `min = ${fmt(yMinCurve, 2)}`, {
          color,
          size: small ? 8 : 9,
          font: '"IBM Plex Mono", monospace',
          align: small ? 'left' : 'right',
          baseline: 'top',
          pill: true,
        });

        // amplitude arrow at a maximum
        if (absA > 0.08) {
          let xA;
          if (base === 'sin') xA = C + (A >= 0 ? 1 : -1) * (Math.PI / (2 * B));
          else xA = C + (A >= 0 ? 0 : Math.PI / B);
          const T = (Math.PI * 2) / B;
          while (xA > Math.PI) xA -= T;
          while (xA < -Math.PI) xA += T;
          plot.segment(xA, D, xA, D + absA, { color, width: 1.6, dash: [3, 3] });
          plot.segment(xA - 0.07, D, xA + 0.07, D, { color, width: 1.6 });
          plot.segment(xA - 0.07, D + absA, xA + 0.07, D + absA, { color, width: 1.6 });
          const right = plot.sx(xA) + 70 < w - 6;
          plot.text(plot.sx(xA) + (right ? 8 : -8), plot.sy(D + absA / 2), `|A| = ${fmt(absA, 2)}`, {
            color,
            size: small ? 8 : 9,
            font: '"IBM Plex Mono", monospace',
            align: right ? 'left' : 'right',
            pill: true,
          });
        }
      } else {
        plot.text(plot.pad.l + 6, plot.pad.t + 8, lang === 'zh' ? 'tan 沒有振幅' : 'tan has no amplitude', {
          color: '#6D4AFF',
          size: small ? 8 : 9,
          font: '"IBM Plex Sans", sans-serif',
          align: 'left',
          pill: true,
        });
      }

      // period bracket
      const T = periodValue(B, base);
      const yB = yMin + (yMax - yMin) * 0.1;
      const x1 = C;
      const x2raw = C + T;
      const x2 = Math.min(x2raw, TAU - 0.04);
      if (x2 > x1 + 0.05) {
        const midPx = Math.min(
          Math.max((plot.sx(x1) + plot.sx(x2)) / 2, plot.pad.l + 44),
          plot.pad.l + plot.plotW - 44,
        );
        const label = `T = ${piText(periodValue(B, base), 48)}`;
        plot.segment(x1, yB, x2, yB, { color: COLORS.signal, width: 1.1 });
        plot.segment(x1, yB - 0.06, x1, yB + 0.06, { color: COLORS.signal, width: 1.1 });
        plot.segment(x2, yB - 0.06, x2, yB + 0.06, { color: COLORS.signal, width: 1.1 });
        plot.text(midPx, plot.sy(yB) - 9, label, {
          color: COLORS.signal,
          size: small ? 8 : 9,
          font: '"IBM Plex Mono", monospace',
          pill: true,
        });
      }

      // horizontal shift arrow
      if (Math.abs(C) > 0.04) {
        const yS = yMin + (yMax - yMin) * 0.27;
        plot.arrow(0, yS, C, yS, { color: COLORS.amber, width: 1.2, head: 5 });
        const mid = C / 2;
        plot.text(plot.sx(mid), plot.sy(yS) - 9, `C = ${C > 0 ? '' : '−'}${Math.abs(C).toFixed(2)}`, {
          color: COLORS.amber,
          size: small ? 8 : 9,
          font: '"IBM Plex Mono", monospace',
          pill: true,
        });
      }

      plot.frameTicks();
    },
    [base, A, B, C, D, lang],
    { animate: true },
  );

  return (
    <div className="canvas-frame h-[300px] w-full sm:h-[340px] lg:h-[380px]">
      <canvas ref={canvasRef} aria-label={lang === 'zh' ? '三角函數圖像變換' : 'Trigonometric graph transformation'} />
    </div>
  );
}
