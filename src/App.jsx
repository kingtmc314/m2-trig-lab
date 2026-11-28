import { useEffect, useState } from 'react';
import { LanguageProvider, useLang } from './i18n/LanguageContext.jsx';
import { BrandMark, ModuleIcon } from './components/ModuleIcon.jsx';
import { Tex } from './components/ui/Math.jsx';
import { MODULES } from './modules/registry.jsx';

function LanguageSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div
      className="flex items-center rounded-full border border-rule bg-white p-0.5"
      role="group"
      aria-label="Language / 語言"
    >
      {[
        { id: 'zh', label: '中文' },
        { id: 'en', label: 'EN' },
      ].map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => setLang(o.id)}
          aria-pressed={lang === o.id}
          className={`rounded-full px-2.5 py-[5px] text-[11.5px] font-semibold transition-colors ${
            lang === o.id ? 'bg-ink text-white' : 'text-graphite hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Header() {
  const { t } = useLang();
  return (
    <header className="sticky top-0 z-40 border-b border-rule/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-[58px] max-w-[1560px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[64px] lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark className="h-8 w-8 shrink-0 lg:h-9 lg:w-9" />
          <div className="min-w-0 leading-tight">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[16px] font-semibold tracking-tight text-ink lg:text-[18px]">
                {t('M2 三角學實驗室', 'M2 Trigonometry Lab')}
              </span>
              <span className="eyebrow hidden text-[9px] sm:inline">TRIG&nbsp;LAB</span>
            </div>
            <p className="truncate text-[10.5px] text-graphite lg:text-[11px]">
              {t(
                'HKDSE 數學延伸部分 單元二 · 互動可視化教學',
                'HKDSE Mathematics Extended Part Module 2 · Interactive visual course',
              )}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitch />
          <a
            href="https://github.com/kingtmc314/m2-trig-lab"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-full border border-rule bg-white px-2.5 py-[6px] text-[11px] font-medium text-graphite transition-colors hover:border-ink/25 hover:text-ink sm:flex"
            aria-label="GitHub repository"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            GitHub
          </a>
        </div>
      </div>
    </header>
  );
}

function RailNav({ active, onSelect }) {
  const { t } = useLang();
  return (
    <nav aria-label={t('單元導覽', 'Module navigation')} className="sticky top-[84px]">
      <div className="mb-2.5 flex items-center justify-between px-3">
        <span className="eyebrow">{t('六個單元', 'Six modules')}</span>
        <span className="num text-[10px] text-mute">01—06</span>
      </div>
      <ul className="space-y-1">
        {MODULES.map((m, i) => {
          const isActive = i === active;
          return (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-all ${
                  isActive
                    ? 'border border-rule bg-white shadow-[0_2px_10px_-6px_rgba(15,32,39,0.35)]'
                    : 'border border-transparent hover:bg-white/60'
                }`}
              >
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border text-[10.5px] font-semibold transition-colors ${
                    isActive
                      ? 'border-signal bg-signal text-white'
                      : 'border-rule bg-white text-graphite group-hover:border-signal/40 group-hover:text-signal'
                  }`}
                >
                  {m.no}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-[12.5px] font-semibold leading-snug ${
                      isActive ? 'text-ink' : 'text-ink-soft'
                    }`}
                  >
                    {t(m.titleZh, m.titleEn)}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[9px] uppercase leading-snug tracking-[0.12em] text-mute">
                    {t(m.tagZh, m.tagEn)}
                  </span>
                </span>
                {isActive ? <span className="absolute inset-y-2 -left-px w-[2px] rounded-full bg-signal" /> : null}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 rounded-lg border border-dashed border-rule px-3 py-2.5">
        <div className="eyebrow mb-1 text-[9px]">{t('使用提示', 'How to use')}</div>
        <p className="text-[10.5px] leading-relaxed text-graphite">
          {t(
            '拖動滑桿或圖上的點，先觀察圖形如何改變，再對照右側的代數步驟。',
            'Drag a slider or a point, watch the graph change, then read the algebra beside it.',
          )}
        </p>
      </div>
    </nav>
  );
}

function MobileTabs({ active, onSelect }) {
  const { t } = useLang();
  return (
    <div className="sticky top-[58px] z-30 border-b border-rule/80 bg-paper/90 backdrop-blur-md lg:hidden">
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 py-2">
        {MODULES.map((m, i) => {
          const isActive = i === active;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(i)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'border-ink bg-ink text-white'
                  : 'border-rule bg-white text-graphite'
              }`}
            >
              <span className={`num text-[9.5px] ${isActive ? 'text-white/60' : 'text-mute'}`}>{m.no}</span>
              {t(m.shortZh, m.shortEn)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ModuleHeader({ module: m, index }) {
  const { t } = useLang();
  return (
    <div className="mb-5 lg:mb-6">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="eyebrow text-signal">
          {t('單元', 'Module')} {m.no}
        </span>
        <span className="h-px w-6 bg-rule" />
        <span className="eyebrow">{t(m.tagZh, m.tagEn)}</span>
        <span className="ml-auto hidden items-center gap-1.5 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          <span className="text-[10.5px] font-medium text-graphite">
            {t('互動教材 · 即時運算', 'Interactive · live computation')}
          </span>
        </span>
      </div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[25px] font-semibold leading-[1.15] tracking-tight text-ink sm:text-[30px] lg:text-[34px]">
            {t(m.titleZh, m.titleEn)}
          </h1>
          <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-graphite sm:text-[13px]">
            {t(m.subtitleZh, m.subtitleEn)}
          </p>
        </div>
        {m.formula ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {m.formula.map((f, i) => (
              <span
                key={i}
                className="rounded-md border border-rule bg-white px-2.5 py-1.5 text-[12px] text-ink shadow-[0_1px_2px_rgba(15,32,39,0.03)]"
              >
                <Tex tex={f} />
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <div className="mt-4 h-px w-full bg-gradient-to-r from-rule via-rule to-transparent" />
      <span className="sr-only">{`Module ${index + 1}`}</span>
    </div>
  );
}

function FooterNav({ active, onSelect }) {
  const { t } = useLang();
  const prev = active > 0 ? MODULES[active - 1] : null;
  const next = active < MODULES.length - 1 ? MODULES[active + 1] : null;
  return (
    <div className="mt-8 flex flex-col gap-2 border-t border-rule pt-4 sm:flex-row sm:items-center sm:justify-between">
      {prev ? (
        <button
          type="button"
          onClick={() => onSelect(active - 1)}
          className="group flex items-center gap-2 text-left text-[12px] text-graphite transition-colors hover:text-ink"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full border border-rule bg-white transition-colors group-hover:border-ink/30">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M10 3 5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>
            <span className="block text-[9.5px] uppercase tracking-wider text-mute">{t('上一個單元', 'Previous')}</span>
            <span className="font-medium">{t(prev.titleZh, prev.titleEn)}</span>
          </span>
        </button>
      ) : (
        <span />
      )}
      {next ? (
        <button
          type="button"
          onClick={() => onSelect(active + 1)}
          className="group flex items-center gap-2 text-right text-[12px] text-graphite transition-colors hover:text-ink sm:flex-row-reverse"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full border border-rule bg-white transition-colors group-hover:border-ink/30">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M6 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>
            <span className="block text-[9.5px] uppercase tracking-wider text-mute">{t('下一個單元', 'Next')}</span>
            <span className="font-medium">{t(next.titleZh, next.titleEn)}</span>
          </span>
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}

function Shell() {
  const { t } = useLang();
  const [active, setActive] = useState(0);
  const Current = MODULES[active].Component;

  const select = (i) => {
    setActive(i);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight' && active < MODULES.length - 1) setActive((a) => a + 1);
      if (e.key === 'ArrowLeft' && active > 0) setActive((a) => a - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  return (
    <div className="min-h-screen">
      <Header />
      <MobileTabs active={active} onSelect={select} />
      <div className="mx-auto max-w-[1560px] px-4 pb-10 pt-4 sm:px-6 lg:px-8 lg:pt-7">
        <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-8 xl:gap-10">
          <aside className="hidden lg:block">
            <RailNav active={active} onSelect={select} />
          </aside>
          <main id="main" className="min-w-0">
            <ModuleHeader module={MODULES[active]} index={active} />
            <div key={MODULES[active].id} className="animate-[fade_320ms_ease-out]">
              <Current />
            </div>
            <FooterNav active={active} onSelect={select} />
            <footer className="mt-6 flex flex-col gap-1 border-t border-rule-soft pt-4 text-[10.5px] leading-relaxed text-mute sm:flex-row sm:items-center sm:justify-between">
              <span>
                {t(
                  'M2 三角學實驗室 · 所有圖形由 Canvas 實時繪製，公式以 KaTeX 排版。',
                  'M2 Trigonometry Lab · All graphs are drawn live on Canvas; all formulae are typeset with KaTeX.',
                )}
              </span>
              <span className="num">
                {t('角度以弧度為主，度數為輔。', 'Radians first, degrees alongside.')}
              </span>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Shell />
    </LanguageProvider>
  );
}
