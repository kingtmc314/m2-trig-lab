import { useRef } from 'react';
import { useCanvas } from '../../hooks/useCanvas.js';
import { Plot, COLORS } from '../../lib/plot.js';
import { FN_MAP, quadrantOf } from './functions.js';
import { unwrapNear } from '../../lib/format.js';

const fmt = (v) => {
  if (v === null) return '—';
  const s = Math.abs(v) < 5e-4 ? '0' : v.toFixed(2);
  return s;
};

export function UnitCircleCanvas({ thetaRef, show, lang, onAngleChange }) {
  const dragging = useRef(false);

  const angleFromEvent = (event, canvas) => {
    const rect = canvas.getBoundingClientRect();
    const pad = 22;
    const w = rect.width;
    const h = rect.height;
    const plotW = w - pad * 2;
    const plotH = h - pad * 2;
    const scale = plotH / 4.0;
    const cx = pad + (1.85 / 4.0) * plotW;
    const cy = pad + plotH / 2;
    const dx = event.clientX - rect.left - cx;
    const dy = event.clientY - rect.top - cy;
    return Math.atan2(-dy / scale, dx / scale);
  };

  const handlePointer = (event) => {
    if (!onAngleChange) return;
    const raw = angleFromEvent(event, event.currentTarget);
    onAngleChange(unwrapNear(raw, thetaRef.current));
  };

  const canvasRef = useCanvas(
    (ctx, w, h) => {
      const theta = thetaRef.current;
      const pad = 22;
      const plotW = w - pad * 2;
      const plotH = h - pad * 2;
      const spanY = 4.0;
      const spanX = 4.0;
      const plot = new Plot(ctx, w, h, {
        padL: pad,
        padR: pad,
        padT: pad,
        padB: pad,
        xMin: -1.85,
        xMax: 2.15,
        yMin: -spanY / 2,
        yMax: spanY / 2,
      });
      plot.clear('#FDFDFB');

      const grid = [];
      for (let v = -2; v <= 2; v += 0.5) grid.push(v);
      plot.grid({ xTicks: grid, yTicks: grid, color: '#E9EEED' });

      // quadrant guides
      ctx.save();
      plot.clip();
      ctx.strokeStyle = '#D7DEDD';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(plot.sx(0), plot.pad.t);
      ctx.lineTo(plot.sx(0), plot.pad.t + plot.plotH);
      ctx.moveTo(plot.pad.l, plot.sy(0));
      ctx.lineTo(plot.pad.l + plot.plotW, plot.sy(0));
      ctx.stroke();
      ctx.restore();

      const small = w < 380;
      const tiny = w < 430;
      const fs = small ? 9 : 10;
      const qfs = fs + 1;
      const qf = '"IBM Plex Mono", monospace';
      plot.text(plot.pad.l + 10, plot.pad.t + 10, 'II', { color: '#C2CCCD', size: qfs, font: qf, align: 'left', baseline: 'top' });
      plot.text(plot.pad.l + plot.plotW - 10, plot.pad.t + 10, 'I', { color: '#C2CCCD', size: qfs, font: qf, align: 'right', baseline: 'top' });
      plot.text(plot.pad.l + 10, plot.pad.t + plot.plotH - 10, 'III', { color: '#C2CCCD', size: qfs, font: qf, align: 'left', baseline: 'bottom' });
      plot.text(plot.pad.l + plot.plotW - 10, plot.pad.t + plot.plotH - 10, 'IV', { color: '#C2CCCD', size: qfs, font: qf, align: 'right', baseline: 'bottom' });

      // axes with unit ticks
      plot.axes({
        xTicks: [-2, -1, 1, 2],
        yTicks: [-2, -1, 1, 2],
        xFmt: (v) => String(v),
        yFmt: (v) => String(v),
        color: '#B6C2C4',
        tickSize: 4,
        fontSize: small ? 9 : 10,
      });

      // unit circle
      plot.circle(0, 0, 1, { stroke: '#2B3B41', width: 1.7 });
      plot.dot(1, 0, { r: 2.4, fill: '#2B3B41', strokeWidth: 0 });
      plot.dot(0, 1, { r: 2.4, fill: '#2B3B41', strokeWidth: 0 });
      plot.dot(-1, 0, { r: 2.4, fill: '#2B3B41', strokeWidth: 0 });
      plot.dot(0, -1, { r: 2.4, fill: '#2B3B41', strokeWidth: 0 });

      // axis names
      plot.text(plot.pad.l + plot.plotW - 6, plot.sy(0) - 7, 'x', { color: COLORS.mute, size: 10, font: '"Fraunces", serif', align: 'right', baseline: 'bottom' });
      plot.text(plot.sx(0) - 7, plot.pad.t + 2, 'y', { color: COLORS.mute, size: 10, font: '"Fraunces", serif', align: 'right', baseline: 'top' });

      const s = Math.sin(theta);
      const c = Math.cos(theta);
      const t = Math.abs(c) < 1e-12 ? null : s / c;
      const px = c;
      const py = s;

      // angle wedge + arc
      if (Math.abs(theta) > 0.001) {
        plot.wedge(0, 0, 0.42, 0, theta, { fill: 'rgba(14,124,123,0.10)' });
        plot.arc(0, 0, 0.42, 0, theta, { stroke: COLORS.signal, width: 1.6 });
        const mid = theta / 2 + 0.06;
        const lx = 0.56 * Math.cos(mid);
        const ly = 0.56 * Math.sin(mid);
        plot.text(plot.sx(lx), plot.sy(ly), 'θ', { color: COLORS.signal, size: fs + 1, font: '"Fraunces", serif', pill: true });
      }

      // tangent lines when relevant
      if (show.tan || show.sec) {
        plot.vLine(1, { color: '#6D4AFF', width: 1, dash: [3, 3], opacity: 0.28 });
      }
      if (show.cot || show.csc) {
        plot.hLine(1, { color: '#BE185D', width: 1, dash: [3, 3], opacity: 0.28 });
      }

      const clampView = (v, lim) => Math.max(-lim, Math.min(lim, v));

      // ---- cos θ (horizontal, on x axis) ----
      if (show.cos) {
        plot.segment(0, 0, c, 0, { color: FN_MAP.cos.color, width: 3.4 });
        plot.text(plot.sx(c / 2), plot.sy(0) + (Math.abs(s) < 0.25 ? 16 : 13), tiny ? 'cos' : `cos θ = ${fmt(c)}`, {
          color: FN_MAP.cos.color,
          size: fs,
          font: '"IBM Plex Mono", monospace',
          pill: true,
        });
      }

      // ---- sin θ (vertical) ----
      if (show.sin) {
        plot.segment(c, 0, c, s, { color: FN_MAP.sin.color, width: 3.4 });
        const lx = c + (c >= 0 ? (tiny ? -0.15 : -0.09) : tiny ? 0.15 : 0.09);
        plot.text(plot.sx(lx), plot.sy(s / 2), tiny ? 'sin' : `sin θ = ${fmt(s)}`, {
          color: FN_MAP.sin.color,
          size: fs,
          font: '"IBM Plex Mono", monospace',
          align: c >= 0 ? 'right' : 'left',
          pill: true,
        });
        // right angle marker at the foot
        const d = 0.07;
        const sx = c >= 0 ? -1 : 1;
        const sy = s >= 0 ? 1 : -1;
        plot.poly(
          [
            [c + sx * d, 0],
            [c + sx * d, sy * d],
            [c, sy * d],
          ],
          { stroke: '#8B9AA0', width: 1, fill: null },
        );
      }

      // ---- tan θ (on x = 1) ----
      if (show.tan && t !== null) {
        const ty = clampView(t, 2.15);
        plot.segment(1, 0, 1, ty, { color: FN_MAP.tan.color, width: 3.2 });
        const tanFits = plot.sx(1) + 82 < w - 6;
        plot.text(
          plot.sx(1) + (tanFits ? 7 : -7),
          plot.sy(ty / 2) + (tiny ? (ty > 0 ? 15 : -15) : 0),
          tiny ? 'tan' : `tan θ = ${fmt(t)}`,
          {
          color: FN_MAP.tan.color,
          size: fs,
          font: '"IBM Plex Mono", monospace',
          align: tanFits ? 'left' : 'right',
          pill: true,
          },
        );
        plot.dot(1, ty, { r: 3, fill: FN_MAP.tan.color });
        if (Math.abs(t) > 2.15) {
          plot.text(plot.sx(1) + 7, plot.sy(ty > 0 ? 2.15 : -2.15) + (ty > 0 ? -8 : 8), '↕', {
            color: FN_MAP.tan.color,
            size: 11,
          });
        }
      }

      // ---- cot θ (on y = 1) ----
      if (show.cot && t !== null && Math.abs(t) > 1e-9) {
        const cx = clampView(1 / t, 2.15);
        plot.segment(0, 1, cx, 1, { color: FN_MAP.cot.color, width: 3.2 });
        plot.text(plot.sx(cx / 2), plot.sy(1) - 9, tiny ? 'cot' : `cot θ = ${fmt(1 / t)}`, {
          color: FN_MAP.cot.color,
          size: fs,
          font: '"IBM Plex Mono", monospace',
          pill: true,
        });
      }

      // ---- sec θ (from O to x = 1 along the secant) ----
      if (show.sec && t !== null) {
        const ty = clampView(t, 2.15);
        plot.segment(0, 0, 1, ty, { color: FN_MAP.sec.color, width: 2.2, dash: [5, 3] });
        plot.text(plot.sx(0.72), plot.sy(ty * 0.72) + (ty > 0 ? 12 : -12), tiny ? 'sec' : `sec θ = ${fmt(1 / c)}`, {
          color: FN_MAP.sec.color,
          size: fs,
          font: '"IBM Plex Mono", monospace',
          pill: true,
        });
      }

      // ---- csc θ (from O to y = 1 along the secant) ----
      if (show.csc && t !== null && Math.abs(t) > 1e-9) {
        const cx = clampView(1 / t, 2.15);
        plot.segment(0, 0, cx, 1, { color: FN_MAP.csc.color, width: 2.2, dash: [5, 3] });
        plot.text(plot.sx(cx * 0.72) - 8, plot.sy(0.72), tiny ? 'csc' : `csc θ = ${fmt(1 / s)}`, {
          color: FN_MAP.csc.color,
          size: fs,
          font: '"IBM Plex Mono", monospace',
          align: 'right',
          pill: true,
        });
      }

      // radius OP and point P
      plot.segment(0, 0, px, py, { color: '#0F2027', width: 1.6 });
      plot.dot(px, py, { r: 5.5, fill: COLORS.coral, stroke: '#fff', strokeWidth: 2 });
      const pFits = plot.sx(px) + 20 < w - 6;
      plot.text(plot.sx(px) + (pFits ? 12 : -12), plot.sy(py) - 13, 'P', {
        color: COLORS.ink,
        size: 12,
        font: '"Fraunces", serif',
        align: pFits ? 'left' : 'right',
        pill: true,
      });

      // quadrant marker near P
      const q = quadrantOf(theta);
      if (q.key !== 'axis') {
        plot.text(plot.sx(0) + (c > 0 ? 22 : -22), plot.pad.t + 26, `${q.key}`, {
          color: COLORS.signal,
          size: 11,
          font: '"IBM Plex Mono", monospace',
          pill: true,
        });
      }

      plot.frameTicks();
    },
    [show, lang],
    { animate: true },
  );

  return (
    <div className="canvas-frame aspect-square w-full">
      <canvas
        ref={canvasRef}
        className="cursor-grab active:cursor-grabbing"
        aria-label={lang === 'zh' ? '單位圓互動圖，可拖動圓上的點 P' : 'Interactive unit circle; drag point P'}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          handlePointer(e);
        }}
        onPointerMove={(e) => {
          if (dragging.current) handlePointer(e);
        }}
        onPointerUp={(e) => {
          dragging.current = false;
          e.currentTarget.releasePointerCapture?.(e.pointerId);
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      />
    </div>
  );
}
