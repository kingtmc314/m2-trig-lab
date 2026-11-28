import { useCanvas } from '../../hooks/useCanvas.js';
import { Plot, COLORS, piTicks } from '../../lib/plot.js';
import { piText } from '../../lib/exact.js';
import { FN_MAP, TRIG_FUNCTIONS, fnValue } from './functions.js';

const TAU = Math.PI * 2;

export function TrigGraphCanvas({ thetaRef, curves, lang }) {
  const canvasRef = useCanvas(
    (ctx, w, h) => {
      const theta = thetaRef.current;
      const padL = w < 380 ? 30 : 40;
      const padR = 14;
      const padT = 14;
      const padB = 26;
      const plot = new Plot(ctx, w, h, {
        padL,
        padR,
        padT,
        padB,
        xMin: -TAU,
        xMax: TAU,
        yMin: -3.1,
        yMax: 3.1,
      });
      plot.clear('#FDFDFB');

      const gridTicks = piTicks(-TAU, TAU, Math.PI / 2);
      const labelTicks = piTicks(-TAU, TAU, Math.PI);
      const yTicks = [-3, -2, -1, 0, 1, 2, 3];
      plot.grid({ xTicks: gridTicks, yTicks, color: '#E9EEED' });

      plot.axes({
        xTicks: labelTicks,
        yTicks: [-3, -2, -1, 1, 2, 3],
        xFmt: (v) => piText(v),
        yFmt: (v) => String(v),
        color: '#B6C2C4',
        tickSize: 4,
        fontSize: w < 380 ? 8.5 : 9.5,
        xLabel: 'x',
        labelPills: true,
      });

      // asymptotes
      const tanAsym = [];
      for (let k = -2; k <= 2; k += 1) tanAsym.push(Math.PI / 2 + k * Math.PI);
      const sinAsym = [];
      for (let k = -2; k <= 2; k += 1) sinAsym.push(k * Math.PI);

      if (curves.tan || curves.sec) {
        plot.asymptotes(
          tanAsym.filter((x) => x > -TAU && x < TAU),
          { color: '#6D4AFF', label: '', showLabel: false },
        );
      }
      if (curves.csc || curves.cot) {
        plot.asymptotes(
          sinAsym.filter((x) => x > -TAU + 0.01 && x < TAU - 0.01),
          { color: '#0F766E', label: '', showLabel: false },
        );
      }

      // curves (draw the quieter ones first)
      const order = ['cot', 'csc', 'sec', 'tan', 'cos', 'sin'];
      for (const key of order) {
        if (!curves[key]) continue;
        const f = FN_MAP[key];
        plot.curve((x) => {
          const v = fnValue(key, x);
          return v === null ? NaN : v;
        }, { color: f.color, width: key === 'sin' || key === 'cos' ? 2.3 : 1.9, samples: 1100 });
      }

      // current angle line
      plot.vLine(theta, { color: '#0F2027', width: 1, dash: [3, 3], opacity: 0.55 });

      // dots on each curve
      let labelIndex = 0;
      for (const key of ['sin', 'cos', 'tan', 'csc', 'sec', 'cot']) {
        if (!curves[key]) continue;
        const v = fnValue(key, theta);
        if (v === null || Math.abs(v) > 3.05) continue;
        const f = FN_MAP[key];
        plot.dot(theta, v, { r: 4, fill: f.color, stroke: '#fff', strokeWidth: 1.4 });
        if (labelIndex < 2 && w >= 430) {
          const isSin = key === 'sin';
          const below = isSin ? v >= 0 : v < 0;
          const canRight = plot.sx(theta) + 64 < w - 6;
          const canLeft = plot.sx(theta) - 64 > plot.pad.l + 4;
          const toRight = isSin ? canRight || !canLeft : !canLeft && canRight;
          plot.text(plot.sx(theta) + (toRight ? 8 : -8), plot.sy(v) + (below ? 11 : -11), `${f.short} ${v.toFixed(2)}`, {
            color: f.color,
            size: w < 380 ? 8 : 9,
            font: '"IBM Plex Mono", monospace',
            align: toRight ? 'left' : 'right',
            baseline: below ? 'top' : 'bottom',
            pill: true,
          });
        }
        labelIndex += 1;
      }

      // angle caption, fixed at the top-right so it never collides with ticks
      const captionX = plot.pad.l + plot.plotW - 6;
      plot.text(captionX, plot.pad.t + 9, `θ = ${piText(theta)}`, {
        color: COLORS.ink,
        size: w < 380 ? 8.5 : 9.5,
        font: '"IBM Plex Mono", monospace',
        pill: true,
        align: 'right',
        baseline: 'middle',
      });

      plot.frameTicks();
    },
    [curves, lang],
    { animate: true },
  );

  return (
    <div className="canvas-frame h-[240px] w-full sm:h-[280px] lg:h-[300px]">
      <canvas ref={canvasRef} aria-label={lang === 'zh' ? '三角函數圖像' : 'Trigonometric graph'} />
    </div>
  );
}

export function CurveLegend({ curves, onToggle }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {TRIG_FUNCTIONS.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={() => onToggle(f.key)}
          aria-pressed={curves[f.key]}
          className="inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[10.5px] font-medium transition-all"
          style={{
            borderColor: curves[f.key] ? f.color : '#DDE3E6',
            background: curves[f.key] ? `${f.color}0F` : '#fff',
            color: curves[f.key] ? f.color : '#8B9AA0',
          }}
        >
          <span className="h-1.5 w-4 rounded-full" style={{ background: curves[f.key] ? f.color : '#CBD5D6' }} />
          {f.short}
        </button>
      ))}
    </div>
  );
}
