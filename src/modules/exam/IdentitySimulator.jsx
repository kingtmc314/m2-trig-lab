import { useState } from 'react';
import { useLang } from '../../i18n/LanguageContext.jsx';
import { Tex } from '../../components/ui/Math.jsx';
import { Slider } from '../../components/ui/Slider.jsx';
import { fmt } from '../../lib/format.js';
import { piText } from '../../lib/exact.js';
import { IDENTITY_PROBLEMS, IDENTITY_STRATEGIES } from './identityProblems.js';

const P = Math.PI;

function MiniStat({ label, value, accent = '#0E7C7B', wide = false }) {
  return (
    <div className={`rounded-md border border-rule-soft bg-paper/60 px-2 py-1 ${wide ? 'col-span-2' : ''}`}>
      <div className="eyebrow text-[8px]" style={{ color: accent }}>
        {label}
      </div>
      <div className="num mt-0.5 truncate text-[11.5px] font-semibold text-ink">{value}</div>
    </div>
  );
}

export function IdentitySimulator() {
  const { t } = useLang();
  const [problemId, setProblemId] = useState(IDENTITY_PROBLEMS[0].id);
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [hint, setHint] = useState(false);
  const [showProof, setShowProof] = useState(false);
  const [theta, setTheta] = useState(P / 4);

  const numberedProblems = IDENTITY_PROBLEMS.map((p, i) => ({ ...p, number: i + 1 }));
  const coreProblems = numberedProblems.filter((p) => p.level !== 'advanced');
  const advancedProblems = numberedProblems.filter((p) => p.level === 'advanced');
  const problem = IDENTITY_PROBLEMS.find((p) => p.id === problemId) ?? IDENTITY_PROBLEMS[0];
  const done = history.length >= problem.steps.length;
  const step = done ? null : problem.steps[history.length];
  const currentTex = history.length ? history[history.length - 1].resultTex : problem.lhsTex;
  const numeric = problem.numeric(theta);
  const defined = numeric !== null && Number.isFinite(numeric.lhs) && Number.isFinite(numeric.rhs);
  const diff = defined ? Math.abs(numeric.lhs - numeric.rhs) : null;

  const reset = () => {
    setHistory([]);
    setFeedback(null);
    setHint(false);
    setShowProof(false);
    setTheta(P / 4);
  };

  const selectProblem = (id) => {
    setProblemId(id);
    reset();
  };

  const choose = (choice) => {
    if (done) return;
    if (!choice.correct) {
      setFeedback({ type: 'wrong', id: choice.id, zh: choice.whyZh, en: choice.whyEn });
      return;
    }
    setHistory((h) => [
      ...h,
      {
        resultTex: choice.resultTex,
        labelZh: choice.zh,
        labelEn: choice.en,
        whyZh: choice.whyZh,
        whyEn: choice.whyEn,
      },
    ]);
    setFeedback({ type: 'correct', id: choice.id, zh: choice.whyZh, en: choice.whyEn });
    setHint(false);
    if (history.length + 1 >= problem.steps.length) setShowProof(true);
  };

  const presets = [
    ['0', 0],
    ['π/6', P / 6],
    ['π/4', P / 4],
    ['π/3', P / 3],
    ['π/2', P / 2],
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-rule bg-white p-3 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="eyebrow text-signal">{t('互動證明模擬器 · PROOF SIMULATOR', 'PROOF SIMULATOR')}</div>
            <h3 className="mt-1 font-display text-[20px] font-semibold leading-tight text-ink sm:text-[23px]">
              {t('自己一步一步證明 DSE 恆等式', 'Prove a DSE identity step by step')}
            </h3>
            <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-graphite sm:text-[11.5px]">
              {t(
                '12 條 DSE 恆等式（6 基礎 + 6 進階），自己決定下一步。系統會檢查每一步能否把左邊化簡，並解釋背後用了哪條公式；卡住時可以看提示。',
                'Twelve DSE identities (6 core + 6 advanced). Decide each next move; the simulator checks whether it simplifies the left side and explains the formula used. Take a hint if you get stuck.',
              )}
            </p>
            <p className="mt-1 max-w-2xl text-[9.5px] leading-relaxed text-mute">
              {t(
                '模擬器示範一條標準路線；若選了其他等價但較繞路的做法，系統會提示較直接的一步。',
                'The simulator follows one standard route; if you choose another valid but longer route, it will point you to a more direct step.',
              )}
            </p>
          </div>
          <div className="rounded-lg border border-rule bg-paper/60 px-3 py-2 text-right">
            <div className="eyebrow text-[8.5px]">{t('進度', 'Progress')}</div>
            <div className="num mt-0.5 text-[16px] font-semibold text-ink">
              {history.length} <span className="text-[10px] font-normal text-mute">/ {problem.steps.length}</span>
            </div>
            <div className="mt-1 flex justify-end gap-1">
              {problem.steps.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-4 rounded-full ${
                    i < history.length ? 'bg-signal' : i === history.length ? 'bg-signal/35' : 'bg-rule'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-2">
          {[
            { key: 'core', label: t('基礎 · CORE', 'CORE'), items: coreProblems },
            { key: 'advanced', label: t('進階 · ADVANCED', 'ADVANCED'), items: advancedProblems },
          ].map((group) => (
            <div key={group.key}>
              <div className={`eyebrow text-[8px] ${group.key === 'advanced' ? 'text-coral' : 'text-mute'}`}>
                {group.label}
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {group.items.map((p) => {
                  const on = p.id === problem.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-problem-id={p.id}
                      onClick={() => selectProblem(p.id)}
                      aria-pressed={on}
                      className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                        on
                          ? 'border-ink bg-ink text-white'
                          : group.key === 'advanced'
                            ? 'border-coral/25 bg-white text-graphite hover:border-coral/55 hover:text-ink'
                            : 'border-rule bg-white text-graphite hover:border-signal/40 hover:text-ink'
                      }`}
                    >
                      <span className={`num mr-1 text-[8.5px] ${on ? 'text-white/55' : 'text-mute'}`}>
                        {String(p.number).padStart(2, '0')}
                      </span>
                      <span className="text-[10.5px] font-semibold">{t(p.shortZh, p.shortEn)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2 rounded-lg border border-rule bg-paper/60 px-3 py-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="eyebrow text-[8.5px] text-signal">{t('目標恆等式 · TARGET', 'TARGET IDENTITY')}</span>
              {problem.level === 'advanced' ? (
                <span className="rounded bg-coral/10 px-1.5 py-0.5 text-[8px] font-semibold text-coral">
                  {t('進階', 'ADVANCED')}
                </span>
              ) : null}
            </div>
            <span className="text-[9px] text-mute">{t('只變形左邊', 'Transform the left side only')}</span>
          </div>
          <div className="mt-1 overflow-x-auto">
            <Tex tex={`${problem.lhsTex}=${problem.rhsTex}`} className="text-[14px]" />
          </div>
          <div className="mt-1 flex min-w-0 items-baseline gap-1 text-[9px] text-mute">
            <span className="shrink-0">{t('定義域', 'Domain')}:</span>
            <div className="min-w-0 overflow-x-auto">
              <Tex tex={t(problem.domainZh, problem.domainEn)} className="text-[9px]" />
            </div>
          </div>
        </div>

        <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
          <div className="min-w-0">
            <div className="rounded-lg border border-signal/30 bg-signal-soft/20 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow text-[8.5px] text-signal">{t('目前左邊 · CURRENT LHS', 'CURRENT LHS')}</span>
                <span className="num text-[8.5px] text-mute">
                  {done ? t('完成', 'DONE') : `${t('第', 'STEP')} ${history.length + 1} / ${problem.steps.length}`}
                </span>
              </div>
              <div className="mt-1 min-h-[44px] overflow-x-auto">
                <Tex tex={currentTex} className="text-[17px]" />
              </div>
            </div>

            {done ? (
              <div className="mt-2 animate-[fade_320ms_ease-out] rounded-lg border border-signal/45 bg-signal-soft/35 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-signal text-[12px] font-semibold text-white">
                    ✓
                  </span>
                  <span className="text-[12px] font-semibold text-signal">{t('證明完成', 'Proof complete')}</span>
                  <span className="num ml-auto text-[9px] text-mute">
                    {problem.steps.length} {t('步', 'steps')}
                  </span>
                </div>
                <div className="mt-1.5 overflow-x-auto">
                  <Tex tex={problem.finalTex} className="text-[12.5px]" />
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-graphite">{t(problem.finalZh, problem.finalEn)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={reset}
                    className="rounded-md border border-rule bg-white px-2.5 py-1.5 text-[10px] font-medium text-ink transition-colors hover:border-signal/50"
                  >
                    {t('再做一次', 'Try again')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProof((v) => !v)}
                    className="rounded-md border border-rule bg-white px-2.5 py-1.5 text-[10px] font-medium text-graphite transition-colors hover:border-signal/50"
                  >
                    {showProof ? t('收起完整證明', 'Hide full proof') : t('查看完整證明', 'View full proof')}
                  </button>
                </div>
                <p className="mt-1.5 text-[9px] leading-relaxed text-mute">
                  {t(
                    '下面的完整證明就是 DSE 答卷可以照寫的版本；每一步都標明所用公式。',
                    'The full proof below is a model DSE answer; every line names the formula used.',
                  )}
                </p>
              </div>
            ) : (
              <div className="mt-2 rounded-lg border border-rule bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="eyebrow text-[8.5px]">{t('下一步 · NEXT MOVE', 'NEXT MOVE')}</div>
                    <p className="mt-1 text-[12px] font-semibold leading-snug text-ink">{t(step.askZh, step.askEn)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHint((v) => !v)}
                    className={`shrink-0 rounded-md border px-2 py-1 text-[9.5px] font-medium transition-colors ${
                      hint ? 'border-signal bg-signal text-white' : 'border-rule bg-paper/60 text-graphite hover:border-signal/50'
                    }`}
                  >
                    {hint ? t('收起提示', 'Hide hint') : t('提示', 'Hint')}
                  </button>
                </div>

                <div className="mt-2 space-y-1.5">
                  {step.choices.map((c, i) => (
                    <button
                      key={c.id}
                      type="button"
                      data-correct={c.correct ? 'true' : 'false'}
                      onClick={() => choose(c)}
                      className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        feedback?.type === 'wrong' && feedback.id === c.id
                          ? 'border-coral/60 bg-coral/5'
                          : 'border-rule bg-white hover:border-signal/40 hover:bg-signal-soft/20'
                      }`}
                    >
                      <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded border border-rule bg-paper/70 text-[9px] font-semibold text-graphite">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="min-w-0 text-[11px] leading-snug text-ink-soft">{t(c.zh, c.en)}</span>
                    </button>
                  ))}
                </div>

                {hint ? (
                  <p className="mt-2 rounded-md border border-dashed border-signal/40 bg-signal-soft/20 px-2 py-1.5 text-[10px] leading-relaxed text-graphite">
                    {t(step.hintZh, step.hintEn)}
                  </p>
                ) : null}

                {feedback ? (
                  <div
                    className={`mt-2 rounded-md border px-2.5 py-2 ${
                      feedback.type === 'correct'
                        ? 'border-signal/40 bg-signal-soft/30'
                        : 'border-coral/40 bg-coral/5'
                    }`}
                  >
                    <div className={`text-[9.5px] font-semibold ${feedback.type === 'correct' ? 'text-signal' : 'text-coral'}`}>
                      {feedback.type === 'correct' ? t('正確，繼續下一步。', 'Correct. Continue to the next step.') : t('這一步不理想。', 'This move is not the best here.')}
                    </div>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-graphite">{t(feedback.zh, feedback.en)}</p>
                  </div>
                ) : null}
              </div>
            )}

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-rule bg-paper/40 px-3 py-2">
              <div className="min-w-0">
                <div className="eyebrow text-[8px]">{t('最後目標 · TARGET RHS', 'TARGET RHS')}</div>
                <p className="mt-0.5 text-[9px] leading-snug text-mute">
                  {t('把左邊化到與右邊完全一樣，不要改動右邊。', 'Reduce the left side to exactly the right side; do not change the right side.')}
                </p>
              </div>
              <div className="max-w-full overflow-x-auto">
                <Tex tex={problem.rhsTex} className="text-[14px]" />
              </div>
            </div>

            {showProof ? (
              <div className="mt-2 animate-[fade_320ms_ease-out] rounded-lg border border-rule bg-paper/60 p-3">
                <div className="eyebrow text-[8.5px]">{t('完整證明 · FULL PROOF', 'FULL PROOF')}</div>
                <div className="mt-1.5 space-y-1.5">
                  {problem.steps.map((s, i) => {
                    const correct = s.choices.find((c) => c.correct);
                    return (
                      <div key={i} className="rounded-md border border-rule-soft bg-white px-2 py-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[9.5px] font-semibold text-signal">
                            {t('第', 'Step')} {i + 1}
                          </span>
                          <span className="text-[9px] text-mute">{t(correct.zh, correct.en)}</span>
                        </div>
                        <div className="mt-0.5 overflow-x-auto">
                          <Tex tex={correct.resultTex} className="text-[10.5px]" />
                        </div>
                        <p className="mt-0.5 text-[9px] leading-relaxed text-graphite">{t(correct.whyZh, correct.whyEn)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="min-w-0 space-y-2">
            <div className="rounded-xl border border-rule bg-white p-3">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-[8.5px]">{t('證明進度', 'Proof progress')}</span>
                <span className="num text-[9px] text-mute">
                  {history.length}/{problem.steps.length}
                </span>
              </div>
              <div className="mt-2 max-h-[240px] space-y-1.5 overflow-y-auto pr-1">
                {history.length ? (
                  history.map((h, i) => (
                    <div key={i} className="rounded-md border border-rule-soft bg-paper/50 px-2 py-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="num text-[8.5px] font-semibold text-signal">
                          {t('第', 'STEP')} {i + 1}
                        </span>
                        <span className="truncate text-[8.5px] text-mute">{t(h.labelZh, h.labelEn)}</span>
                      </div>
                      <div className="mt-0.5 overflow-x-auto">
                        <Tex tex={h.resultTex} className="text-[10px]" />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] leading-relaxed text-mute">
                    {t('每一步的結果會顯示在這裡。', 'Each completed step will appear here.')}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-rule bg-white p-3">
              <div className="eyebrow text-[8.5px]">{t('DSE 證明策略', 'DSE proof strategy')}</div>
              <ol className="mt-2 space-y-1.5">
                {IDENTITY_STRATEGIES.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="num mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded bg-paper text-[8px] font-semibold text-mute">
                      {i + 1}
                    </span>
                    <span className="text-[9.5px] leading-relaxed text-graphite">{t(s.zh, s.en)}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-rule bg-white p-3">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-[8.5px]">{t('數值核對', 'Numerical check')}</span>
                <span className="num text-[9px] text-mute">θ = {piText(theta)}</span>
              </div>
              <div className="mt-2">
                <Slider
                  label={t('測試 θ', 'Test θ')}
                  value={theta}
                  min={0}
                  max={2 * P}
                  step={P / 12}
                  onChange={setTheta}
                  display={piText(theta)}
                  accent="#2563EB"
                  marks={['0', 'π/2', 'π', '3π/2', '2π']}
                />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <MiniStat label="LHS" value={defined ? fmt(numeric.lhs, 4) : '—'} accent="#2563EB" />
                <MiniStat label="RHS" value={defined ? fmt(numeric.rhs, 4) : '—'} accent="#E4572E" />
                <MiniStat
                  label={t('差值 |LHS − RHS|', 'Difference |LHS − RHS|')}
                  value={defined ? (diff < 1e-9 ? '0' : diff.toExponential(2)) : t('未定義', 'undefined')}
                  accent={defined && diff < 1e-9 ? '#0E7C7B' : '#E4572E'}
                  wide
                />
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {presets.map(([label, v]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setTheta(v)}
                    className={`num rounded border px-1.5 py-0.5 text-[8.5px] transition-colors ${
                      Math.abs(theta - v) < 1e-9
                        ? 'border-signal bg-signal text-white'
                        : 'border-rule bg-paper/60 text-graphite hover:border-signal/40'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[8.5px] leading-relaxed text-mute">{t(problem.numericNoteZh, problem.numericNoteEn)}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
