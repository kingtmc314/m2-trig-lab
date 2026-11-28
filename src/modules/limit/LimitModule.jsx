import { useState } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { Panel, PitfallCard } from '../../components/ui/Panel.jsx';
import { Slider } from '../../components/ui/Slider.jsx';
import { Tex } from '../../components/ui/Math.jsx';
import { SandwichCanvas } from './SandwichCanvas.jsx';
import { fmt } from '../../lib/format.js';

const LOG_MIN = -3;
const LOG_MAX = Math.log10(Math.PI / 3);

function AreaBar({ label, sub, value, pct, color }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-ink-soft">{label}</span>
        <span className="num text-[10.5px] font-semibold tabular-nums" style={{ color }}>
          {value}
        </span>
      </div>
      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-rule-soft">
        <div
          className="h-full rounded-full transition-[width] duration-200"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="mt-0.5 flex justify-between text-[9px] text-mute">
        <span>{sub}</span>
        <span className="num">{fmt(pct, 2)}%</span>
      </div>
    </div>
  );
}

export function LimitModule() {
  const { t, lang } = useLang();
  const [logTheta, setLogTheta] = useState(Math.log10(Math.PI / 6));
  const theta = 10 ** logTheta;

  const sin = Math.sin(theta);
  const tan = Math.tan(theta);
  const inner = 0.5 * sin;
  const sector = 0.5 * theta;
  const outer = 0.5 * tan;
  const ratio = sin / theta;
  const max = outer;

  const quick = [
    { v: Math.PI / 3, label: 'π/3' },
    { v: Math.PI / 4, label: 'π/4' },
    { v: Math.PI / 6, label: 'π/6' },
    { v: 0.1, label: '0.1' },
    { v: 0.01, label: '0.01' },
    { v: 0.001, label: '0.001' },
  ];

  const rows = [Math.PI / 3, 0.5, 0.1, 0.01, 0.001];
  const nearest = rows.reduce(
    (best, r, i) => (Math.abs(Math.log10(r) - logTheta) < Math.abs(Math.log10(rows[best]) - logTheta) ? i : best),
    0,
  );

  return (
    <div className="space-y-4">
      <Panel
        eyebrow={t('夾逼定理 · SANDWICH THEOREM', 'SANDWICH THEOREM')}
        title={t('三塊面積，一個極限', 'Three areas, one limit')}
        subtitle={t(
          '同一個 θ，內接三角形、扇形與外切三角形層層包住。θ 越小，三塊面積越接近，sinθ/θ 被夾向 1。',
          'For the same θ, the inner triangle, the sector and the outer triangle nest together. As θ shrinks, the three areas close in and squeeze sinθ/θ towards 1.',
        )}
        bodyClassName="p-3 sm:p-4"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <div className="min-w-0">
            <div className="h-[300px] w-full overflow-hidden rounded-xl border border-rule bg-white sm:h-[380px]">
              <SandwichCanvas theta={theta} lang={lang} />
            </div>
            <div className="mt-3">
              <Slider
                label={t('角度 θ（對數刻度）', 'Angle θ (log scale)')}
                value={logTheta}
                min={LOG_MIN}
                max={LOG_MAX}
                step={0.002}
                onChange={setLogTheta}
                display={`${fmt(theta, 5)} rad · ${fmt((theta * 180) / Math.PI, 2)}°`}
                accent="#0E7C7B"
                marks={['0.001', '0.01', '0.1', 'π/3']}
              />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="eyebrow mr-1 text-[9px]">{t('快速跳到', 'Jump to')}</span>
              {quick.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => setLogTheta(Math.log10(q.v))}
                  className={`num shrink-0 rounded-md border px-2 py-1 text-[10px] transition-colors ${
                    Math.abs(theta - q.v) < 1e-9
                      ? 'border-signal bg-signal text-white'
                      : 'border-rule bg-white text-graphite hover:border-signal/40 hover:text-signal'
                  }`}
                >
                  {q.label}
                </button>
              ))}

            </div>
          </div>

          <div className="min-w-0">
            <div className="rounded-xl border border-rule bg-white p-3">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-[9px]">{t('三塊面積（真實比例）', 'Three areas (true scale)')}</span>
                <span className="num text-[9px] text-mute">θ = {fmt(theta, 5)}</span>
              </div>
              <div className="mt-2 space-y-2.5">
                <AreaBar
                  label={t('內接三角形 ½ sinθ', 'Inner triangle ½ sinθ')}
                  sub={t('藍色區域', 'blue region')}
                  value={inner.toFixed(9)}
                  pct={(inner / max) * 100}
                  color="#2563EB"
                />
                <AreaBar
                  label={t('扇形 ½ θ', 'Sector ½ θ')}
                  sub={t('綠色區域', 'teal region')}
                  value={sector.toFixed(9)}
                  pct={(sector / max) * 100}
                  color="#0E7C7B"
                />
                <AreaBar
                  label={t('外切三角形 ½ tanθ', 'Outer triangle ½ tanθ')}
                  sub={t('橙色區域', 'orange region')}
                  value={outer.toFixed(9)}
                  pct={100}
                  color="#E4572E"
                />
              </div>
              <div className="mt-2 rounded-md bg-paper/70 px-2 py-1.5 text-[10px] leading-snug text-graphite">
                {t(
                  '三條長條的寬度以最大者（外切三角形）為 100%。θ 越小，三條越接近等長。',
                  'Bars are scaled so the largest area (outer triangle) is 100%. The smaller θ is, the closer the three bars are.',
                )}
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-signal/25 bg-signal-soft/40 p-3">
              <div className="eyebrow text-[9px] text-signal">{t('核心比值', 'The key ratio')}</div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="text-[13px] text-ink">
                  <Tex tex="\dfrac{\sin\theta}{\theta}" />
                </span>
                <span className="num text-[20px] font-semibold tabular-nums text-signal">{ratio.toFixed(9)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] text-graphite">
                <span>
                  1 − sinθ/θ ={' '}
                  <span className="num font-semibold text-ink">{(1 - ratio).toExponential(3)}</span>
                </span>
                <span className="num text-signal">→ 1</span>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-rule bg-white p-3">
              <div className="eyebrow text-[9px]">{t('數值收斂', 'Numerical convergence')}</div>
              <table className="mt-1.5 w-full text-[10.5px]">
                <thead>
                  <tr className="text-left text-[9px] uppercase tracking-[0.1em] text-mute">
                    <th className="pb-1 font-medium">θ</th>
                    <th className="pb-1 text-right font-medium">sinθ</th>
                    <th className="pb-1 text-right font-medium">sinθ/θ</th>
                  </tr>
                </thead>
                <tbody className="num">
                  {rows.map((r, i) => (
                    <tr
                      key={r}
                      className={i === nearest ? 'bg-signal-soft/60 font-semibold text-ink' : 'text-graphite'}
                    >
                      <td className="py-0.5">
                        {i === 0 ? 'π/3' : String(r)}
                        {i === nearest ? <span className="ml-1 text-[8px] text-signal">◀</span> : null}
                      </td>
                      <td className="py-0.5 text-right tabular-nums">{Math.sin(r).toFixed(9)}</td>
                      <td className="py-0.5 text-right tabular-nums">{(Math.sin(r) / r).toFixed(9)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
        <Panel eyebrow={t('證明', 'Proof')} title={t('由面積不等式到極限', 'From areas to the limit')} bodyClassName="p-4">
          <div className="rounded-lg border border-rule-soft bg-white px-3 py-2">
            <Tex
              tex="\tfrac{1}{2}\sin\theta\;<\;\tfrac{1}{2}\theta\;<\;\tfrac{1}{2}\tan\theta,\qquad 0<\theta<\tfrac{\pi}{2}"
              className="text-[13px]"
            />
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-graphite">
            {t(
              '三塊區域都夾在角 θ 內：內接三角形的面積是 ½ sinθ，扇形是 ½ θ（θ 用弧度），外切三角形是 ½ tanθ。',
              'All three regions sit inside the angle θ: the inner triangle has area ½ sinθ, the sector ½ θ (θ in radians), and the outer triangle ½ tanθ.',
            )}
          </p>
          <div className="mt-2 rounded-lg border border-rule-soft bg-white px-3 py-2">
            <div className="eyebrow text-[8.5px]">{t('三邊同除以 ½ sinθ', 'Divide through by ½ sinθ')}</div>
            <Tex tex="1\;<\;\dfrac{\theta}{\sin\theta}\;<\;\dfrac{1}{\cos\theta}" className="mt-1 text-[13px]" />
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-graphite">
            {t(
              '當 θ → 0⁺，cosθ → 1，所以 1/cosθ → 1。左右兩邊都趨向 1，被夾在中間的 θ/sinθ 也只能趨向 1，取倒數便得 sinθ/θ → 1。',
              'As θ → 0⁺, cosθ → 1, so 1/cosθ → 1. Both outer bounds tend to 1, hence θ/sinθ is squeezed to 1; taking reciprocals gives sinθ/θ → 1.',
            )}
          </p>
          <div className="mt-2 rounded-lg border border-signal/25 bg-signal-soft/40 px-3 py-2 text-center">
            <Tex tex="\lim_{\theta\to0}\frac{\sin\theta}{\theta}=1" className="text-[16px]" />
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-mute">
            {t(
              '因為 sin(−θ)/(−θ) = sinθ/θ，函數是偶函數，所以左極限與右極限相同，雙側極限也是 1。',
              'Since sin(−θ)/(−θ) = sinθ/θ, the function is even, so the left and right limits agree and the two-sided limit is also 1.',
            )}
          </p>
        </Panel>

        <Panel eyebrow={t('幾何直觀', 'Geometric intuition')} title={t('為甚麼扇形面積是 ½θ？', 'Why is the sector area ½θ?')} bodyClassName="p-4">
          <p className="text-[12px] leading-relaxed text-graphite">
            {t(
              '整個圓的面積是 πr² = π。扇形佔整個圓的比例是 θ/2π，所以面積是 π × θ/2π = θ/2。這個公式只在 θ 用弧度時成立；若用度數，面積會是 πθ/360。',
              'The whole circle has area πr² = π. The sector occupies θ/2π of it, so its area is π × θ/2π = θ/2. This only works when θ is in radians; in degrees the area would be πθ/360.',
            )}
          </p>
          <div className="mt-2 grid gap-2">
            <div className="flex items-center justify-between rounded-md bg-paper/70 px-2.5 py-1.5">
              <span className="text-[10.5px] text-graphite">{t('圓面積', 'Circle area')}</span>
              <Tex tex="\pi r^2=\pi" className="text-[11px]" />
            </div>
            <div className="flex items-center justify-between rounded-md bg-paper/70 px-2.5 py-1.5">
              <span className="text-[10.5px] text-graphite">{t('扇形佔比', 'Sector fraction')}</span>
              <Tex tex="\dfrac{\theta}{2\pi}" className="text-[11px]" />
            </div>
            <div className="flex items-center justify-between rounded-md bg-paper/70 px-2.5 py-1.5">
              <span className="text-[10.5px] text-graphite">{t('扇形面積', 'Sector area')}</span>
              <Tex tex="\pi\cdot\dfrac{\theta}{2\pi}=\dfrac{\theta}{2}" className="text-[11px]" />
            </div>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-mute">
            {t(
              '這也是為甚麼微積分中的三角函數極限、導數公式都要求弧度：只有弧度制下，扇形面積與弧長才等於 ½θ 與 θ。',
              'This is why trigonometric limits and derivative formulae in calculus require radians: only in radians are the sector area and arc length equal to ½θ and θ.',
            )}
          </p>
        </Panel>
      </div>

      <PitfallCard
        title={t('DSE 常犯錯誤', 'Exam pitfalls')}
        items={[
          t(
            '用度數代入 ½θ 或 sinθ/θ。所有微積分極限公式都預設弧度；60° 要寫成 π/3，不是 60。',
            'Substituting degrees into ½θ or sinθ/θ. Every calculus limit assumes radians; write 60° as π/3, not 60.',
          ),
          t(
            '把「極限是 1」誤解成「sinθ = θ」。對任何 θ ≠ 0，sinθ 都小於 θ；只有比值在 θ → 0 時趨向 1。',
            'Reading “the limit is 1” as “sinθ = θ”. For every θ ≠ 0, sinθ is strictly less than θ; only the ratio tends to 1.',
          ),
          t(
            '忽略不等式的適用範圍 0 < θ < π/2。負角要用偶函數對稱性處理，不能直接把面積比較搬到第三、四象限。',
            'Ignoring the range 0 < θ < π/2. For negative angles use the even symmetry; the area comparison does not transfer directly to other quadrants.',
          ),
        ]}
      />
    </div>
  );
}
