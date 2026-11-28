import { useCanvas } from '../../hooks/useCanvas.js';
import { Plot, COLORS } from '../../lib/plot.js';
import { fmt } from '../../lib/format.js';

const MONO = '"IBM Plex Mono", monospace';
const SERIF = '"Fraunces", serif';

function drawScene(plot, theta, { mini = false } = {}) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const t = Math.tan(theta);
  const fs = mini ? 7 : 9.5;

  // sector OAB
  plot.wedge(0, 0, 1, 0, theta, { fill: 'rgba(14,124,123,0.18)' });
  // inner triangle OAB
  plot.poly(
    [
      [0, 0],
      [c, s],
      [1, 0],
    ],
    { fill: 'rgba(37,99,235,0.18)', stroke: 'rgba(37,99,235,0.35)', width: 1 },
  );
  // outer triangle OBC
  plot.poly(
    [
      [0, 0],
      [1, 0],
      [1, t],
    ],
    { fill: 'rgba(228,87,46,0.16)', stroke: 'rgba(228,87,46,0.35)', width: 1 },
  );

  // the unit arc
  plot.arc(0, 0, 1, 0, Math.PI / 2, { color: '#C9D3D3', width: 1 });
  plot.arc(0, 0, 1, 0, theta, { color: COLORS.signal, width: 2.4 });
  // radius to B, tangent at B, chord OA
  plot.segment(0, 0, 1, 0, { color: COLORS.ink, width: 1.4 });
  plot.segment(1, 0, 1, t, { color: COLORS.coral, width: 2 });
  plot.segment(0, 0, c, s, { color: COLORS.ink, width: 1.4 });
  // vertical from A to the x-axis
  plot.segment(c, 0, c, s, { color: COLORS.blue, width: 1.2, dash: [3, 3] });

  // points
  plot.dot(1, 0, { r: mini ? 2.4 : 3.6, fill: COLORS.ink, stroke: '#fff', strokeWidth: 1.2 });
  plot.dot(c, s, { r: mini ? 2.6 : 4, fill: COLORS.blue, stroke: '#fff', strokeWidth: 1.4 });
  plot.dot(1, t, { r: mini ? 2.4 : 3.6, fill: COLORS.coral, stroke: '#fff', strokeWidth: 1.2 });
  plot.ring(0, 0, { r: mini ? 2 : 3, stroke: COLORS.ink, strokeWidth: 1.2 });

  if (!mini) {
    plot.text(plot.sx(0) - 6, plot.sy(0) + 8, 'O', {
      color: COLORS.graphite,
      size: 10,
      font: SERIF,
      align: 'right',
      baseline: 'top',
    });
    plot.text(plot.sx(1), plot.sy(0) + 9, 'B', {
      color: COLORS.graphite,
      size: 10,
      font: SERIF,
      align: 'center',
      baseline: 'top',
    });
    plot.text(plot.sx(c) - 6, plot.sy(s) - 5, 'A', {
      color: COLORS.ink,
      size: 10,
      font: SERIF,
      align: 'right',
      baseline: 'bottom',
      pill: true,
    });
    plot.text(plot.sx(1) + 6, plot.sy(t) - 2, 'C', {
      color: COLORS.coral,
      size: 10,
      font: SERIF,
      align: 'left',
      baseline: 'middle',
    });
    // angle arc at O
    plot.arc(0, 0, 0.22, 0, theta, { color: COLORS.signal, width: 1.2 });
    plot.text(plot.sx(0.28 * Math.cos(theta / 2)), plot.sy(0.28 * Math.sin(theta / 2)), 'θ', {
      color: COLORS.signal,
      size: 10,
      font: SERIF,
      pill: true,
    });

    if (theta > 0.24) {
      plot.text(plot.sx(0.74), plot.sy(0.075), '½ sinθ', {
        color: COLORS.blue,
        size: fs,
        font: MONO,
        align: 'center',
        pill: true,
      });
      plot.text(plot.sx(0.9 * Math.cos(theta / 2)), plot.sy(0.9 * Math.sin(theta / 2)), '½ θ', {
        color: COLORS.signal,
        size: fs,
        font: MONO,
        align: 'center',
        pill: true,
      });
      plot.text(plot.sx(1.03), plot.sy(t * 0.5), '½ tanθ', {
        color: COLORS.coral,
        size: fs,
        font: MONO,
        align: 'left',
        pill: true,
      });
    }
  }
}

export function SandwichCanvas({ theta, lang }) {
  const canvasRef = useCanvas(
    (ctx, w, h) => {
      const small = w < 420;
      const padL = small ? 26 : 34;
      const padR = 14;
      const padT = 14;
      const padB = small ? 22 : 28;
      const spanY = 1.2;
      const y0 = -0.08;
      const plotW = Math.max(10, w - padL - padR);
      const plotH = Math.max(10, h - padT - padB);
      const spanX = spanY * (plotW / plotH);
      const x0 = -0.12;
      const plot = new Plot(ctx, w, h, {
        padL,
        padR,
        padT,
        padB,
        xMin: x0,
        xMax: x0 + spanX,
        yMin: y0,
        yMax: y0 + spanY,
      });
      plot.clear('#FDFDFB');
      plot.grid({ xTicks: [0, 0.25, 0.5, 0.75, 1], yTicks: [0, 0.25, 0.5, 0.75, 1], color: '#EEF2F1' });
      plot.hLine(0, { color: '#B6C4C4', width: 1 });
      plot.vLine(0, { color: '#B6C4C4', width: 1 });
      plot.arrow(0, 0, 1.12, 0, { color: '#B6C4C4', width: 1, head: 5 });
      plot.arrow(0, 0, 0, 1.12, { color: '#B6C4C4', width: 1, head: 5 });

      drawScene(plot, theta);

    },
    [theta, lang],
    { animate: false },
  );

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      role="img"
      aria-label={
        lang === 'zh'
          ? '單位圓內的三角形、扇形與外切三角形，用面積比較證明 sinθ/θ 的極限'
          : 'Triangle, sector and outer triangle on the unit circle comparing areas for the sinθ/θ limit'
      }
    />
  );
}
