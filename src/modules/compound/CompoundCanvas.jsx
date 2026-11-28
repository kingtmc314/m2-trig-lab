import { useRef } from 'react';
import { useCanvas } from '../../hooks/useCanvas.js';
import { Plot, COLORS } from '../../lib/plot.js';

const MONO = '"IBM Plex Mono", monospace';
const SERIF = '"Fraunces", serif';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/** Right-angle mark at V between the two unit directions u and v. */
function rightMark(plot, vx, vy, u, v, s = 0.032, color = '#9AA9AC') {
  plot.poly(
    [
      [vx + u[0] * s, vy + u[1] * s],
      [vx + (u[0] + v[0]) * s, vy + (u[1] + v[1]) * s],
      [vx + v[0] * s, vy + v[1] * s],
    ],
    { close: false, stroke: color, width: 1, opacity: 0.9 },
  );
}

export function CompoundCanvas({ A, B, step, lang }) {
  const stepRef = useRef(step);
  stepRef.current = step;
  const easeRef = useRef(0);

  const canvasRef = useCanvas(
    (ctx, w, h) => {
      const target = stepRef.current;
      easeRef.current += (target - easeRef.current) * 0.17;
      if (Math.abs(target - easeRef.current) < 0.002) easeRef.current = target;
      const e = easeRef.current;

      const small = w < 380;
      const padL = small ? 26 : 34;
      const padR = small ? 10 : 16;
      const padT = 14;
      const padB = small ? 20 : 26;
      const spanY = 1.16;
      const y0 = -0.1;
      const plotW = Math.max(10, w - padL - padR);
      const plotH = Math.max(10, h - padT - padB);
      const spanX = spanY * (plotW / plotH);
      const x0 = -0.16;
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

      const ca = Math.cos(A);
      const sa = Math.sin(A);
      const cb = Math.cos(B);
      const sb = Math.sin(B);
      const Ax = cb * ca;
      const Ay = cb * sa;
      const Px = Math.cos(A + B);
      const Py = Math.sin(A + B);
      const total = A + B;

      // soft grid
      const xt = [];
      for (let x = 0; x <= 1.0001; x += 0.25) xt.push(x);
      const yt = [];
      for (let y = 0; y <= 1.0001; y += 0.25) yt.push(y);
      plot.grid({ xTicks: xt, yTicks: yt, color: '#EEF2F1' });
      plot.hLine(0, { color: '#B6C4C4', width: 1 });
      plot.vLine(0, { color: '#B6C4C4', width: 1 });
      plot.arrow(0, 0, 1.12, 0, { color: '#B6C4C4', width: 1, head: 5 });
      plot.arrow(0, 0, 0, 1.08, { color: '#B6C4C4', width: 1, head: 5 });
      plot.text(plot.sx(1.12) - 2, plot.sy(0) + 10, 'x', { color: COLORS.mute, size: 9, font: SERIF, align: 'right' });
      plot.text(plot.sx(0) + 6, plot.sy(1.08) - 2, 'y', { color: COLORS.mute, size: 9, font: SERIF, baseline: 'bottom' });

      // outer rectangle O-Q-P-Y
      plot.poly(
        [
          [0, 0],
          [Px, 0],
          [Px, Py],
          [0, Py],
        ],
        { fill: 'rgba(14,124,123,0.035)', stroke: '#C9D6D5', width: 1, dash: [4, 4] },
      );

      // inner rectangle S-Q-R-A appears with step 2
      const inner = clamp01(e - 1);
      if (inner > 0) {
        plot.poly(
          [
            [Ax, 0],
            [Px, 0],
            [Px, Ay],
            [Ax, Ay],
          ],
          { fill: `rgba(180,83,9,${0.07 * inner})`, stroke: '#D8C7AE', width: 1, dash: [3, 3], opacity: inner },
        );
      }

      // triangle O-A-P (always)
      plot.poly(
        [
          [0, 0],
          [Ax, Ay],
          [Px, Py],
        ],
        { fill: 'rgba(14,124,123,0.10)', stroke: 'rgba(14,124,123,0.25)', width: 1 },
      );

      // triangle O-A-S (step 1)
      const t1 = clamp01(e);
      if (t1 > 0) {
        plot.poly(
          [
            [0, 0],
            [Ax, Ay],
            [Ax, 0],
          ],
          { fill: `rgba(37,99,235,${0.10 * t1})`, stroke: 'rgba(37,99,235,0.25)', width: 1, opacity: t1 },
        );
      }
      // triangle A-R-P (step 2)
      if (inner > 0) {
        plot.poly(
          [
            [Ax, Ay],
            [Px, Ay],
            [Px, Py],
          ],
          { fill: `rgba(109,74,255,${0.10 * inner})`, stroke: 'rgba(109,74,255,0.25)', width: 1, opacity: inner },
        );
      }

      // right-angle marks
      rightMark(plot, Ax, Ay, [-ca, -sa], [-sa, ca], 0.034);
      rightMark(plot, Ax, 0, [-1, 0], [0, 1], 0.03, '#B6C4C4');
      if (inner > 0.35) rightMark(plot, Px, Ay, [-1, 0], [0, 1], 0.03, '#C9B79E');

      // ---- sides -------------------------------------------------------
      // OP
      plot.segment(0, 0, Px, Py, { color: COLORS.ink, width: 2 });
      // OA
      plot.segment(0, 0, Ax, Ay, { color: COLORS.signal, width: 2.4 });
      // AP
      plot.segment(Ax, Ay, Px, Py, { color: COLORS.coral, width: 2.4 });

      // step 1: OS, AS
      if (t1 > 0.01) {
        plot.segment(0, 0, Ax, 0, { color: COLORS.blue, width: 3, opacity: t1 });
        plot.segment(Ax, 0, Ax, Ay, { color: COLORS.amber, width: 3, opacity: t1 });
      }
      // step 2: AR, PR
      if (inner > 0.01) {
        plot.segment(Ax, Ay, Px, Ay, { color: COLORS.violet, width: 3, opacity: inner });
        plot.segment(Px, Ay, Px, Py, { color: COLORS.teal, width: 3, opacity: inner });
      }
      // step 3: OQ and PQ highlighted
      const t3 = clamp01(e - 2);
      if (t3 > 0.01) {
        plot.segment(0, -0.022, Px, -0.022, { color: COLORS.coral, width: 3, opacity: t3 });
        plot.segment(Px + 0.024, 0, Px + 0.024, Py, { color: COLORS.magenta, width: 3, opacity: t3 });
      }

      // ---- angle arcs --------------------------------------------------
      const rA = Math.min(0.24, 0.34 * Math.max(cb, 0.4));
      plot.arc(0, 0, rA, 0, A, { color: COLORS.amber, width: 1.6 });
      plot.arc(0, 0, rA + 0.075, A, total, { color: COLORS.signal, width: 1.8 });
      const midA = A / 2;
      const midB = A + B / 2;
      plot.text(plot.sx((rA + 0.03) * Math.cos(midA)), plot.sy((rA + 0.03) * Math.sin(midA)), 'A', {
        color: COLORS.amber,
        size: 11,
        font: SERIF,
        pill: true,
      });
      plot.text(
        plot.sx((rA + 0.105) * Math.cos(midB)),
        plot.sy((rA + 0.105) * Math.sin(midB)),
        'B',
        { color: COLORS.signal, size: 11, font: SERIF, pill: true },
      );

      // ---- dots --------------------------------------------------------
      plot.dot(Px, Py, { r: 5, fill: COLORS.coral, stroke: '#fff', strokeWidth: 1.8 });
      plot.dot(Ax, Ay, { r: 4.2, fill: COLORS.signal, stroke: '#fff', strokeWidth: 1.6 });
      plot.ring(0, 0, { r: 3.4, stroke: COLORS.ink, strokeWidth: 1.4 });

      // ---- labels ------------------------------------------------------
      const label = (x, y, text, color, opts = {}) =>
        plot.text(x, y, text, {
          color,
          size: small ? 8.5 : 9.5,
          font: MONO,
          pill: true,
          ...opts,
        });

      const nOP = [-(Py) / 1, Px / 1];
      label(
        plot.sx(Px / 2 + nOP[0] * 0.032),
        plot.sy(Py / 2 + nOP[1] * 0.032),
        '1',
        COLORS.ink,
        { size: 11, font: SERIF },
      );
      if (e < 2.6) {
        label(
          plot.sx(Ax / 2 + sa * 0.03),
          plot.sy(Ay / 2 - ca * 0.03),
          'cos B',
          COLORS.signal,
        );
      }
      if (e < 1.6) {
        label(
          plot.sx((Ax + Px) / 2 + ca * 0.028),
          plot.sy((Ay + Py) / 2 + sa * 0.028),
          'sin B',
          COLORS.coral,
        );
      }

      if (e < 2.6) {
        // step 1 labels
        if (t1 > 0.15) {
          label(plot.sx(Ax / 2), plot.sy(-0.048), 'cosA cosB', COLORS.blue, { opacity: t1 });
          label(plot.sx(Ax) - 5, plot.sy(Ay / 2), 'sinA cosB', COLORS.amber, {
            align: 'right',
            opacity: t1,
          });
        }
        // step 2 labels
        if (inner > 0.15) {
          label(plot.sx((Ax + Px) / 2), plot.sy(Ay - 0.026), 'sinA sinB', COLORS.violet, {
            opacity: inner,
            baseline: 'top',
          });
          label(plot.sx(Px) + 5, plot.sy((Ay + Py) / 2), 'cosA sinB', COLORS.teal, {
            align: 'left',
            opacity: inner,
          });
        }
      }

      if (t3 > 0.15) {
        label(plot.sx(Px / 2), plot.sy(-0.072), 'cos(A+B)', COLORS.coral, { opacity: t3, size: small ? 9 : 10 });
        label(plot.sx(Px) + 7, plot.sy(Py / 2), 'sin(A+B)', COLORS.magenta, {
          align: 'left',
          opacity: t3,
          size: small ? 9 : 10,
        });
      }

      // point labels
      plot.text(plot.sx(Px) + 8, plot.sy(Py) - 8, 'P', {
        color: COLORS.ink,
        size: 11,
        font: SERIF,
        align: 'left',
        baseline: 'bottom',
        pill: true,
      });
      plot.text(plot.sx(Ax) - 7, plot.sy(Ay) - 6, 'A', {
        color: COLORS.ink,
        size: 10,
        font: SERIF,
        align: 'right',
        baseline: 'bottom',
        pill: true,
      });
      plot.text(plot.sx(0) - 6, plot.sy(0) + 8, 'O', {
        color: COLORS.graphite,
        size: 10,
        font: SERIF,
        align: 'right',
        baseline: 'top',
      });
      plot.text(plot.sx(Px) + 3, plot.sy(0) + 9, 'Q', {
        color: COLORS.graphite,
        size: 9,
        font: SERIF,
        align: 'center',
        baseline: 'top',
      });
      plot.text(plot.sx(Ax) - 3, plot.sy(0) + 9, 'S', {
        color: COLORS.graphite,
        size: 9,
        font: SERIF,
        align: 'center',
        baseline: 'top',
      });
      if (inner > 0.5) {
        plot.text(plot.sx(Px) + 4, plot.sy(Ay) - 4, 'R', {
          color: COLORS.graphite,
          size: 9,
          font: SERIF,
          align: 'left',
          baseline: 'bottom',
        });
      }

    },
    [A, B, step, lang],
    { animate: true },
  );

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      role="img"
      aria-label={
        lang === 'zh'
          ? '複角公式幾何證明：矩形內接直角三角形，逐步標示各邊長'
          : 'Geometric proof of the compound angle formulae inside a rectangle'
      }
    />
  );
}
