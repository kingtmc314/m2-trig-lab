import { useState } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { Panel, StepNav, Segmented, PitfallCard } from '../../components/ui/Panel.jsx';
import { Slider } from '../../components/ui/Slider.jsx';
import { Tex } from '../../components/ui/Math.jsx';
import { CompoundCanvas } from './CompoundCanvas.jsx';
import { MultipleAngleLab } from './MultipleAngleLab.jsx';
import { fmt } from '../../lib/format.js';

const MAX_SUM = 78;

export function CompoundAngleModule() {
  const { t, lang } = useLang();
  const [A, setA] = useState(34);
  const [B, setB] = useState(22);
  const [step, setStep] = useState(0);
  const [view, setView] = useState('compound');

  const changeA = (v) => {
    const a = Math.min(v, MAX_SUM - 5);
    setA(a);
    if (a + B > MAX_SUM) setB(Math.max(5, MAX_SUM - a));
  };
  const changeB = (v) => {
    const b = Math.min(v, MAX_SUM - A);
    setB(Math.max(5, b));
  };

  const rad = (d) => (d * Math.PI) / 180;
  const lhsSin = Math.sin(rad(A + B));
  const rhsSin = Math.sin(rad(A)) * Math.cos(rad(B)) + Math.cos(rad(A)) * Math.sin(rad(B));
  const lhsCos = Math.cos(rad(A + B));
  const rhsCos = Math.cos(rad(A)) * Math.cos(rad(B)) - Math.sin(rad(A)) * Math.sin(rad(B));

  const steps = [
    {
      zh: '① 建立直角三角形 OAP',
      en: '① Build the right triangle OAP',
      tex: 'OP=1,\\quad \\angle AOP=B',
      lines: [
        ['OA=\\cos B', 'OA 是鄰邊，cos B = OA / OP。', 'OA is the adjacent leg: cos B = OA / OP.'],
        ['AP=\\sin B', 'AP 是對邊，sin B = AP / OP。', 'AP is the opposite leg: sin B = AP / OP.'],
      ],
      noteZh: 'AP ⟂ OA，所以 △OAP 在 A 點是直角；斜邊 OP 取 1，是整個證明的縮放基準。',
      noteEn: 'AP ⟂ OA, so △OAP is right-angled at A. Taking OP = 1 sets the scale for the whole proof.',
    },
    {
      zh: '② 把 OA 投影到兩軸',
      en: '② Project OA onto the axes',
      tex: 'OS=OA\\cos A,\\qquad AS=OA\\sin A',
      lines: [
        ['OS=\\cos A\\cos B', '水平投影：藍色線段。', 'Horizontal projection: the blue segment.'],
        ['AS=\\sin A\\cos B', '垂直投影：琥珀色線段。', 'Vertical projection: the amber segment.'],
      ],
      noteZh: '在直角三角形 OAS 中，∠AOS = A，斜邊 OA = cos B，所以兩條直角邊就是 cos A cos B 與 sin A cos B。',
      noteEn: 'In right triangle OAS, ∠AOS = A and the hypotenuse OA = cos B, so the legs are cos A cos B and sin A cos B.',
    },
    {
      zh: '③ 把 AP 投影到兩軸',
      en: '③ Project AP onto the axes',
      tex: '\\angle PAR=90^\\circ-A',
      lines: [
        ['AR=AP\\sin A=\\sin A\\sin B', '水平投影：紫色線段。', 'Horizontal projection: the violet segment.'],
        ['PR=AP\\cos A=\\cos A\\sin B', '垂直投影：深綠色線段。', 'Vertical projection: the teal segment.'],
      ],
      noteZh: 'AP 與水平線的夾角是 90° + A，所以 △APR 在 A 點的內角是 90° − A；對邊 AR = AP sin A，鄰邊 PR = AP cos A。',
      noteEn: 'AP makes an angle 90° + A with the horizontal, so the interior angle at A in △APR is 90° − A. Hence AR = AP sin A and PR = AP cos A.',
    },
    {
      zh: '④ 拼合兩個投影',
      en: '④ Assemble the two projections',
      tex: 'OQ=OS-AR,\\qquad PQ=AS+PR',
      lines: [
        ['\\cos(A+B)=\\cos A\\cos B-\\sin A\\sin B', '水平方向：OS 減去 AR。', 'Horizontal: OS minus AR.'],
        ['\\sin(A+B)=\\sin A\\cos B+\\cos A\\sin B', '垂直方向：AS 加上 PR。', 'Vertical: AS plus PR.'],
      ],
      noteZh: 'S Q R A 是矩形，所以 SQ = AR、RQ = AS。這就是「減」與「加」的幾何來源：cos 是兩段相減，sin 是兩段相加。',
      noteEn: 'SQRA is a rectangle, so SQ = AR and RQ = AS. That is where the minus and plus come from: cos is a difference of two horizontal pieces, sin is a sum of two vertical pieces.',
    },
  ];

  const captions = [
    t(
      '① 在 △OAP 中：OP = 1，OA = cos B，AP = sin B。',
      '① In △OAP: OP = 1, OA = cos B, AP = sin B.',
    ),
    t(
      '② 把 OA 投影：OS = cos A cos B（藍），AS = sin A cos B（琥珀）。',
      '② Project OA: OS = cos A cos B (blue), AS = sin A cos B (amber).',
    ),
    t(
      '③ 把 AP 投影：AR = sin A sin B（紫），PR = cos A sin B（綠）。',
      '③ Project AP: AR = sin A sin B (violet), PR = cos A sin B (teal).',
    ),
    t(
      '④ 拼合：OQ = OS − AR，PQ = AS + PR，得到兩條複角公式。',
      '④ Assemble: OQ = OS − AR and PQ = AS + PR, giving both compound-angle formulae.',
    ),
  ];

  const presets = [
    [30, 20],
    [45, 30],
    [20, 40],
    [55, 15],
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'compound', label: t('複角公式', 'Compound') },
            { value: 'double', label: t('二倍角', 'Double angle') },
            { value: 'triple', label: t('三倍角', 'Triple angle') },
          ]}
        />
        <span className="text-[10.5px] text-mute">
          {t('同一個複角公式，推出三組結果', 'One compound formula, three families of results')}
        </span>
      </div>

      {view === 'compound' ? (
        <>
      <Panel
        eyebrow={t('幾何證明 · GEOMETRIC PROOF', 'GEOMETRIC PROOF')}
        title={t('矩形內的兩個投影', 'Two projections inside one rectangle')}
        subtitle={t(
          '拖動 A、B，再按「下一步」：每一條邊都會亮起，右邊同步出現對應的代數式。',
          'Drag A and B, then press Next: each side lights up while the matching algebra appears on the right.',
        )}
        right={
          <StepNav
            step={step}
            total={4}
            onPrev={() => setStep((s) => Math.max(0, s - 1))}
            onNext={() => setStep((s) => Math.min(3, s + 1))}
            onReset={() => setStep(0)}
            resetLabel={t('重設', 'Reset')}
            prevLabel={t('上一步', 'Back')}
            nextLabel={t('下一步', 'Next')}
            doneLabel={t('完成', 'Done')}
          />
        }
        bodyClassName="p-3 sm:p-4"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]">
          <div className="min-w-0">
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-rule bg-white">
              <CompoundCanvas A={rad(A)} B={rad(B)} step={step} lang={lang} />
            </div>
            <p className="mt-1.5 text-[10.5px] leading-snug text-graphite">{captions[step]}</p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Slider
                label={t('角度 A', 'Angle A')}
                value={A}
                min={10}
                max={65}
                step={1}
                onChange={changeA}
                display={`${A}°`}
                accent="#B45309"
              />
              <Slider
                label={t('角度 B', 'Angle B')}
                value={B}
                min={5}
                max={65}
                step={1}
                onChange={changeB}
                display={`${B}°`}
                accent="#0E7C7B"
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="eyebrow mr-1 text-[9px]">{t('示範', 'Presets')}</span>
              {presets.map(([a, b]) => (
                <button
                  key={`${a}-${b}`}
                  type="button"
                  onClick={() => {
                    setA(a);
                    setB(b);
                  }}
                  className={`num rounded-md border px-2 py-1 text-[10px] transition-colors ${
                    A === a && B === b
                      ? 'border-signal bg-signal text-white'
                      : 'border-rule bg-white text-graphite hover:border-signal/40 hover:text-signal'
                  }`}
                >
                  A={a}° B={b}°
                </button>
              ))}
              <span className="num w-full text-right text-[9.5px] text-mute">A + B = {A + B}° &lt; 90°</span>
            </div>

            <div className="mt-3 rounded-lg border border-rule-soft bg-paper/60 px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-[9px]">{t('數值核對', 'Numerical check')}</span>
                <span className="num text-[9px] text-signal">✓ {t('恆等式成立', 'identity holds')}</span>
              </div>
              <div className="mt-1 grid gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] text-graphite">
                    <Tex tex="\sin(A+B)" />
                  </span>
                  <span className="num text-[11px] font-semibold text-ink">
                    {fmt(lhsSin, 5)} = {fmt(rhsSin, 5)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10.5px] text-graphite">
                    <Tex tex="\cos(A+B)" />
                  </span>
                  <span className="num text-[11px] font-semibold text-ink">
                    {fmt(lhsCos, 5)} = {fmt(rhsCos, 5)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-2">
            {steps.map((s, i) => {
              const current = i === step;
              const done = i < step;
              return (
                <div
                  key={i}
                  className={`rounded-lg border p-2.5 transition-all duration-300 ${
                    current
                      ? 'border-signal/50 bg-signal-soft/40 shadow-[0_1px_0_rgba(14,124,123,0.08)]'
                      : done
                        ? 'border-rule bg-white'
                        : 'border-dashed border-rule bg-paper/40'
                  }`}
                  style={{ opacity: current ? 1 : done ? 0.82 : 0.5 }}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-[12px] font-semibold text-ink">{t(s.zh, s.en)}</h4>
                    <span className="num shrink-0 text-[8.5px] uppercase tracking-[0.14em] text-mute">
                      {t('第', 'Step')} {i + 1}
                    </span>
                  </div>

                  {i <= step ? (
                    <div className="mt-1.5 space-y-1">
                      <div className="overflow-x-auto rounded-md bg-white/70 px-2 py-1">
                        <Tex tex={s.tex} className="text-[12px]" />
                      </div>
                      {s.lines.map(([tex, noteZh, noteEn], j) => (
                        <div key={j} className="flex items-start gap-2">
                          <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-signal/60" />
                          <div className="min-w-0">
                            <Tex tex={tex} className="text-[11.5px] text-ink" />
                            <p className="text-[10px] leading-snug text-graphite">{t(noteZh, noteEn)}</p>
                          </div>
                        </div>
                      ))}
                      <p className="pt-0.5 text-[10.5px] leading-relaxed text-graphite">
                        {t(s.noteZh, s.noteEn)}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1 min-h-[68px] text-[10.5px] leading-relaxed text-mute">
                      {t('按「下一步」揭曉這一步的邊長與推導。', 'Press Next to reveal the sides and the algebra for this step.')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Panel
          eyebrow={t('為何成立', 'Why it works')}
          title={t('一條對角線，兩個矩形', 'One diagonal, two rectangles')}
          bodyClassName="p-4"
        >
          <p className="text-[12.5px] leading-relaxed text-graphite">
            {t(
              '整幅圖的關鍵不是三角函數，而是「矩形對邊相等」。P 的坐標是 (cos(A+B), sin(A+B))：水平坐標 OQ 被 S 分成 OS 與 SQ，而 SQ 與 AR 是內層矩形的對邊，所以 OQ = OS − AR。垂直坐標 PQ 被 R 分成 PR 與 RQ，而 RQ 與 AS 是對邊，所以 PQ = AS + PR。',
              'The key is not trigonometry but a rectangle’s opposite sides being equal. P has coordinates (cos(A+B), sin(A+B)). Its horizontal coordinate OQ is split by S into OS and SQ, and SQ equals AR (opposite sides of the inner rectangle), so OQ = OS − AR. Its vertical coordinate PQ splits into PR and RQ, with RQ = AS, so PQ = AS + PR.',
            )}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-coral/25 bg-coral/5 px-3 py-2">
              <div className="eyebrow text-[8.5px] text-coral">{t('水平方向', 'Horizontal')}</div>
              <div className="overflow-x-auto">
                <Tex
                  tex="\cos(A+B)=\underbrace{\cos A\cos B}_{OS}-\underbrace{\sin A\sin B}_{AR}"
                  className="text-[12px]"
                />
              </div>
            </div>
            <div className="rounded-lg border border-signal/25 bg-signal-soft/40 px-3 py-2">
              <div className="eyebrow text-[8.5px] text-signal">{t('垂直方向', 'Vertical')}</div>
              <div className="overflow-x-auto">
                <Tex
                  tex="\sin(A+B)=\underbrace{\sin A\cos B}_{AS}+\underbrace{\cos A\sin B}_{PR}"
                  className="text-[12px]"
                />
              </div>
            </div>
          </div>
        </Panel>

        <Panel
          eyebrow={t('適用範圍', 'Scope')}
          title={t('為甚麼只畫銳角？', 'Why only acute angles?')}
          bodyClassName="p-4"
        >
          <p className="text-[12.5px] leading-relaxed text-graphite">
            {t(
              '這個「邊長相加」的圖形證明要求 0° < A + B < 90°，因為只有這樣 P 才留在第一象限，OQ 與 PQ 才是正的長度。一旦 A + B 超過 90°，投影會變號，圖形上的「相加」便要改成「相減」。',
              'This “adding lengths” picture needs 0° < A + B < 90° so that P stays in the first quadrant and OQ, PQ remain positive lengths. Once A + B passes 90°, projections change sign and the additions become subtractions.',
            )}
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-graphite">
            {t(
              '一般角的情況，可以用旋轉矩陣或單位圓上的坐標證明，結果與這個銳角版本完全相同；考試答題時，寫「由銳角情況及誘導公式推廣至任意角」即可。',
              'For general angles, use a rotation matrix or coordinates on the unit circle; the result is identical. In an exam, “extend from the acute case by the reduction formulae” is enough.',
            )}
          </p>
          <div className="mt-2 rounded-md bg-paper/70 px-2.5 py-1.5">
            <div className="overflow-x-auto">
              <Tex
                tex="\begin{pmatrix}\cos(A+B)\\ \sin(A+B)\end{pmatrix}=\begin{pmatrix}\cos A & -\sin A\\ \sin A & \cos A\end{pmatrix}\begin{pmatrix}\cos B\\ \sin B\end{pmatrix}"
                className="text-[11px]"
              />
            </div>
          </div>
        </Panel>
      </div>

      <PitfallCard
        title={t('DSE 常犯錯誤', 'Exam pitfalls')}
        items={[
          t(
            '把 AP 與水平線的夾角當成 B。實際上 AP ⟂ OA，而 OA 與水平線成 A，所以 AP 與水平線成 90° + A，三角形內角是 90° − A。',
            'Taking the angle between AP and the horizontal as B. Since AP ⟂ OA and OA makes angle A with the horizontal, AP makes 90° + A, so the interior angle is 90° − A.',
          ),
          t(
            '忘記 OA = cos B 而不是 cos A。OA 是 △OAP 中緊貼角 B 的鄰邊，斜邊 OP = 1。',
            'Forgetting OA = cos B, not cos A: OA is the leg adjacent to angle B in △OAP, whose hypotenuse OP = 1.',
          ),
          t(
            '只背公式，說不出「減」從何而來。cos(A+B) 是 OQ = OS − SQ，減的是內層矩形的寬度 sin A sin B。',
            'Memorising the formula without knowing where the minus comes from: cos(A+B) = OQ = OS − SQ, subtracting the inner rectangle’s width sin A sin B.',
          ),
        ]}
      />
        </>
      ) : (
        <MultipleAngleLab mode={view} />
      )}
    </div>
  );
}
