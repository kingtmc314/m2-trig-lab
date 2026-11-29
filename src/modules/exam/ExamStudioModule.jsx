import { useState } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { Panel, Segmented, StepNav, PitfallCard } from '../../components/ui/Panel.jsx';
import { Slider } from '../../components/ui/Slider.jsx';
import { Tex } from '../../components/ui/Math.jsx';
import { ExamCanvas } from './ExamCanvas.jsx';
import { IdentitySimulator } from './IdentitySimulator.jsx';
import { IDENTITY_PITFALLS } from './identityProblems.js';
import { fmt } from '../../lib/format.js';
import { piText } from '../../lib/exact.js';

const P = Math.PI;
const TAU = P * 2;

function Steps({ steps, step, setStep, t }) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="eyebrow text-[9px]">{t('解題步驟', 'Solution steps')}</span>
        <StepNav
          step={step}
          total={steps.length}
          onPrev={() => setStep((s) => Math.max(0, s - 1))}
          onNext={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          onReset={() => setStep(0)}
          resetLabel={t('重設', 'Reset')}
          prevLabel={t('上一步', 'Back')}
          nextLabel={t('下一步', 'Next')}
          doneLabel={t('完成', 'Done')}
        />
      </div>
      <div className="mt-2 space-y-1.5">
        {steps.map((s, i) => {
          const current = i === step;
          const done = i < step;
          return (
            <div
              key={i}
              className={`rounded-lg border p-2.5 transition-all ${
                current
                  ? 'border-signal/50 bg-signal-soft/40'
                  : done
                    ? 'border-rule bg-white'
                    : 'border-dashed border-rule bg-paper/40'
              }`}
              style={{ opacity: current ? 1 : done ? 0.8 : 0.45 }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-[11.5px] font-semibold leading-snug text-ink">{t(s.zh, s.en)}</h4>
                <span className="num shrink-0 text-[8px] uppercase tracking-[0.14em] text-mute">
                  {i + 1}
                </span>
              </div>
              {i <= step ? (
                <>
                  <div className="mt-1 overflow-x-auto rounded-md bg-white/70 px-2 py-1">
                    <Tex tex={s.tex} className="text-[11.5px] text-ink" />
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-graphite">{t(s.noteZh, s.noteEn)}</p>
                </>
              ) : (
                <p className="mt-1 text-[10px] text-mute">{t('按「下一步」揭曉。', 'Press Next to reveal.')}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Readout({ label, value, sub, color = '#0E7C7B' }) {
  return (
    <div className="rounded-lg border border-rule bg-white px-3 py-2">
      <div className="eyebrow text-[8.5px]" style={{ color }}>
        {label}
      </div>
      <div className="num mt-0.5 text-[14px] font-semibold text-ink">{value}</div>
      {sub ? <div className="mt-0.5 text-[9.5px] leading-snug text-graphite">{sub}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1. General solution                                                */
/* ------------------------------------------------------------------ */
function GeneralProblem() {
  const { t } = useLang();
  const [step, setStep] = useState(0);
  const [focus, setFocus] = useState('π/2');

  const roots = {
    'π/6': { branch: t('sin x = ½', 'sin x = ½'), color: '#0E7C7B' },
    '5π/6': { branch: t('sin x = ½', 'sin x = ½'), color: '#0E7C7B' },
    'π/2': { branch: t('sin x = 1', 'sin x = 1'), color: '#E4572E' },
  };

  const steps = [
    {
      zh: '① 統一成 sin x',
      en: '① Reduce to sin x',
      tex: '\\cos^2x=1-\\sin^2x',
      noteZh: '方程同時有 cos²x 與 sinx，先用平方恆等式把 cos²x 換走，留下一個未知數。',
      noteEn: 'The equation mixes cos²x and sinx. Use the Pythagorean identity to eliminate cos²x, leaving one unknown.',
    },
    {
      zh: '② 整理成二次方程',
      en: '② Form a quadratic',
      tex: '2(1-\\sin^2x)+3\\sin x-3=0\\;\\Rightarrow\\;2\\sin^2x-3\\sin x+1=0',
      noteZh: '展開後把所有項移到同一邊，得到以 sinx 為未知數的二次方程。',
      noteEn: 'Expand and collect on one side to get a quadratic in sin x.',
    },
    {
      zh: '③ 因式分解',
      en: '③ Factorise',
      tex: '(2\\sin x-1)(\\sin x-1)=0',
      noteZh: '兩個因式分別給出 sinx = ½ 或 sinx = 1；不要只解其中一個。',
      noteEn: 'The two factors give sin x = ½ or sin x = 1. Do not stop after the first branch.',
    },
    {
      zh: '④ 在 0 ≤ x < 2π 解兩個分支',
      en: '④ Solve both branches on 0 ≤ x < 2π',
      tex: '\\sin x=\\tfrac12\\Rightarrow x=\\tfrac{\\pi}{6},\\tfrac{5\\pi}{6};\\quad \\sin x=1\\Rightarrow x=\\tfrac{\\pi}{2}',
      noteZh: 'sinx = ½ 在 I、II 象限各有一解；sinx = 1 只有 x = π/2 一解（在區間內）。',
      noteEn: 'sin x = ½ has one solution in quadrants I and II; sin x = 1 gives only x = π/2 inside the interval.',
    },
    {
      zh: '⑤ 寫出通解並檢查端點',
      en: '⑤ General solution and endpoints',
      tex: 'x=\\tfrac{\\pi}{6}+2k\\pi,\\;\\tfrac{5\\pi}{6}+2k\\pi,\\;\\tfrac{\\pi}{2}+2k\\pi',
      noteZh: '在 0 ≤ x < 2π 內共有三個根：π/6、π/2、5π/6。2π 不在區間內，所以不是根。',
      noteEn: 'There are exactly three roots in 0 ≤ x < 2π: π/6, π/2, 5π/6. Since 2π is excluded, it is not a root.',
    },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="min-w-0">
        <div className="rounded-lg border border-rule bg-white px-3 py-2">
          <div className="eyebrow text-[8.5px]">{t('題目', 'Question')}</div>
          <div className="mt-0.5 overflow-x-auto">
            <Tex tex="2\cos^2x+3\sin x-3=0,\qquad 0\le x<2\pi" className="text-[13px]" />
          </div>
        </div>
        <div className="mt-2 h-[300px] w-full overflow-hidden rounded-xl border border-rule bg-white sm:h-[340px]">
          <ExamCanvas kind="general" focusRoot={focus} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="eyebrow mr-1 text-[9px]">{t('檢查根', 'Check a root')}</span>
          {['π/6', 'π/2', '5π/6'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setFocus(r)}
              className={`num rounded-md border px-2 py-1 text-[10px] transition-colors ${
                focus === r
                  ? 'border-signal bg-signal text-white'
                  : 'border-rule bg-white text-graphite hover:border-signal/40 hover:text-signal'
              }`}
            >
              x = {r}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Readout label={t('選中的根', 'Selected root')} value={`x = ${focus}`} sub={roots[focus].branch} />
          <Readout
            label={t('代入原式', 'Substitute back')}
            value="f(x) = 0"
            sub={t('三個根都滿足原方程，沒有增根。', 'All three roots satisfy the original equation; none is extraneous.')}
            color="#E4572E"
          />
        </div>
      </div>
      <Steps steps={steps} step={step} setStep={setStep} t={t} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Identity proof                                                  */
/* ------------------------------------------------------------------ */
function IdentityProblem() {
  const { t } = useLang();
  const [step, setStep] = useState(0);
  const [theta, setTheta] = useState(P / 4);
  const hole = Math.abs(Math.sin(theta) * Math.cos(theta)) < 1e-9;

  const steps = [
    {
      zh: '① 通分，化成同一個分母',
      en: '① Put over a common denominator',
      tex: '\\frac{\\sin3\\theta\\cos\\theta-\\cos3\\theta\\sin\\theta}{\\sin\\theta\\cos\\theta}',
      noteZh: '兩項分母不同，先通分。分子正好是 sin(A−B) 的展開式。',
      noteEn: 'The denominators differ, so combine the fractions. The numerator matches the expansion of sin(A−B).',
    },
    {
      zh: '② 用複角公式合併分子',
      en: '② Apply the compound-angle formula',
      tex: '\\sin3\\theta\\cos\\theta-\\cos3\\theta\\sin\\theta=\\sin(3\\theta-\\theta)=\\sin2\\theta',
      noteZh: '取 A = 3θ、B = θ，分子化簡為 sin2θ，角度由 3θ 統一到 2θ。',
      noteEn: 'With A = 3θ and B = θ the numerator collapses to sin 2θ, reducing 3θ to a single angle 2θ.',
    },
    {
      zh: '③ 分子用倍角公式',
      en: '③ Expand with the double-angle formula',
      tex: '\\frac{2\\sin\\theta\\cos\\theta}{\\sin\\theta\\cos\\theta}',
      noteZh: 'sin2θ = 2sinθcosθ，此時分子與分母有相同的因式。',
      noteEn: 'Since sin 2θ = 2 sin θ cos θ, numerator and denominator share the same factors.',
    },
    {
      zh: '④ 約分',
      en: '④ Cancel',
      tex: '=2\\qquad(\\sin\\theta\\cos\\theta\\ne0)',
      noteZh: '約分的前提是分母不為零；這一步必須寫出限制條件，否則證明不完整。',
      noteEn: 'Cancelling requires a non-zero denominator; state the restriction or the proof is incomplete.',
    },
    {
      zh: '⑤ 定義域：去掉所有洞',
      en: '⑤ Domain: remove every hole',
      tex: '\\sin\\theta\\cos\\theta\\ne0\\;\\Longleftrightarrow\\;\\theta\\ne\\frac{k\\pi}{2}',
      noteZh: 'θ = kπ/2 時原式 0/0 未定義；在每個開區間內 LHS 恆等於 2。',
      noteEn: 'At θ = kπ/2 the original expression is 0/0 and undefined; on each open interval the LHS is identically 2.',
    },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="min-w-0">
        <div className="rounded-lg border border-rule bg-white px-3 py-2">
          <div className="eyebrow text-[8.5px]">{t('題目', 'Question')}</div>
          <div className="mt-0.5 overflow-x-auto">
            <Tex tex="\frac{\sin3\theta}{\sin\theta}-\frac{\cos3\theta}{\cos\theta}=2" className="text-[13px]" />
          </div>
        </div>
        <div className="mt-2 h-[300px] w-full overflow-hidden rounded-xl border border-rule bg-white sm:h-[340px]">
          <ExamCanvas kind="identity" theta={theta} />
        </div>
        <div className="mt-2">
          <Slider
            label={t('測試 θ', 'Test θ')}
            value={theta}
            min={0}
            max={TAU}
            step={P / 12}
            onChange={setTheta}
            display={piText(theta)}
            accent="#2563EB"
            marks={['0', 'π/2', 'π', '3π/2', '2π']}
          />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Readout
            label={t('左式數值', 'LHS value')}
            value={hole ? t('未定義', 'undefined') : '2.000000'}
            sub={hole ? t('θ = kπ/2，分母為 0。', 'θ = kπ/2, denominator is 0.') : t('與右式相等。', 'Equals the right-hand side.')}
            color={hole ? '#E4572E' : '#0E7C7B'}
          />
          <Readout
            label={t('分母 sinθ cosθ', 'Denominator sinθ cosθ')}
            value={fmt(Math.sin(theta) * Math.cos(theta), 6)}
            sub={t('分母為 0 的位置就是圖上的洞。', 'Zeros of the denominator are the holes in the graph.')}
            color="#6D4AFF"
          />
        </div>
      </div>
      <Steps steps={steps} step={step} setStep={setStep} t={t} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Auxiliary angle                                                 */
/* ------------------------------------------------------------------ */
function AuxiliaryProblem() {
  const { t } = useLang();
  const [step, setStep] = useState(0);
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [focus, setFocus] = useState('max');

  const R = Math.hypot(a, b);
  const alpha = Math.atan2(b, a);
  const alphaDeg = (alpha * 180) / P;
  const xMax = ((P / 2 - alpha) % TAU + TAU) % TAU;
  const xMin = ((3 * P) / 2 - alpha + TAU) % TAU;

  const steps = [
    {
      zh: '① 展開目標式',
      en: '① Expand the target form',
      tex: 'R\\sin(x+\\alpha)=R\\cos\\alpha\\sin x+R\\sin\\alpha\\cos x',
      noteZh: '把 Rsin(x+α) 用複角公式展開，準備與 a sinx + b cosx 逐項比較。',
      noteEn: 'Expand R sin(x+α) so that it can be matched term by term with a sin x + b cos x.',
    },
    {
      zh: '② 對比係數',
      en: '② Match coefficients',
      tex: 'R\\cos\\alpha=a,\\qquad R\\sin\\alpha=b',
      noteZh: 'sinx 的係數是 Rcosα，cosx 的係數是 Rsinα；兩個方程決定 R 與 α。',
      noteEn: 'The sin x coefficient is R cos α and the cos x coefficient is R sin α; these two equations fix R and α.',
    },
    {
      zh: '③ 平方相加求 R',
      en: '③ Square and add to find R',
      tex: 'R^2(\\cos^2\\alpha+\\sin^2\\alpha)=a^2+b^2\\;\\Rightarrow\\;R=\\sqrt{a^2+b^2}',
      noteZh: 'R 取正平方根（振幅必須為正）。本例 R = √(3² + 4²) = 5。',
      noteEn: 'Take the positive root because the amplitude is positive. Here R = √(3² + 4²) = 5.',
    },
    {
      zh: '④ 求相位 α',
      en: '④ Find the phase α',
      tex: '\\tan\\alpha=\\frac{b}{a},\\qquad \\alpha=\\tan^{-1}\\frac{4}{3}\\approx53.13^\\circ',
      noteZh: 'α 的象限要由 (a, b) 的符號決定；本例 a、b 均正，所以 α 在第一象限。',
      noteEn: 'The quadrant of α is fixed by the signs of (a, b). Here both are positive, so α is in quadrant I.',
    },
    {
      zh: '⑤ 讀出極值',
      en: '⑤ Read off the extrema',
      tex: '\\max=R=5\\ \\text{at }x=\\tfrac{\\pi}{2}-\\alpha+2k\\pi;\\quad \\min=-5\\ \\text{at }x=\\tfrac{3\\pi}{2}-\\alpha+2k\\pi',
      noteZh: '合成波是振幅 R 的正弦波；最大值 R、最小值 −R，不會是 a + b。',
      noteEn: 'The sum is a sine wave of amplitude R: maximum R, minimum −R, never a + b.',
    },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="min-w-0">
        <div className="rounded-lg border border-rule bg-white px-3 py-2">
          <div className="eyebrow text-[8.5px]">{t('題目', 'Question')}</div>
          <div className="mt-0.5 overflow-x-auto">
            <Tex tex={`${fmt(a, 2)}\\sin x+${fmt(b, 2)}\\cos x=R\\sin(x+\\alpha)`} className="text-[13px]" />
          </div>
        </div>
        <div className="mt-2 h-[300px] w-full overflow-hidden rounded-xl border border-rule bg-white sm:h-[340px]">
          <ExamCanvas kind="aux" a={a} b={b} focusPoint={focus} />
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <Slider label="a" value={a} min={1} max={12} step={0.5} onChange={setA} display={fmt(a, 1)} accent="#2563EB" />
          <Slider label="b" value={b} min={1} max={12} step={0.5} onChange={setB} display={fmt(b, 1)} accent="#E4572E" />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="eyebrow mr-1 text-[9px]">{t('示範', 'Presets')}</span>
          {[
            [3, 4],
            [1, 1],
            [5, 12],
            [2, 3],
          ].map(([pa, pb]) => (
            <button
              key={`${pa}-${pb}`}
              type="button"
              onClick={() => {
                setA(pa);
                setB(pb);
              }}
              className={`num rounded-md border px-2 py-1 text-[10px] transition-colors ${
                a === pa && b === pb
                  ? 'border-signal bg-signal text-white'
                  : 'border-rule bg-white text-graphite hover:border-signal/40 hover:text-signal'
              }`}
            >
              {pa}, {pb}
            </button>
          ))}
          <span className="ml-auto flex gap-1">
            {['max', 'min'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFocus(k)}
                className={`rounded-md border px-2 py-1 text-[10px] ${
                  focus === k ? 'border-ink bg-ink text-white' : 'border-rule bg-white text-graphite'
                }`}
              >
                {k === 'max' ? t('最大值', 'Max') : t('最小值', 'Min')}
              </button>
            ))}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <Readout label="R" value={fmt(R, 4)} sub={`√(${fmt(a, 1)}² + ${fmt(b, 1)}²)`} />
          <Readout label="α" value={`${fmt(alphaDeg, 2)}°`} sub={t('第一象限', 'Quadrant I')} color="#E4572E" />
          <Readout
            label={t('極值位置', 'Extremum at')}
            value={`x = ${piText(focus === 'max' ? xMax : xMin)}`}
            sub={focus === 'max' ? 'π/2 − α + 2kπ' : '3π/2 − α + 2kπ'}
            color="#6D4AFF"
          />
        </div>
      </div>
      <Steps steps={steps} step={step} setStep={setStep} t={t} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Calculus                                                        */
/* ------------------------------------------------------------------ */
function CalculusProblem() {
  const { t } = useLang();
  const [mode, setMode] = useState('tangent');
  const [step, setStep] = useState(0);
  const [x0, setX0] = useState(P / 4);
  const [h, setH] = useState(0.8);
  const [upper, setUpper] = useState(P / 2);

  const y0 = x0 * Math.sin(x0);
  const m = Math.sin(x0) + x0 * Math.cos(x0);
  const x1 = Math.min(x0 + h, TAU);
  const secant = (x1 * Math.sin(x1) - y0) / (x1 - x0 || 1);
  const area = Math.sin(upper) - upper * Math.cos(upper);

  const tangentSteps = [
    {
      zh: '① 用乘積法則求導',
      en: '① Differentiate with the product rule',
      tex: '\\frac{d}{dx}(x\\sin x)=\\sin x+x\\cos x',
      noteZh: 'x 與 sinx 都是 x 的函數，必須用乘積法則；只寫 cosx 是漏了第一項。',
      noteEn: 'Both x and sin x depend on x, so use the product rule; writing only cos x misses a term.',
    },
    {
      zh: '② 代入切點的 x 坐標',
      en: '② Substitute the point',
      tex: `m=\\sin(${fmt(x0, 3)})+${fmt(x0, 3)}\\cos(${fmt(x0, 3)})=${fmt(m, 4)}`,
      noteZh: '導數在 x = x₀ 的值就是切線斜率；角度以弧度計算。',
      noteEn: 'The derivative at x = x₀ is the tangent slope; the angle is in radians.',
    },
    {
      zh: '③ 寫出切線方程',
      en: '③ Write the tangent',
      tex: `y-${fmt(y0, 4)}=${fmt(m, 4)}(x-${fmt(x0, 3)})`,
      noteZh: '點斜式：用切點 (x₀, y₀) 與斜率 m。',
      noteEn: 'Point–slope form using the point (x₀, y₀) and slope m.',
    },
    {
      zh: '④ 割線的極限就是切線',
      en: '④ The secant limit is the tangent',
      tex: 'm=\\lim_{h\\to0}\\frac{(x_0+h)\\sin(x_0+h)-x_0\\sin x_0}{h}',
      noteZh: '拖動 h：割線斜率會趨近切線斜率。h 越小，兩條線越重合。',
      noteEn: 'Drag h: the secant slope approaches the tangent slope. The smaller h, the closer the lines.',
    },
  ];

  const areaSteps = [
    {
      zh: '① 分部積分',
      en: '① Integrate by parts',
      tex: '\\int x\\sin x\\,dx=-x\\cos x+\\int\\cos x\\,dx',
      noteZh: '取 u = x、dv = sinx dx，則 du = dx、v = −cosx。',
      noteEn: 'Take u = x and dv = sin x dx, so du = dx and v = −cos x.',
    },
    {
      zh: '② 完成原函數',
      en: '② Complete the antiderivative',
      tex: '\\int x\\sin x\\,dx=-x\\cos x+\\sin x+C',
      noteZh: '不定積分要加 C；定積分則會消去。',
      noteEn: 'The indefinite integral needs + C; it cancels in a definite integral.',
    },
    {
      zh: '③ 代入上下限',
      en: '③ Apply the limits',
      tex: '\\int_0^b x\\sin x\\,dx=\\Big[-x\\cos x+\\sin x\\Big]_0^b=\\sin b-b\\cos b',
      noteZh: '下限 x = 0 時，−0·cos0 + sin0 = 0，所以只剩上限。',
      noteEn: 'At x = 0, −0·cos 0 + sin 0 = 0, so only the upper limit survives.',
    },
    {
      zh: '④ 本例數值',
      en: '④ Numerical value',
      tex: `b=${fmt(upper, 4)}\\;\\Rightarrow\\;A=${fmt(area, 6)}`,
      noteZh: '拖動 b，陰影面積與精確值同步更新；b = π/2 時面積恰為 1。',
      noteEn: 'Drag b: the shaded area and exact value update together; at b = π/2 the area is exactly 1.',
    },
  ];

  const steps = mode === 'tangent' ? tangentSteps : areaSteps;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rule bg-white px-3 py-2">
          <div>
            <div className="eyebrow text-[8.5px]">{t('題目', 'Question')}</div>
            <div className="mt-0.5">
              <Tex tex="y=x\sin x" className="text-[13px]" />
            </div>
          </div>
          <Segmented
            options={[
              { value: 'tangent', label: t('切線斜率', 'Tangent slope') },
              { value: 'area', label: t('定積分', 'Definite integral') },
            ]}
            value={mode}
            onChange={(v) => {
              setMode(v);
              setStep(0);
            }}
            size="sm"
          />
        </div>
        <div className="mt-2 h-[300px] w-full overflow-hidden rounded-xl border border-rule bg-white sm:h-[340px]">
          <ExamCanvas kind="calculus" mode={mode} x0={x0} h={h} upper={upper} />
        </div>

        {mode === 'tangent' ? (
          <>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Slider
                label="x₀"
                value={x0}
                min={0.2}
                max={TAU - 1.3}
                step={0.05}
                onChange={setX0}
                display={fmt(x0, 3)}
                accent="#E4572E"
              />
              <Slider
                label="h"
                value={h}
                min={0.02}
                max={1.2}
                step={0.02}
                onChange={setH}
                display={fmt(h, 2)}
                accent="#6D4AFF"
              />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setH(0.02)}
                className="rounded-md border border-violet/30 bg-violet/5 px-2.5 py-1 text-[10.5px] font-medium text-violet hover:bg-violet/10"
              >
                {t('收窄割線 h → 0', 'Shrink secant h → 0')}
              </button>
              <span className="num text-[10px] text-graphite">
                {t('割線斜率', 'secant')} = {fmt(secant, 4)} · {t('切線斜率', 'tangent')} = {fmt(m, 4)}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <Readout label={t('切點', 'Point')} value={`(${fmt(x0, 2)}, ${fmt(y0, 3)})`} />
              <Readout label={t('切線斜率', 'Tangent slope')} value={fmt(m, 4)} sub="sin x₀ + x₀ cos x₀" color="#E4572E" />
              <Readout label={t('割線斜率', 'Secant slope')} value={fmt(secant, 4)} sub={`h = ${fmt(h, 2)}`} color="#6D4AFF" />
            </div>
          </>
        ) : (
          <>
            <div className="mt-2">
              <Slider
                label={t('上限 b', 'Upper limit b')}
                value={upper}
                min={0.1}
                max={P}
                step={0.05}
                onChange={setUpper}
                display={fmt(upper, 3)}
                accent="#0E7C7B"
                marks={['0', 'π/2', 'π']}
              />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Readout
                label={t('精確面積', 'Exact area')}
                value={`sin b − b cos b`}
                sub={`= ${fmt(area, 6)}`}
                color="#0E7C7B"
              />
              <Readout
                label={t('積分式', 'Integral')}
                value={`∫₀^b x sin x dx`}
                sub={upper === P / 2 ? t('b = π/2 時恰為 1', 'exactly 1 at b = π/2') : t('拖動 b 改變區域', 'drag b to change the region')}
                color="#6D4AFF"
              />
            </div>
          </>
        )}
      </div>
      <Steps steps={steps} step={step} setStep={setStep} t={t} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                              */
/* ------------------------------------------------------------------ */
export function ExamStudioModule() {
  const { t } = useLang();
  const [active, setActive] = useState(0);
  const [simulator, setSimulator] = useState(false);

  const problems = [
    {
      zh: t('三角方程與通解', 'Trig equations & general solutions'),
      en: 'GENERAL SOLUTIONS',
      short: t('通解', 'General'),
      Component: GeneralProblem,
      pitfalls: [
        t(
          '只解 sinx = ½，漏掉 sinx = 1 這個分支。因式分解後每個因式都要處理。',
          'Solving only sin x = ½ and missing sin x = 1. Every factor must be handled.',
        ),
        t(
          '忘記檢查區間端點。0 ≤ x < 2π 不包含 2π；即使 2π 是通解的一部分，也不能算進答案。',
          'Forgetting the endpoint. 0 ≤ x < 2π excludes 2π; even if it lies in the general solution, it is not in the answer set.',
        ),
        t(
          '兩邊同除 cosx 或 sinx，直接丟失解。應移項後因式分解，不要隨便約去含未知數的因式。',
          'Dividing both sides by cos x or sin x and losing solutions. Rearrange and factorise instead of cancelling unknown factors.',
        ),
      ],
    },
    {
      zh: t('恆等式證明', 'Identity proof'),
      en: 'IDENTITY PROOF',
      short: t('恆等式', 'Identity'),
      Component: IdentityProblem,
      pitfalls: [
        t(
          '約分後沒有寫 sinθcosθ ≠ 0。恆等式只在定義域內成立，θ = kπ/2 是洞。',
          'Cancelling without stating sin θ cos θ ≠ 0. The identity holds only on its domain; θ = kπ/2 are holes.',
        ),
        t(
          '把恆等式當成方程去「解 θ」。恆等式要證明對定義域內所有 θ 都成立，不是求某幾個 θ。',
          'Treating the identity as an equation to solve for θ. An identity must hold for every θ in the domain.',
        ),
        t(
          '一開始就把 sin3θ 展開成 3sinθ − 4sin³θ，令式子更複雜。先通分、用複角公式合併角度通常更快。',
          'Expanding sin 3θ into 3 sin θ − 4 sin³θ too early. Combining angles after a common denominator is usually faster.',
        ),
      ],
    },
    {
      zh: t('輔角形式與極值', 'Auxiliary angle & extrema'),
      en: 'AUXILIARY ANGLE',
      short: t('輔角', 'Auxiliary'),
      Component: AuxiliaryProblem,
      pitfalls: [
        t(
          '把最大值寫成 a + b。合成波的振幅是 R = √(a² + b²)，不是兩個係數相加。',
          'Writing the maximum as a + b. The amplitude is R = √(a² + b²), not the sum of the coefficients.',
        ),
        t(
          '忽略 α 的象限。tanα = b/a 只給出兩個可能角，要用 (a, b) 的符號選出正確的一個。',
          'Ignoring the quadrant of α. tan α = b/a gives two possible angles; use the signs of (a, b) to choose.',
        ),
        t(
          '在微積分部分把 α 用度數代入。所有導數與積分公式都要求弧度。',
          'Substituting α in degrees in calculus. Every derivative and integral formula requires radians.',
        ),
      ],
    },
    {
      zh: t('三角函數微積分', 'Calculus with trigonometry'),
      en: 'CALCULUS',
      short: t('微積分', 'Calculus'),
      Component: CalculusProblem,
      pitfalls: [
        t(
          '乘積法則漏項：把 (x sinx)′ 寫成 cosx。正確是 sinx + x cosx。',
          'Missing a product-rule term: writing (x sin x)′ as cos x instead of sin x + x cos x.',
        ),
        t(
          '用度數模式計算導數或積分。微積分公式只在弧度制下成立。',
          'Using degree mode in derivatives or integrals. The calculus formulae hold only in radians.',
        ),
        t(
          '定積分忘記代入下限，或把面積當成有向積分。曲線在 x 軸下方時，定積分是負的，但幾何面積取絕對值。',
          'Forgetting the lower limit, or confusing a signed integral with geometric area. Below the x-axis the integral is negative while area is positive.',
        ),
      ],
    },
  ];

  const Current = problems[active].Component;

  return (
    <div className="space-y-4">
      <Panel
        eyebrow={t('實戰工作台 · EXAM STUDIO', 'EXAM STUDIO')}
        title={t('DSE M2 三角題型與證明模擬器', 'DSE M2 question types and proof simulator')}
        subtitle={t(
          '選一類題型，左邊看圖像如何驗證答案，右邊逐步拆解代數；或開啟證明模擬器，自己一步一步證明恆等式。每題都附考評局常見失分位。',
          'Pick a question type to see the graph verify the answer while the algebra unfolds, or open the proof simulator to build an identity proof yourself. Every view includes the usual marking-scheme traps.',
        )}
        bodyClassName="p-3 sm:p-4"
      >
        <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-4">
          {problems.map((p, i) => {
            const on = i === active;
            return (
              <button
                key={p.en}
                type="button"
                onClick={() => {
                  setActive(i);
                  setSimulator(false);
                }}
                className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  on
                    ? 'border-ink bg-ink text-white'
                    : 'border-rule bg-white text-graphite hover:border-ink/30 hover:text-ink'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`num text-[9px] ${on ? 'text-white/60' : 'text-mute'}`}>0{i + 1}</span>
                  <span className={`h-1 w-1 rounded-full ${on ? 'bg-signal-soft' : 'bg-rule'}`} />
                </div>
                <div className="mt-0.5 text-[11.5px] font-semibold leading-snug">{p.zh}</div>
                <div className={`mt-0.5 text-[8px] uppercase tracking-[0.14em] ${on ? 'text-white/50' : 'text-mute'}`}>
                  {p.en}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSimulator((v) => !v)}
          aria-pressed={simulator}
          className={`mt-2 flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
            simulator
              ? 'border-signal bg-signal-soft/40'
              : 'border-signal/40 bg-white hover:bg-signal-soft/20'
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-[13px] font-semibold ${
                simulator ? 'bg-signal text-white' : 'bg-signal-soft text-signal'
              }`}
            >
              Σ
            </span>
            <span className="min-w-0">
              <span className="eyebrow block text-[8px] text-signal">
                {t('互動工具 · INTERACTIVE TOOL', 'INTERACTIVE TOOL')}
              </span>
              <span className="block truncate text-[11.5px] font-semibold text-ink">
                {t('恆等式證明模擬器', 'Identity proof simulator')}
              </span>
            </span>
          </span>
          <span className="shrink-0 text-[10px] font-semibold text-signal">
            {simulator ? t('返回四類題型', 'Back to question types') : t('開啟模擬器 →', 'Open simulator →')}
          </span>
        </button>

        <div className="mt-3 border-t border-rule-soft pt-3">
          {simulator ? <IdentitySimulator /> : <Current />}
        </div>
      </Panel>

      <PitfallCard
        title={t('DSE 考評局常犯錯誤', 'Common exam pitfalls')}
        items={simulator ? IDENTITY_PITFALLS.map((p) => t(p.zh, p.en)) : problems[active].pitfalls}
      />
    </div>
  );
}
