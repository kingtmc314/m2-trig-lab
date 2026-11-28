import { useState } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { Tex } from '../../components/ui/Math.jsx';
import { Panel, Readout, Segmented, Stat } from '../../components/ui/Panel.jsx';
import { NumberField, Slider } from '../../components/ui/Slider.jsx';
import { TransformCanvas } from './TransformCanvas.jsx';
import { asymptoteLatex, asymptoteValue, formulaLatex, periodLatex, periodValue } from './math.js';
import { fmt, numberLatex } from '../../lib/format.js';
import { piLatex, piText } from '../../lib/exact.js';

const BASE_OPTIONS = [
  { value: 'sin', label: 'sin x', color: '#2563EB' },
  { value: 'cos', label: 'cos x', color: '#E4572E' },
  { value: 'tan', label: 'tan x', color: '#6D4AFF' },
];

const PRESETS = [
  { id: 'std', zh: '標準', en: 'Standard', A: 1, B: 1, C: 0, D: 0 },
  { id: 'amp', zh: '振幅 2 · 週期 π', en: 'Amp 2 · period π', A: 2, B: 2, C: 0, D: 0 },
  { id: 'shift', zh: '右移 π/4', en: 'Shift π/4', A: 1, B: 1, C: Math.PI / 4, D: 0 },
  { id: 'full', zh: '完整變換', en: 'Full transform', A: 2, B: 2, C: Math.PI / 4, D: 1 },
];

export function TransformationsModule() {
  const { t, lang } = useLang();
  const [base, setBase] = useState('sin');
  const [A, setA] = useState(2);
  const [B, setB] = useState(1);
  const [C, setC] = useState(0);
  const [D, setD] = useState(0);

  const accent = base === 'cos' ? '#E4572E' : base === 'tan' ? '#6D4AFF' : '#2563EB';
  const absA = Math.abs(A);
  const T = periodValue(B, base);
  const asymList = base === 'tan'
    ? [-1, 0, 1, 2].map((k) => ({ k, x: asymptoteValue(k, C, B) })).filter((a) => a.x > -2 * Math.PI && a.x < 2 * Math.PI)
    : [];

  const applyPreset = (p) => {
    setA(p.A);
    setB(p.B);
    setC(p.C);
    setD(p.D);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_368px] xl:gap-5">
      <div className="min-w-0 space-y-4">
        <Panel
          eyebrow={t('視覺化', 'Visualisation')}
          title={t('原函數與變換後的圖像', 'Original and transformed graphs')}
          subtitle={t(
            '灰色虛線是原函數，彩色實線是 y = A f(B(x − C)) + D。注意水平變換的順序：先壓縮／拉伸，再平移。',
            'Grey dashed is the parent function; the coloured curve is y = A f(B(x − C)) + D. Order matters: scale first, then shift.',
          )}
          right={
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] text-graphite">
                <span className="h-0.5 w-4 border-t border-dashed border-[#AEBABC]" />
                {t('原函數', 'parent')}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-graphite">
                <span className="h-[3px] w-4 rounded-full" style={{ background: accent }} />
                {t('變換後', 'transformed')}
              </span>
            </div>
          }
          bodyClassName="p-2.5 sm:p-3"
        >
          <TransformCanvas base={base} A={A} B={B} C={C} D={D} lang={lang} />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rule-soft bg-paper/60 px-3 py-2">
            <div className="text-[12px] text-ink">
              <Tex tex={formulaLatex(base, A, B, C, D)} />
            </div>
            <span className="num text-[10px] text-graphite">
              {t('週期', 'period')} = {fmt(T, 3)} ≈ <Tex tex={periodLatex(B, base)} />
            </span>
          </div>
        </Panel>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="panel px-3 py-2.5">
            <Stat
              label={t('振幅 Amplitude', 'Amplitude')}
              value={base === 'tan' ? '—' : numberLatex(absA) ? <Tex tex={numberLatex(absA)} /> : '0'}
              sub={base === 'tan' ? t('tan 無振幅', 'not defined for tan') : `|A|, A = ${fmt(A, 1)}`}
              color={accent}
            />
          </div>
          <div className="panel px-3 py-2.5">
            <Stat
              label={t('週期 Period', 'Period')}
              value={<Tex tex={periodLatex(B, base)} />}
              sub={`${base === 'tan' ? 'π' : '2π'}/|B|, B = ${fmt(B, 2)}`}
              color={accent}
            />
          </div>
          <div className="panel px-3 py-2.5">
            <Stat
              label={t('最大值 / 最小值', 'Maximum / minimum')}
              value={
                base === 'tan' ? (
                  '±∞'
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Tex tex={numberLatex(D + absA)} />
                    <span className="text-mute">/</span>
                    <Tex tex={numberLatex(D - absA)} />
                  </span>
                )
              }
              sub={base === 'tan' ? t('無極值', 'no extrema') : `D ± |A|, D = ${fmt(D, 2)}`}
              color={accent}
            />
          </div>
          <div className="panel px-3 py-2.5">
            <Stat
              label={t('水平平移 Phase shift', 'Phase shift')}
              value={Math.abs(C) < 1e-9 ? '0' : <Tex tex={piLatex(C, 24)} />}
              sub={`C, ${t('向右為正', 'positive = right')}`}
              color="#B45309"
            />
          </div>
        </div>

        {base === 'tan' ? (
          <Panel eyebrow={t('漸近線', 'Asymptotes')} title={t('tan 的垂直漸近線', 'Vertical asymptotes of tan')} bodyClassName="p-3">
            <p className="mb-2 text-[11px] leading-relaxed text-graphite">
              {t(
                '當 cos(B(x − C)) = 0，即 B(x − C) = π/2 + kπ 時，函數未定義。解出 x 即得漸近線。',
                'The function is undefined when cos(B(x − C)) = 0, i.e. B(x − C) = π/2 + kπ. Solving for x gives each asymptote.',
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              {asymList.map((a) => (
                <span key={a.k} className="rounded-md border border-violet/25 bg-violet/5 px-2 py-1 text-[11.5px] text-violet">
                  <Tex tex={`x = ${asymptoteLatex(a.k, C, B)}`} />
                  <span className="num ml-1.5 text-[9.5px] text-graphite">≈ {fmt(a.x, 2)}</span>
                </span>
              ))}
            </div>
          </Panel>
        ) : null}
      </div>

      <div className="min-w-0 space-y-4">
        <Panel eyebrow={t('參數控制', 'Parameters')} title={t('四個變換參數', 'Four transformation parameters')} bodyClassName="p-3.5">
          <div className="mb-3">
            <div className="eyebrow mb-1.5 text-[9px]">{t('基礎函數', 'Parent function')}</div>
            <Segmented options={BASE_OPTIONS} value={base} onChange={setBase} />
          </div>

          <div className="rounded-lg border border-rule-soft bg-paper/50 px-3 py-2 text-center text-[13px] text-ink">
            <Tex tex={formulaLatex(base, A, B, C, D)} />
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <Slider
                label="A"
                hint={t('振幅倍數 · 負值反射', 'amplitude · negative reflects')}
                value={A}
                min={-3}
                max={3}
                step={0.1}
                onChange={setA}
                display={fmt(A, 1)}
                accent="#2563EB"
              />
              <div className="mt-1">
                <NumberField label="A =" value={A} onChange={setA} min={-5} max={5} step={0.1} accent="#2563EB" />
              </div>
            </div>
            <div>
              <Slider
                label="B"
                hint={t('週期縮放 · 2π/B', 'period scale · 2π/B')}
                value={B}
                min={0.25}
                max={4}
                step={0.05}
                onChange={setB}
                display={fmt(B, 2)}
                accent="#0E7C7B"
              />
              <div className="mt-1">
                <NumberField label="B =" value={B} onChange={setB} min={0.1} max={12} step={0.05} accent="#0E7C7B" />
              </div>
            </div>
            <div>
              <Slider
                label="C"
                hint={t('水平平移 · 以 π 為單位', 'phase shift · in π')}
                value={C}
                min={-2 * Math.PI}
                max={2 * Math.PI}
                step={Math.PI / 12}
                onChange={(v) => setC(Math.round(v / (Math.PI / 12)) * (Math.PI / 12))}
                display={piText(C)}
                marks={['−2π', '−π', '0', 'π', '2π']}
                accent="#B45309"
              />
              <div className="mt-1 flex items-center justify-end gap-2">
                <NumberField
                  label="C ="
                  value={Number((C / Math.PI).toFixed(4))}
                  onChange={(v) => setC(v * Math.PI)}
                  min={-2}
                  max={2}
                  step={0.0833}
                  suffix="π"
                  accent="#B45309"
                />
              </div>
            </div>
            <div>
              <Slider
                label="D"
                hint={t('垂直平移', 'vertical shift')}
                value={D}
                min={-3}
                max={3}
                step={0.5}
                onChange={setD}
                display={fmt(D, 1)}
                accent="#6D4AFF"
              />
              <div className="mt-1">
                <NumberField label="D =" value={D} onChange={setD} min={-10} max={10} step={0.5} accent="#6D4AFF" />
              </div>
            </div>
          </div>

          <div className="mt-3 border-t border-rule-soft pt-2.5">
            <div className="eyebrow mb-1.5 text-[9px]">{t('快速示範', 'Quick presets')}</div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-md border border-rule bg-white px-2 py-1 text-[10.5px] text-graphite transition-colors hover:border-signal/40 hover:text-signal"
                >
                  {t(p.zh, p.en)}
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <Panel eyebrow={t('閱讀圖像', 'Reading the graph')} title={t('四個標註怎樣看', 'Reading the four annotations')} bodyClassName="p-3.5">
          <ul className="space-y-2 text-[11.5px] leading-relaxed text-ink-soft">
            <li className="flex gap-2">
              <span className="num shrink-0 font-semibold text-blue">A</span>
              <span>
                {t(
                  '振幅 = |A|。A < 0 時圖像上下反射；最大值為 D + |A|，最小值為 D − |A|。',
                  'Amplitude = |A|. A < 0 reflects vertically; max = D + |A|, min = D − |A|.',
                )}
              </span>
            </li>
            <li className="flex gap-2">
              <span className="num shrink-0 font-semibold text-signal">B</span>
              <span>
                {t(
                  '週期 = 2π/|B|（tan 為 π/|B|）。B 越大，圖像在水平方向越壓縮。',
                  'Period = 2π/|B| (π/|B| for tan). Larger B compresses the graph horizontally.',
                )}
              </span>
            </li>
            <li className="flex gap-2">
              <span className="num shrink-0 font-semibold text-amber">C</span>
              <span>
                {t(
                  '水平平移 C：整個圖像向右移 C。因為是 B(x − C)，先做 B 的壓縮，再平移。',
                  'Phase shift C moves the graph right by C. Since the form is B(x − C), scale by B first, then shift.',
                )}
              </span>
            </li>
            <li className="flex gap-2">
              <span className="num shrink-0 font-semibold text-violet">D</span>
              <span>
                {t(
                  '垂直平移 D：中線由 y = 0 移到 y = D，最大值與最小值同時加 D。',
                  'Vertical shift D moves the midline from y = 0 to y = D; both extrema increase by D.',
                )}
              </span>
            </li>
          </ul>
          <div className="mt-3 rounded-md bg-amber-50 px-2.5 py-2 text-[10.5px] leading-relaxed text-amber-900" style={{ background: '#FFF9EE' }}>
            {t(
              '常見錯誤：把 A sin(Bx − C) 當成 A sin(B(x − C))。前者的平移量是 C/B，不是 C。',
              'Common slip: reading A sin(Bx − C) as A sin(B(x − C)). The first has shift C/B, not C.',
            )}
          </div>
        </Panel>

        <Readout
          label={t('即時週期', 'Live period')}
          value={<Tex tex={periodLatex(B, base)} />}
          sub={`${t('數值', 'value')} ≈ ${fmt(T, 4)}`}
          accent={accent}
        />
      </div>
    </div>
  );
}
