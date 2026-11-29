import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DesktopWorkspace } from './components/DesktopWorkspace';
import { PixelHero } from './components/PixelHero';
import { PORTFOLIO_PROFILE, WindowId } from './data/portfolio';

const NAV_WINDOWS: { id: WindowId; label: string }[] = [
  { id: 'experience', label: 'experience' },
  { id: 'projects', label: 'projects' },
  { id: 'skills', label: 'skills' },
  { id: 'education', label: 'education' },
  { id: 'contact', label: 'contact' },
];

export default function App() {
  const aboutRef = useRef<HTMLElement>(null);
  const [cleanSignal, setCleanSignal] = useState(0);
  const [hasDoodles, setHasDoodles] = useState(true);
  const [aboutSeen, setAboutSeen] = useState(false);
  const [deskVisible, setDeskVisible] = useState(false);
  const [focusedWindow, setFocusedWindow] = useState<WindowId | null>('experience');
  const [requestedWindow, setRequestedWindow] = useState<{ id: WindowId; seq: number } | null>(null);
  const [portraitBroken, setPortraitBroken] = useState(false);
  const [externalTerminalLog, setExternalTerminalLog] = useState<{
    seq: number;
    cmd: string;
    output: string[];
  } | null>(null);

  const reqSeqRef = useRef(0);
  const termSeqRef = useRef(0);

  // Observe About & Desktop visibility so top nav active state stays accurate
  useEffect(() => {
    const aboutEl = aboutRef.current;
    const deskEl = document.getElementById('desk');
    if (!aboutEl || !deskEl) return;

    const ioAbout = new IntersectionObserver(
      (entries) => setAboutSeen(entries[0].isIntersecting),
      { rootMargin: '-35% 0px -45% 0px' }
    );
    const ioDesk = new IntersectionObserver(
      (entries) => setDeskVisible(entries[0].isIntersecting),
      { threshold: 0.35 }
    );
    ioAbout.observe(aboutEl);
    ioDesk.observe(deskEl);

    return () => {
      ioAbout.disconnect();
      ioDesk.disconnect();
    };
  }, []);

  const scrollToDesktop = useCallback(() => {
    const desk = document.getElementById('desk');
    if (desk) {
      desk.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openFromNav = useCallback((id: WindowId) => {
    setRequestedWindow({ id, seq: ++reqSeqRef.current });
    const desk = document.getElementById('desk');
    if (desk) {
      const r = desk.getBoundingClientRect();
      const aligned = Math.abs(r.top - 41) < 28 && r.bottom <= window.innerHeight + 24;
      if (!aligned) {
        desk.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, []);

  // Support hash deep linking on initial load
  useEffect(() => {
    const hash = window.location.hash.replace('#', '') as WindowId;
    const valid = NAV_WINDOWS.some((n) => n.id === hash);
    if (valid) {
      window.setTimeout(() => openFromNav(hash), 80);
    }
  }, [openFromNav]);

  const handleClean = useCallback(() => {
    setCleanSignal((s) => s + 1);
  }, []);

  const handleHeroCleaned = useCallback((count: number) => {
    setExternalTerminalLog({
      seq: ++termSeqRef.current,
      cmd: 'xsetroot -solid "#080808" --undo-pixels',
      output: [`restored ${count} flipped pixel${count === 1 ? '' : 's'} (LIFO)`],
    });
  }, []);

  const scrollToHome = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-[#d6d6d6]">
      {/* Sticky Top Bar (41px) */}
      <header
        className="sticky top-0 z-[200] flex items-center justify-between gap-4 border-b border-[#f2f2f2] bg-[#080808] px-3 sm:px-5"
        style={{ height: 'var(--bar)' }}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToHome();
          }}
          className="shrink-0 whitespace-nowrap text-[12.5px] text-[#8a8a8a] no-underline hover:text-[#f2f2f2]"
        >
          <span className="md:hidden">abdullah-ox-69</span>
          <span className="hidden md:inline">{PORTFOLIO_PROFILE.path}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden min-w-0 flex-1 items-center justify-end gap-1 overflow-x-auto sm:flex"
        >
          <a
            href="#about"
            className={`shrink-0 whitespace-nowrap px-2 py-0.5 text-[12.5px] no-underline transition-colors ${
              aboutSeen && !deskVisible
                ? 'bg-[#f2f2f2] font-bold text-[#000000]'
                : 'text-[#8a8a8a] hover:bg-[#f2f2f2] hover:text-[#000000]'
            }`}
          >
            about
          </a>

          {NAV_WINDOWS.map((item) => {
            const isOn = deskVisible && focusedWindow === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  openFromNav(item.id);
                }}
                className={`shrink-0 whitespace-nowrap px-2 py-0.5 text-[12.5px] no-underline transition-colors ${
                  isOn
                    ? 'bg-[#f2f2f2] font-bold text-[#000000]'
                    : 'text-[#8a8a8a] hover:bg-[#f2f2f2] hover:text-[#000000]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleClean}
          title="Undo the pixel spray & doodles, newest first"
          className={`shrink-0 cursor-pointer whitespace-nowrap border px-3 py-0.5 text-[12.5px] transition-colors ${
            hasDoodles
              ? 'border-[#f2f2f2] bg-[#f2f2f2] font-bold text-[#000000] hover:bg-[#080808] hover:text-[#f2f2f2]'
              : 'border-[#555555] bg-transparent text-[#8a8a8a] hover:border-[#f2f2f2] hover:text-[#f2f2f2]'
          }`}
        >
          clean
        </button>
      </header>

      {/* Interactive Pixel Matrix Hero */}
      <PixelHero
        cleanSignal={cleanSignal}
        onCleaned={handleHeroCleaned}
        onDirtyChange={setHasDoodles}
      />

      {/* Static About Window */}
      <section
        ref={aboutRef}
        id="about"
        className="mx-auto my-14 w-[calc(100%-28px)] max-w-[1160px] sm:my-16 sm:w-[min(78%,1160px)]"
        style={{ scrollMarginTop: 'calc(var(--bar) + 24px)' }}
      >
        <div className="xerox-win active">
          {/* Thin single-row Xerox Title Bar (no square box) */}
          <div className="flex h-6 items-center justify-center gap-3 border-b border-[#f2f2f2] bg-[#f2f2f2] px-3 text-[12px] font-bold text-[#000000]">
            <span className="h-[1px] flex-1 bg-[#000000]/25" />
            <span className="whitespace-nowrap">
              About — {PORTFOLIO_PROFILE.name}
            </span>
            <span className="h-[1px] flex-1 bg-[#000000]/25" />
          </div>

          {/* Window Content */}
          <div className="flex flex-col items-center gap-6 p-5 sm:flex-row sm:items-start sm:gap-9 sm:p-7">
            <div className="w-full min-w-0 flex-1 space-y-4 text-[14.5px] leading-[1.7]">
              {PORTFOLIO_PROFILE.aboutParagraphs.map((para, i) => (
                <p key={i} className="m-0">
                  {para}
                </p>
              ))}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-[12.5px] sm:justify-start">
                <button
                  type="button"
                  onClick={scrollToDesktop}
                  className="cursor-pointer border border-[#f2f2f2] bg-[#f2f2f2] px-3.5 py-1 font-bold text-[#000000] transition-colors hover:bg-[#080808] hover:text-[#f2f2f2]"
                >
                  Open Desktop Workspace ↓
                </button>
                <a
                  href={PORTFOLIO_PROFILE.cvHref}
                  download={PORTFOLIO_PROFILE.cvDownloadName}
                  className="border border-[#f2f2f2] px-3.5 py-1 text-[#f2f2f2] no-underline transition-colors hover:bg-[#f2f2f2] hover:text-[#000000]"
                >
                  Download CV (PDF)
                </a>
              </div>
            </div>

            {/* Portrait with intentional Xerox 1-bit fallback */}
            <div className="mx-auto h-[168px] w-[168px] shrink-0 border border-[#f2f2f2] bg-[#0e0e0e] sm:mx-0">
              {!portraitBroken ? (
                <img
                  src={PORTFOLIO_PROFILE.portraitSrc}
                  alt={PORTFOLIO_PROFILE.name}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitBroken(true)}
                  className="block h-full w-full object-cover object-center grayscale contrast-110"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-3 text-center">
                  <div className="border border-[#f2f2f2] px-3 py-1.5 text-[24px] font-bold tracking-widest text-[#f2f2f2]">
                    AAB
                  </div>
                  <div className="mt-2.5 text-[11px] leading-tight text-[#8a8a8a]">
                    Computer Engineer
                    <br />
                    Rawalpindi / Islamabad
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Full-Viewport Xerox Star 8010 Desktop + Live Terminal */}
      <DesktopWorkspace
        requestedWindow={requestedWindow}
        onFocusedChange={setFocusedWindow}
        onTriggerClean={handleClean}
        externalTerminalLog={externalTerminalLog}
      />

      {/* Footer */}
      <footer className="mx-auto w-[calc(100%-28px)] max-w-[1160px] py-10 pb-20 text-[13.5px] sm:w-[min(78%,1160px)]">
        <p className="m-0 text-[#8a8a8a]">Process exited with return value 0</p>
        <p className="m-0 mt-1">
          <button
            type="button"
            onClick={scrollToHome}
            className="cursor-pointer border-0 bg-transparent p-0 text-[#f2f2f2] hover:bg-[#f2f2f2] hover:text-[#000000]"
          >
            Click here to return to top . .
          </button>{' '}
          <span
            aria-hidden="true"
            className="terminal-cursor inline-block h-[1.05em] w-[0.6em] bg-[#d6d6d6] align-text-bottom"
          />
        </p>
      </footer>
    </div>
  );
}
