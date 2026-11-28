import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { Tex } from '../../components/ui/Math.jsx';
import { Panel, Toggle } from '../../components/ui/Panel.jsx';
import { Slider } from '../../components/ui/Slider.jsx';
import { UnitCircleCanvas } from './UnitCircleCanvas.jsx';
import { CurveLegend, TrigGraphCanvas } from './TrigGraphCanvas.jsx';
import { CAST, TRIG_FUNCTIONS, fnValue, quadrantOf, referenceAngle } from './functions.js';
import { degOf, radOf, fmt } from '../../lib/format.js';
import { piLatex, piText, trigExact } from '../../lib/exact.js';

const TAU2 = Math.PI * 2;
const SPECIAL_DEGREES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];

export function UnitCircleModule() {
  const { t, lang } = useLang();
  const [theta, setTheta] = useState(Math.PI / 6);
  const thetaRef = useRef(theta);
  const [playing, setPlaying] = useState(false);
  const [snap, setSnap] = useState(false);
  const [segments, setSegments] = useState({ sin: true, cos: true, tan: true, csc: false, sec: false, cot: false });
  const [curves, setCurves] = useState({ sin: true, cos: true, tan: false, csc: false, sec: false, cot: false });

  const setAngle = (v) => {
    const clamped = Math.max(-TAU2, Math.min(TAU2, v));
    thetaRef.current = clamped;
    setTheta(clamped);
  };

  useEffect(() => {
    if (!playing) return undefined;
    let raf;
    let last = performance.now();
    let acc = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let v = thetaRef.current + dt * 0.85;
      if (v > TAU2) v -= TAU2 * 2;
      thetaRef.current = v;
      acc += dt;
      if (acc >= 1 / 30) {
        acc = 0;
        setTheta(v);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const q = quadrantOf(theta);
  const cast = CAST[q.key];
  const deg = degOf(theta);
  const radLabel = piLatex(theta, 12);

  const toggleSegment = (key) => setSegments((s) => ({ ...s, [key]: !s[key] }));
  const toggleCurve = (key) => setCurves((s) => ({ ...s, [key]: !s[key] }));

  return (
    <div className="space-y-4">
      <Panel
        eyebrow={t('同步視圖', 'Synchronised view')}
        title={t('單位圓 ↔ 函數圖像', 'Unit circle ↔ function graph')}
        subtitle={t(
          '拖動圓上的紅點 P 或下方滑桿；左邊的線段長度，就是右邊同一時刻的函數值。',
          'Drag P or the slider: each segment on the left is the function value plotted at the same instant on the right.',
        )}
        right={
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
              playing ? 'bg-coral text-white hover:bg-coral/90' : 'bg-ink text-white hover:bg-ink-soft'
            }`}
          >
            {playing ? (
              <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden="true">
                <rect x="2" y="1.5" width="2.8" height="9" rx="0.8" />
                <rect x="7.2" y="1.5" width="2.8" height="9" rx="0.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor" aria-hidden="true">
                <path d="M3 1.6v8.8c0 .5.5.8 1 .5l7-4.4c.4-.3.4-.8 0-1L4 1.1c-.5-.3-1 0-1 .5Z" />
              </svg>
            )}
            {playing ? t('暫停', 'Pause') : t('自動旋轉', 'Auto-rotate')}
          </button>
        }
        bodyClassName="p-3 sm:p-3.5"
      >
        {/* angle strip */}
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-signal/20 bg-signal-soft/50 px-3 py-2">
          <div className="flex items-baseline gap-2">
            <span className="eyebrow text-[9px]">{t('角度', 'Angle')}</span>
            <span className="text-[17px] leading-none text-ink">
              <Tex tex={radLabel ? `\\theta = ${radLabel}` : `\\theta = ${fmt(theta, 4)}`} />
            </span>
          </div>
          <span className="num text-[13px] font-semibold text-ink">{fmt(deg, 1)}°</span>
          <span className="num rounded-full border border-rule bg-white px-2 py-0.5 text-[10px] text-graphite">
            {t('象限', 'Quadrant')} {q.key === 'axis' ? '—' : q.key} · {cast.letter}
          </span>
          <span className="num hidden text-[10px] text-graphite sm:inline">
            {t('參考角', 'Ref.')} {fmt(degOf(referenceAngle(theta)), 1)}°
          </span>
        </div>

        {/* the two canvases */}
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="eyebrow text-[9px]">{t('單位圓 · 六條線段', 'Unit circle · six segments')}</span>
              <span className="num text-[9px] text-mute">r = 1</span>
            </div>
            <UnitCircleCanvas thetaRef={thetaRef} show={segments} lang={lang} onAngleChange={(a) => setAngle(a)} />
            <div className="mt-2 rounded-lg border border-rule-soft bg-paper/60 px-2.5 py-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="eyebrow text-[9px]">{t('顯示線段', 'Show segments')}</span>
                <button
                  type="button"
                  onClick={() => setSegments({ sin: true, cos: true, tan: true, csc: false, sec: false, cot: false })}
                  className="text-[10px] font-medium text-signal hover:underline"
                >
                  {t('重設', 'Reset')}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-x-2 gap-y-0.5">
                {TRIG_FUNCTIONS.map((f) => (
                  <Toggle
                    key={f.key}
                    checked={segments[f.key]}
                    onChange={() => toggleSegment(f.key)}
                    color={f.color}
                    label={
                      <span className="num text-[11px] font-semibold" style={{ color: f.color }}>
                        {f.short}
                      </span>
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="eyebrow text-[9px]">{t('函數圖像 · 以 π 為刻度', 'Function graph · π scale')}</span>
              <span className="num text-[9px] text-mute">−2π … 2π</span>
            </div>
            <TrigGraphCanvas thetaRef={thetaRef} curves={curves} lang={lang} />
            <div className="mt-2 rounded-lg border border-rule-soft bg-paper/60 px-2.5 py-2">
              <div className="mb-1 flex items-center justify-between">
                <span className="eyebrow text-[9px]">{t('顯示曲線', 'Show curves')}</span>
                <button
                  type="button"
                  onClick={() => setCurves({ sin: true, cos: true, tan: false, csc: false, sec: false, cot: false })}
                  className="text-[10px] font-medium text-signal hover:underline"
                >
                  {t('只看 sin / cos', 'sin / cos only')}
                </button>
              </div>
              <CurveLegend curves={curves} onToggle={toggleCurve} />
            </div>
          </div>
        </div>

        {/* slider */}
        <div className="mt-3 border-t border-rule-soft pt-3">
          <Slider
            label={t('拖動角度 θ', 'Drag angle θ')}
            value={Math.round(deg)}
            min={-360}
            max={360}
            step={snap ? 15 : 1}
            onChange={(v) => {
              setPlaying(false);
              setAngle(radOf(v));
            }}
            display={`${Math.round(deg)}°`}
            marks={['−360°', '−180°', '0°', '180°', '360°']}
            accent="#0E7C7B"
          />
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <Toggle checked={snap} onChange={setSnap} label={t('吸附 15°', 'Snap 15°')} color="#0E7C7B" />
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setAngle(Math.PI / 6);
                }}
                className="rounded-md border border-rule bg-white px-2 py-1 text-[10.5px] font-medium text-graphite hover:text-ink"
              >
                {t('重設 θ = π/6', 'Reset θ = π/6')}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SPECIAL_DEGREES.map((d) => {
                const active = Math.abs(deg - d) < 0.5 || Math.abs(deg - d + 360) < 0.5;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setAngle(radOf(d));
                    }}
                    className={`num min-w-[42px] rounded-md border px-1.5 py-1 text-[10px] transition-colors ${
                      active
                        ? 'border-signal bg-signal text-white'
                        : 'border-rule bg-white text-graphite hover:border-signal/40 hover:text-signal'
                    }`}
                  >
                    {piText(radOf(d))}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Panel>

      {/* values + cast */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel
          eyebrow={t('即時數值', 'Live values')}
          title={t('六個函數的精確值', 'Exact values of the six functions')}
          subtitle={t(
            '根式為精確值；「≈」後為四位小數近似。特殊角（15° 的倍數）自動給出根式。',
            'Radicals are exact; “≈” is a 4-dp approximation. Multiples of 15° are shown in radical form.',
          )}
          right={
            <span className="num rounded-full border border-rule px-2 py-0.5 text-[10px] text-graphite">
              θ = {fmt(deg, 1)}°
            </span>
          }
          bodyClassName="p-3"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TRIG_FUNCTIONS.map((f) => {
              const v = fnValue(f.key, theta);
              const { special, value } = trigExact(f.key, theta);
              let exact;
              if (special) {
                exact = value ? value.toLatex() : null;
              } else if (Math.abs(deg - Math.round(deg)) < 1e-9) {
                exact = `\\${f.short}\\,${Math.round(deg)}^\\circ`;
              } else {
                exact = `\\${f.short}\\,\\theta`;
              }
              return (
                <div key={f.key} className="rounded-lg border bg-white px-2.5 py-2" style={{ borderColor: `${f.color}30` }}>
                  <div className="flex items-center justify-between gap-1">
                    <span className="num text-[11px] font-bold" style={{ color: f.color }}>
                      {f.short} θ
                    </span>
                    <span className="text-[9px] text-mute">{lang === 'zh' ? f.zh : f.en}</span>
                  </div>
                  <div className="mt-1 flex min-h-[26px] items-center text-[13px] leading-tight text-ink">
                    {exact === null ? (
                      <span className="text-[10.5px] font-medium text-coral">{t('未定義', 'Undefined')}</span>
                    ) : (
                      <Tex tex={exact} />
                    )}
                  </div>
                  <div className="num mt-0.5 text-[10px] text-graphite">{v === null ? '—' : `≈ ${fmt(v, 4)}`}</div>
                </div>
              );
            })}
          </div>
          <p className="mt-2.5 text-[10.5px] leading-relaxed text-mute">
            {t(
              '非特殊角沒有簡單根式，因此以「函數 + 角度」表示其精確值，例如 sin 37°。',
              'Non-special angles have no simple radical, so the exact value is written symbolically, e.g. sin 37°.',
            )}
          </p>
        </Panel>

        <div className="space-y-4">
          <Panel eyebrow={t('CAST 系統', 'CAST rule')} title={t('象限符號一覽', 'Signs by quadrant')} bodyClassName="p-3">
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { key: 'II', label: 'II', range: '90°–180°' },
                { key: 'I', label: 'I', range: '0°–90°' },
                { key: 'III', label: 'III', range: '180°–270°' },
                { key: 'IV', label: 'IV', range: '270°–360°' },
              ].map((cell) => {
                const info = CAST[cell.key];
                const active = q.key === cell.key;
                return (
                  <div
                    key={cell.key}
                    className="rounded-lg border px-2.5 py-2 transition-all"
                    style={{
                      borderColor: active ? info.color : '#E9EDEE',
                      background: active ? `${info.color}0E` : '#fff',
                      boxShadow: active ? `inset 0 0 0 1px ${info.color}33` : 'none',
                    }}
                  >
                    <div className="flex items-baseline justify-between">
                      <span className="num text-[11px] font-semibold" style={{ color: active ? info.color : '#5F7178' }}>
                        {cell.label}
                      </span>
                      <span
                        className="num grid h-5 w-5 place-items-center rounded-md text-[10px] font-bold text-white"
                        style={{ background: active ? info.color : '#C9D3D4' }}
                      >
                        {info.letter}
                      </span>
                    </div>
                    <div className="mt-1 text-[10px] leading-tight text-graphite">{lang === 'zh' ? info.zh : info.en}</div>
                    <div className="num mt-0.5 text-[9px] text-mute">{cell.range}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 rounded-md bg-paper px-2.5 py-2 text-[10.5px] leading-relaxed text-graphite">
              {q.key === 'axis'
                ? t('θ 落在坐標軸上，函數值可能為 0 或未定義。', 'θ lies on an axis; a value may be 0 or undefined.')
                : `${t('θ 在第', 'θ is in quadrant ')}${q.q}${t('象限：', ': ')}${['sin', 'cos', 'tan']
                    .map((k) => {
                      const v = fnValue(k, theta);
                      return `${k} ${v === null ? '—' : v >= 0 ? '+' : '−'}`;
                    })
                    .join(', ')}`}
            </div>
          </Panel>

          <div className="rounded-lg border border-dashed border-rule bg-white/60 px-3 py-2.5">
            <div className="eyebrow mb-1 text-[9px]">{t('觀察重點', 'What to notice')}</div>
            <p className="text-[10.5px] leading-relaxed text-graphite">
              {t(
                'cos θ 是 P 的 x 坐標，sin θ 是 y 坐標；tan θ 在過 (1,0) 的切線上量度，sec θ 與 csc θ 則沿割線量度。θ 離開第一象限後線段會變號，但定義不變。',
                'cos θ is the x-coordinate of P and sin θ its y-coordinate; tan θ is measured on the tangent at (1,0), while sec θ and csc θ run along the secant. Outside quadrant I the segments change sign, not definition.',
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
