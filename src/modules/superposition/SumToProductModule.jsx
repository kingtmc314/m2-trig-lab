import { useState } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { Panel, Toggle, Stat, Segmented, PitfallCard } from '../../components/ui/Panel.jsx';
import { Slider } from '../../components/ui/Slider.jsx';
import { Tex } from '../../components/ui/Math.jsx';
import { BeatsCanvas } from './BeatsCanvas.jsx';
import { FormulaLab } from './FormulaLab.jsx';
import { fmt } from '../../lib/format.js';

const TAU = Math.PI * 2;

function LegendItem({ color, dash, label }) {
  return (
    <span className="flex items-center gap-1.5 text-[10px] text-graphite">
      <span
        className="inline-block h-0 w-4 border-t-2"
        style={{ borderColor: color, borderTopStyle: dash ? 'dashed' : 'solid' }}
      />
      {label}
    </span>
  );
}

export function SumToProductModule() {
  const { t, lang } = useLang();
  const [A, setA] = useState(5);
  const [B, setB] = useState(4);
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [showComponents, setShowComponents] = useState(true);
  const [view, setView] = useState('beats');

  const d = Math.abs(A - B);
  const beat = d < 1e-9 ? null : (2 * Math.PI) / d;
  const carrier = (4 * Math.PI) / (A + B);
  const beatsInWindow = d < 1e-9 ? 0 : (2 * d);
  const sameFreq = d < 1e-9;

  const presets = [
    { a: 5, b: 4, zh: '慢拍', en: 'Slow beats' },
    { a: 6, b: 5, zh: '更慢', en: 'Slower' },
    { a: 3, b: 1, zh: '快拍', en: 'Fast beats' },
    { a: 2, b: 2, zh: '同頻', en: 'Same frequency' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'beats', label: t('波形疊加', 'Superposition') },
            { value: 'sum', label: t('和差化積', 'Sum-to-product') },
            { value: 'product', label: t('積化和差', 'Product-to-sum') },
          ]}
        />
        <span className="text-[10.5px] text-mute">
          {t('同一組公式，三種看法', 'One family of formulae, three views')}
        </span>
      </div>

      {view === 'beats' ? (
        <>
      <Panel
        eyebrow={t('波形疊加 · SUPERPOSITION', 'SUPERPOSITION')}
        title={t('兩個波，一個合成波', 'Two waves, one sum')}
        subtitle={t(
          'y₁ = sin(Ax) 與 y₂ = sin(Bx) 相加；紫色虛線是包絡線 ±2cos((A−B)x/2)，它決定合成波何時變強、何時變弱。',
          'Add y₁ = sin(Ax) and y₂ = sin(Bx). The violet dashed curves are the envelope ±2cos((A−B)x/2), which governs when the sum waxes and wanes.',
        )}
        right={
          <div className="flex flex-wrap items-center gap-3">
            <Toggle
              checked={showEnvelope}
              onChange={setShowEnvelope}
              label={t('包絡線', 'Envelope')}
              color="#6D4AFF"
              compact
            />
            <Toggle
              checked={showComponents}
              onChange={setShowComponents}
              label={t('分波', 'Components')}
              color="#2563EB"
              compact
            />
          </div>
        }
        bodyClassName="p-3 sm:p-4"
      >
        <div className="h-[280px] w-full overflow-hidden rounded-xl border border-rule bg-white sm:h-[350px]">
          <BeatsCanvas A={A} B={B} showEnvelope={showEnvelope} showComponents={showComponents} lang={lang} />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <LegendItem color="#0F2027" label={t('合成波 y₁ + y₂', 'Sum y₁ + y₂')} />
          <LegendItem color="#2563EB" dash label="sin(Ax)" />
          <LegendItem color="#E4572E" dash label="sin(Bx)" />
          <LegendItem color="#6D4AFF" dash label={t('包絡線 ±2cos((A−B)x/2)', 'envelope ±2cos((A−B)x/2)')} />
          <span className="num ml-auto text-[9.5px] text-mute">x ∈ [−2π, 2π]</span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label={t('A 與 B', 'A and B')} value={`${fmt(A, 2)} / ${fmt(B, 2)}`} sub={`|A − B| = ${fmt(d, 2)}`} />
          <Stat
            label={t('拍頻週期', 'Beat period')}
            value={sameFreq ? '—' : `${fmt(beat, 3)}`}
            sub={sameFreq ? t('同頻，沒有拍頻', 'same frequency, no beats') : '2π / |A − B|'}
            color="#6D4AFF"
          />
          <Stat
            label={t('載波週期', 'Carrier period')}
            value={`${fmt(carrier, 3)}`}
            sub="4π / (A + B)"
            color="#0E7C7B"
          />
          <Stat
            label={t('視窗內拍數', 'Beats in view')}
            value={sameFreq ? '0' : fmt(beatsInWindow, 2)}
            sub={t('4π ÷ 拍頻週期', '4π ÷ beat period')}
            color="#B45309"
          />
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <Panel eyebrow={t('頻率控制', 'Frequency control')} title={t('調較 A 與 B', 'Tune A and B')} bodyClassName="p-4">
          <div className="space-y-3">
            <Slider
              label={t('角頻率 A', 'Angular frequency A')}
              value={A}
              min={1}
              max={8}
              step={0.25}
              onChange={setA}
              display={fmt(A, 2)}
              accent="#2563EB"
            />
            <Slider
              label={t('角頻率 B', 'Angular frequency B')}
              value={B}
              min={1}
              max={8}
              step={0.25}
              onChange={setB}
              display={fmt(B, 2)}
              accent="#E4572E"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.zh}
                type="button"
                onClick={() => {
                  setA(p.a);
                  setB(p.b);
                }}
                className={`rounded-md border px-2 py-1 text-[10.5px] transition-colors ${
                  A === p.a && B === p.b
                    ? 'border-signal bg-signal text-white'
                    : 'border-rule bg-white text-graphite hover:border-signal/40 hover:text-signal'
                }`}
              >
                {t(p.zh, p.en)} · {p.a}/{p.b}
              </button>
            ))}
          </div>

          <div className="mt-3 rounded-lg border border-rule-soft bg-paper/60 px-3 py-2">
            <div className="eyebrow text-[9px]">{t('即時合成', 'Live sum')}</div>
            <div className="mt-1 overflow-x-auto">
              <Tex
                tex={`y=\\sin(${fmt(A, 2)}x)+\\sin(${fmt(B, 2)}x)`}
                className="text-[12px] text-ink"
              />
            </div>
            <div className="mt-1 overflow-x-auto">
              <Tex
                tex={
                  sameFreq
                    ? `=2\\sin(${fmt(A, 2)}x)`
                    : `=2\\sin\\!\\left(${fmt((A + B) / 2, 2)}x\\right)\\cos\\!\\left(${fmt(Math.abs(A - B) / 2, 2)}x\\right)`
                }
                className="text-[12px] text-signal"
              />
            </div>
          </div>
        </Panel>

        <Panel eyebrow={t('和差化積', 'Sum-to-product')} title={t('拍頻從哪裏來？', 'Where do the beats come from?')} bodyClassName="p-4">
          <div className="rounded-lg border border-signal/20 bg-signal-soft/40 px-3 py-2">
            <Tex
              tex="\sin Ax+\sin Bx=2\sin\!\left(\frac{A+B}{2}x\right)\cos\!\left(\frac{A-B}{2}x\right)"
              className="text-[13px] text-ink"
            />
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-signal/20 bg-white px-3 py-2">
              <div className="eyebrow text-[8.5px] text-signal">{t('載波', 'Carrier')}</div>
              <div className="mt-0.5 overflow-x-auto">
                <Tex tex={`\\sin\\!\\left(${fmt((A + B) / 2, 2)}x\\right)`} className="text-[12px]" />
              </div>
              <p className="mt-0.5 text-[10px] leading-snug text-graphite">
                {t('快速振動，週期 4π/(A+B)。', 'Fast oscillation, period 4π/(A+B).')}
              </p>
            </div>
            <div className="rounded-lg border border-violet/25 bg-white px-3 py-2">
              <div className="eyebrow text-[8.5px] text-violet">{t('包絡', 'Envelope')}</div>
              <div className="mt-0.5 overflow-x-auto">
                <Tex tex={`2\\cos\\!\\left(${fmt(Math.abs(A - B) / 2, 2)}x\\right)`} className="text-[12px]" />
              </div>
              <p className="mt-0.5 text-[10px] leading-snug text-graphite">
                {t('緩慢變化，決定拍頻。', 'Slowly varying; sets the beat.')}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[12px] leading-relaxed text-graphite">
            {t(
              '當 A 與 B 很接近，|A − B| 很小，cos((A−B)x/2) 的週期 4π/|A−B| 變得很長，合成波會在一段時間內同相（振幅接近 2），再逐漸反相（振幅接近 0）。這種「時強時弱」就是拍頻（beats）。',
              'When A and B are close, |A − B| is small and cos((A−B)x/2) varies slowly: the waves stay in phase (amplitude near 2) for a while, then drift out of phase (amplitude near 0). This waxing and waning is the beat phenomenon.',
            )}
          </p>

          <div className="mt-2 rounded-lg border border-rule-soft bg-paper/60 px-3 py-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] text-graphite">{t('兩個同相最大值的距離', 'Distance between successive in-phase maxima')}</span>
              <span className="num text-[12px] font-semibold text-ink">{sameFreq ? '—' : `2π / ${fmt(d, 2)} = ${fmt(beat, 3)}`}</span>
            </div>
            <p className="mt-1 text-[10px] leading-snug text-mute">
              {t(
                '注意：cos 的週期是 4π/|A−B|，但包絡取絕對值後，強弱重複的週期是它的一半，即 2π/|A−B|。',
                'Note: cos has period 4π/|A−B|, but |cos| repeats twice as fast, so the loudness pattern has period 2π/|A−B|.',
              )}
            </p>
          </div>
        </Panel>
      </div>

      <PitfallCard
        title={t('DSE 常犯錯誤', 'Exam pitfalls')}
        items={[
          t(
            '把拍頻週期寫成 4π/|A−B|。cos((A−B)x/2) 的完整週期是 4π/|A−B|，但聽到的「強—弱—強」是絕對值，週期是 2π/|A−B|。',
            'Writing the beat period as 4π/|A−B|. The full period of cos((A−B)x/2) is 4π/|A−B|, but the audible loudness pattern uses |cos| and repeats every 2π/|A−B|.',
          ),
          t(
            '當 A = B 時仍代入 2π/|A−B|。此時分母為 0，合成波其實是 2sin(Ax)，根本沒有拍頻。',
            'Substituting into 2π/|A−B| when A = B. The denominator is zero; the sum is simply 2sin(Ax) and there are no beats.',
          ),
          t(
            '把包絡線當成合成波在每一點的振幅。包絡只是上界，合成波只在載波等於 ±1 時才觸及它。',
            'Treating the envelope as the amplitude at every point. It is only an upper bound; the sum touches it only when the carrier equals ±1.',
          ),
        ]}
      />
        </>
      ) : (
        <FormulaLab mode={view} />
      )}
    </div>
  );
}
