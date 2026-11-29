import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CONTACT_DATA,
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  PORTFOLIO_PROFILE,
  PROJECTS_DATA,
  SKILLS_DATA,
  VOLUNTEER_DATA,
  LANGUAGES_DATA,
  WINDOW_CONFIGS,
  WindowId,
} from '../data/portfolio';
import { DocIcon, FolderIcon, LinkDocIcon } from './XeroxIcons';
import { TerminalEntry, TerminalPane, executeShellCommand } from './TerminalPane';

interface WindowState {
  id: WindowId;
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

interface LoginUser {
  id: string;
  label: string;
  role: string;
}

const LOGIN_USERS: LoginUser[] = [
  { id: 'guest', label: 'Guest', role: 'Open visitor session · full portfolio access' },
  { id: 'recruiter', label: 'Recruiter', role: 'Hiring review · experience, projects & CV' },
  { id: 'abdullah', label: 'Abdullah Bhatti', role: 'Owner · Computer Engineer' },
];

interface DesktopWorkspaceProps {
  requestedWindow: { id: WindowId; seq: number } | null;
  onFocusedChange: (id: WindowId | null) => void;
  onTriggerClean: () => void;
  externalTerminalLog: { seq: number; cmd: string; output: string[] } | null;
}

const PAD = 14;
const MIN_W = 300;
const MIN_H = 200;

export const DesktopWorkspace: React.FC<DesktopWorkspaceProps> = ({
  requestedWindow,
  onFocusedChange,
  onTriggerClean,
  externalTerminalLog,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLElement>(null);
  const zCounter = useRef(20);
  const cascadeRef = useRef(0);
  const logIdRef = useRef(10);
  const streamTimerRef = useRef<number | null>(null);

  const [isMobile, setIsMobile] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>('guest');
  const [activeUser, setActiveUser] = useState<string>('guest');
  const [focusedId, setFocusedId] = useState<WindowId | null>('experience');
  const [clockText, setClockText] = useState('');

  const [winMap, setWinMap] = useState<Record<WindowId, WindowState>>(() => {
    const initial = {} as Record<WindowId, WindowState>;
    WINDOW_CONFIGS.forEach((cfg, idx) => {
      const isDefaultOpen = cfg.id === 'experience';
      initial[cfg.id] = {
        id: cfg.id,
        open: isDefaultOpen,
        minimized: false,
        maximized: false,
        x: 20 + idx * 14,
        y: 16 + idx * 12,
        w: cfg.defaultWidth,
        h: cfg.defaultHeight,
        z: isDefaultOpen ? 20 : 10,
      };
    });
    return initial;
  });

  const [termEntries, setTermEntries] = useState<TerminalEntry[]>([
    { id: 1, kind: 'sys', text: 'abdullah-ox-69 workstation ready' },
  ]);

  const appendTerminalBatch = useCallback((cmd: string | null, lines: string[]) => {
    if (streamTimerRef.current) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }

    if (cmd) {
      setTermEntries((prev) => [
        ...prev.slice(-80),
        { id: ++logIdRef.current, kind: 'cmd', text: cmd },
      ]);
    }

    if (lines.length === 0) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || lines.length === 1) {
      setTermEntries((prev) => [
        ...prev.slice(-80),
        ...lines.map((line) => ({ id: ++logIdRef.current, kind: 'out' as const, text: line })),
      ]);
      return;
    }

    let idx = 0;
    streamTimerRef.current = window.setInterval(() => {
      const line = lines[idx];
      if (line !== undefined) {
        setTermEntries((prev) => [
          ...prev.slice(-80),
          { id: ++logIdRef.current, kind: 'out', text: line },
        ]);
      }
      idx++;
      if (idx >= lines.length && streamTimerRef.current) {
        window.clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
      }
    }, 55);
  }, []);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    };
  }, []);

  // Log external events (e.g. clicking 'clean' in top bar)
  useEffect(() => {
    if (!externalTerminalLog) return;
    appendTerminalBatch(externalTerminalLog.cmd, externalTerminalLog.output);
  }, [externalTerminalLog, appendTerminalBatch]);

  // Sync focused window up to App nav bar
  useEffect(() => {
    onFocusedChange(isLoggedIn ? focusedId : null);
  }, [focusedId, isLoggedIn, onFocusedChange]);

  // PKT live clock
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      minute: '2-digit',
    });
    const tick = () => setClockText(`${fmt.format(new Date())} PKT`);
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Responsive check + clamp windows cleanly inside stage on resize
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 899px)');
    const handleResize = () => {
      const small = mql.matches;
      setIsMobile(small);
      const stage = stageRef.current;
      if (!stage || small) return;
      const DW = stage.clientWidth;
      const DH = stage.clientHeight;
      if (!DW || !DH) return;

      setWinMap((prev) => {
        const next = { ...prev };
        (Object.keys(next) as WindowId[]).forEach((id) => {
          const w = next[id];
          if (!w.open) return;
          const clampedW = Math.min(w.w, Math.max(MIN_W, DW - PAD * 2));
          const clampedH = Math.min(w.h, Math.max(MIN_H, DH - PAD * 2));
          const clampedX = Math.max(PAD, Math.min(w.x, Math.max(PAD, DW - clampedW - PAD)));
          const clampedY = Math.max(PAD, Math.min(w.y, Math.max(PAD, DH - clampedH - PAD)));
          next[id] = {
            ...w,
            maximized: false,
            w: clampedW,
            h: clampedH,
            x: clampedX,
            y: clampedY,
          };
        });
        return next;
      });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isLoggedIn]);

  const handleLogin = useCallback(
    (userId?: string, initialWin?: WindowId) => {
      const user = userId || selectedUser;
      const targetWin = initialWin || 'experience';
      const cfg = WINDOW_CONFIGS.find((c) => c.id === targetWin);
      setActiveUser(user);
      setIsLoggedIn(true);
      setFocusedId(targetWin);

      setTermEntries([
        { id: ++logIdRef.current, kind: 'sys', text: `abdullah-ox-69 · logged in as ${user}` },
      ]);
      if (cfg) {
        appendTerminalBatch(cfg.terminalCmd, cfg.terminalOutput);
      }
    },
    [appendTerminalBatch, selectedUser]
  );

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setSelectedUser(activeUser);
  }, [activeUser]);

  const focusWin = useCallback(
    (id: WindowId, logSwitch = false) => {
      const z = ++zCounter.current;
      setFocusedId(id);
      setWinMap((prev) => ({
        ...prev,
        [id]: { ...prev[id], minimized: false, z },
      }));
      if (logSwitch) {
        const cfg = WINDOW_CONFIGS.find((c) => c.id === id);
        if (cfg) {
          appendTerminalBatch(`fg %${id}`, [`focused window: ${cfg.title}`]);
        }
      }
    },
    [appendTerminalBatch]
  );

  const openWin = useCallback(
    (id: WindowId) => {
      const cfg = WINDOW_CONFIGS.find((c) => c.id === id);
      if (!cfg) return;

      const stage = stageRef.current;
      const DW = stage?.clientWidth || 760;
      const DH = stage?.clientHeight || 520;
      const z = ++zCounter.current;

      setWinMap((prev) => {
        const cur = prev[id];
        if (!cur.open) {
          const w = Math.min(cfg.defaultWidth, Math.max(MIN_W, DW - PAD * 2));
          const h = Math.min(cfg.defaultHeight, Math.max(MIN_H, DH - PAD * 2));
          const step = cascadeRef.current++ % 5;
          const x = Math.max(PAD, Math.min(PAD + step * 24, Math.max(PAD, DW - w - PAD)));
          const y = Math.max(PAD, Math.min(PAD + step * 22, Math.max(PAD, DH - h - PAD)));
          return {
            ...prev,
            [id]: { ...cur, open: true, minimized: false, maximized: isMobile, x, y, w, h, z },
          };
        }
        return {
          ...prev,
          [id]: { ...cur, minimized: false, z },
        };
      });

      setFocusedId(id);
      appendTerminalBatch(cfg.terminalCmd, cfg.terminalOutput);
    },
    [appendTerminalBatch, isMobile]
  );

  const pickNextFocused = useCallback(
    (snapshot: Record<WindowId, WindowState>, excluding?: WindowId) => {
      let best: WindowState | null = null;
      (Object.keys(snapshot) as WindowId[]).forEach((k) => {
        if (k === excluding) return;
        const w = snapshot[k];
        if (w.open && !w.minimized && (!best || w.z > best.z)) {
          best = w;
        }
      });
      setFocusedId(best ? (best as WindowState).id : null);
    },
    []
  );

  const minimizeWin = useCallback(
    (id: WindowId) => {
      setWinMap((prev) => {
        const next = { ...prev, [id]: { ...prev[id], minimized: true } };
        if (focusedId === id) pickNextFocused(next, id);
        return next;
      });
      appendTerminalBatch(`bg %${id}`, [`minimized ${id} to dock`]);
    },
    [appendTerminalBatch, focusedId, pickNextFocused]
  );

  const closeWin = useCallback(
    (id: WindowId) => {
      setWinMap((prev) => {
        const next = {
          ...prev,
          [id]: { ...prev[id], open: false, minimized: false, maximized: false },
        };
        if (focusedId === id) pickNextFocused(next, id);
        return next;
      });
      appendTerminalBatch(`kill %${id}`, [`closed ~/${id}`]);
    },
    [appendTerminalBatch, focusedId, pickNextFocused]
  );

  const toggleMaximizeWin = useCallback(
    (id: WindowId) => {
      if (isMobile) return;
      setWinMap((prev) => {
        const nextMax = !prev[id].maximized;
        appendTerminalBatch(
          `wmctrl -r ${id} -b ${nextMax ? 'add,maximized' : 'remove,maximized'}`,
          []
        );
        return {
          ...prev,
          [id]: { ...prev[id], maximized: nextMax, z: ++zCounter.current },
        };
      });
      setFocusedId(id);
    },
    [appendTerminalBatch, isMobile]
  );

  // Handle external window open requests from Top Bar nav (auto-login as selected user if on login screen)
  useEffect(() => {
    if (!requestedWindow) return;
    if (!isLoggedIn) {
      handleLogin(selectedUser, requestedWindow.id);
      openWin(requestedWindow.id);
    } else {
      openWin(requestedWindow.id);
    }
  }, [requestedWindow, isLoggedIn, handleLogin, selectedUser, openWin]);

  // Escape closes focused window
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isLoggedIn && focusedId) {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
        closeWin(focusedId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedId, isLoggedIn, closeWin]);

  // Dragging & resizing handlers
  const startDrag = (id: WindowId, e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button') || e.button > 0) return;
    const st = winMap[id];
    if (!st || st.maximized || isMobile) return;

    focusWin(id);
    const stage = stageRef.current;
    if (!stage) return;

    const sx = e.clientX;
    const sy = e.clientY;
    const ox = st.x;
    const oy = st.y;
    const DW = stage.clientWidth;
    const DH = stage.clientHeight;

    const onMove = (ev: PointerEvent) => {
      const nx = Math.max(PAD, Math.min(ox + ev.clientX - sx, Math.max(PAD, DW - st.w - PAD)));
      const ny = Math.max(PAD, Math.min(oy + ev.clientY - sy, Math.max(PAD, DH - st.h - PAD)));
      setWinMap((prev) => ({ ...prev, [id]: { ...prev[id], x: nx, y: ny } }));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startResize = (id: WindowId, e: React.PointerEvent<HTMLDivElement>) => {
    const st = winMap[id];
    if (!st || st.maximized || isMobile) return;
    e.preventDefault();
    e.stopPropagation();
    focusWin(id);

    const stage = stageRef.current;
    if (!stage) return;
    const sx = e.clientX;
    const sy = e.clientY;
    const w0 = st.w;
    const h0 = st.h;
    const DW = stage.clientWidth;
    const DH = stage.clientHeight;

    const onMove = (ev: PointerEvent) => {
      const nw = Math.max(MIN_W, Math.min(w0 + ev.clientX - sx, Math.max(MIN_W, DW - st.x - PAD)));
      const nh = Math.max(MIN_H, Math.min(h0 + ev.clientY - sy, Math.max(MIN_H, DH - st.y - PAD)));
      setWinMap((prev) => ({ ...prev, [id]: { ...prev[id], w: nw, h: nh } }));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const renderWindowBody = (id: WindowId) => {
    switch (id) {
      case 'experience':
        return (
          <div className="space-y-6">
            {EXPERIENCE_DATA.map((item) => (
              <div key={item.company} className="grid grid-cols-[28px_1fr] gap-x-3.5 gap-y-1">
                <FolderIcon className="mt-0.5 h-6 w-7" />
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#ffffff]">
                    {item.role}, {item.company}
                  </h3>
                  <div className="mb-2 text-[12.5px] text-[#8a8a8a]">{item.locationAndDate}</div>
                  <ul className="space-y-1.5 pl-4 text-[13.5px]">
                    {item.bullets.map((b, i) => (
                      <li
                        key={i}
                        className="relative before:absolute before:-left-4 before:text-[#8a8a8a] before:content-['*']"
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        );

      case 'projects':
        return (
          <div className="space-y-6">
            {PROJECTS_DATA.map((proj) => (
              <div key={proj.title} className="grid grid-cols-[28px_1fr] gap-x-3.5 gap-y-1">
                <DocIcon className="mt-0.5 h-7 w-6" />
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#ffffff]">{proj.title}</h3>
                  <div className="mb-2 text-[12.5px] text-[#8a8a8a]">{proj.subtitle}</div>
                  <ul className="space-y-1.5 pl-4 text-[13.5px]">
                    {proj.bullets.map((b, i) => (
                      <li
                        key={i}
                        className="relative before:absolute before:-left-4 before:text-[#8a8a8a] before:content-['*']"
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                  {proj.stack && (
                    <div className="mt-2 text-[12.5px] text-[#8a8a8a]">Tech stack: {proj.stack}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      case 'skills':
        return (
          <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 text-[13.5px] sm:grid-cols-[200px_1fr]">
            {SKILLS_DATA.map((grp) => (
              <React.Fragment key={grp.category}>
                <dt className="font-medium text-[#8a8a8a]">{grp.category}</dt>
                <dd className="m-0 text-[#e2e2e2]">{grp.items}</dd>
              </React.Fragment>
            ))}
          </dl>
        );

      case 'education':
        return (
          <div className="space-y-5">
            {EDUCATION_DATA.map((edu) => (
              <div key={edu.degree} className="grid grid-cols-[28px_1fr] gap-x-3.5 gap-y-1">
                <FolderIcon className="mt-0.5 h-6 w-7" />
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#ffffff]">{edu.degree}</h3>
                  <div className="mb-1.5 text-[12.5px] text-[#8a8a8a]">{edu.meta}</div>
                  {edu.bullets && (
                    <ul className="space-y-1 pl-4 text-[13.5px]">
                      {edu.bullets.map((b, i) => (
                        <li
                          key={i}
                          className="relative before:absolute before:-left-4 before:text-[#8a8a8a] before:content-['*']"
                        >
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        );

      case 'volunteer':
        return (
          <ul className="space-y-2 pl-4 text-[13.5px]">
            {VOLUNTEER_DATA.map((v, i) => (
              <li
                key={i}
                className="relative before:absolute before:-left-4 before:text-[#8a8a8a] before:content-['*']"
              >
                {v}
              </li>
            ))}
          </ul>
        );

      case 'languages':
        return (
          <ul className="space-y-2 pl-4 text-[13.5px]">
            {LANGUAGES_DATA.map((l, i) => (
              <li
                key={i}
                className="relative before:absolute before:-left-4 before:text-[#8a8a8a] before:content-['*']"
              >
                {l}
              </li>
            ))}
          </ul>
        );

      case 'contact':
        return (
          <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 text-[13.5px] sm:grid-cols-[110px_1fr]">
            {CONTACT_DATA.map((c) => (
              <React.Fragment key={c.label}>
                <dt className="text-[#8a8a8a]">{c.label}</dt>
                <dd className="m-0">
                  <a
                    href={c.href}
                    target={c.external ? '_blank' : undefined}
                    rel={c.external ? 'noopener noreferrer' : undefined}
                    download={c.download}
                    onClick={() =>
                      appendTerminalBatch(
                        c.download ? `curl -O ${c.download}` : `xdg-open ${c.href}`,
                        [`opened ${c.label.toLowerCase()}: ${c.value}`]
                      )
                    }
                    className="text-[#ffffff] underline underline-offset-4 hover:bg-[#f2f2f2] hover:text-[#000000] hover:no-underline"
                  >
                    {c.value}
                  </a>
                </dd>
              </React.Fragment>
            ))}
          </dl>
        );
    }
  };

  const openList = WINDOW_CONFIGS.filter((cfg) => winMap[cfg.id].open);
  const shownWindows = WINDOW_CONFIGS.filter((cfg) => winMap[cfg.id].open && !winMap[cfg.id].minimized);
  const activePath = focusedId ? `~/desktop/${focusedId}` : '~/desktop';

  return (
    <section
      ref={deskRef}
      id="desk"
      aria-label="Desktop"
      className="xerox-desk-bg relative flex flex-col overflow-hidden border-t border-b border-[#f2f2f2]"
      style={{
        height: isMobile ? 'auto' : 'calc(100svh - var(--bar))',
        minHeight: isMobile ? '620px' : '560px',
        scrollMarginTop: 'var(--bar)',
      }}
    >
      {/* Top Desktop Status Strip (thin 24px bar) */}
      <div className="flex h-6 shrink-0 items-center justify-between border-b border-[#f2f2f2] bg-[#080808] px-3 text-[11.5px]">
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-[#f2f2f2]">abdullah-ox-69</span>
          {isLoggedIn && (
            <>
              <span className="hidden text-[#8a8a8a] sm:inline">·</span>
              <span className="hidden text-[#8a8a8a] sm:inline">
                {activeUser}@abdullah-ox-69 {activePath}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3 text-[#8a8a8a]">
          {isLoggedIn ? (
            <>
              <span className="hidden sm:inline">
                {shownWindows.length === 0
                  ? 'select a folder to open'
                  : `${shownWindows.length} open · esc closes`}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer border border-[#666666] px-1.5 py-0 text-[10.5px] leading-[15px] text-[#d6d6d6] hover:border-[#f2f2f2] hover:bg-[#f2f2f2] hover:text-[#000000]"
              >
                switch user
              </button>
            </>
          ) : (
            <span>select user &amp; login</span>
          )}
        </div>
      </div>

      {/* LOGIN SCREEN vs LOGGED-IN DESKTOP */}
      {!isLoggedIn ? (
        <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8">
          <div className="xerox-win active w-full max-w-[440px]">
            {/* Thin single-row login window bar */}
            <div className="flex h-6 items-center justify-center gap-3 border-b border-[#f2f2f2] bg-[#f2f2f2] px-3 text-[12px] font-bold text-[#000000]">
              <span className="h-[1px] flex-1 bg-[#000000]/30" />
              <span className="whitespace-nowrap">abdullah-ox-69 — Login</span>
              <span className="h-[1px] flex-1 bg-[#000000]/30" />
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="m-0 text-[13px] text-[#f2f2f2]">
                  Select a user account to open the desktop workspace.
                </p>
                <p className="m-0 mt-0.5 text-[11.5px] text-[#8a8a8a]">
                  No password required · open session
                </p>
              </div>

              <div className="space-y-1.5" role="radiogroup" aria-label="Select user">
                {LOGIN_USERS.map((u) => {
                  const isSelected = selectedUser === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedUser(u.id)}
                      onDoubleClick={() => handleLogin(u.id)}
                      className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? 'border-[#f2f2f2] bg-[#f2f2f2] text-[#000000]'
                          : 'border-[#4a4a4a] bg-[#080808] text-[#d6d6d6] hover:border-[#f2f2f2]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold">{u.label}</div>
                        <div
                          className={`truncate text-[11px] ${
                            isSelected ? 'text-[#333333]' : 'text-[#8a8a8a]'
                          }`}
                        >
                          {u.role}
                        </div>
                      </div>
                      <span
                        className={`ml-3 shrink-0 border px-1.5 py-0 text-[10.5px] ${
                          isSelected ? 'border-[#000000]' : 'border-[#4a4a4a] text-[#8a8a8a]'
                        }`}
                      >
                        {isSelected ? 'selected' : 'select'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-[#2a2a2a] pt-3">
                <span className="text-[11.5px] text-[#8a8a8a]">
                  session: {selectedUser}@abdullah-ox-69
                </span>
                <button
                  type="button"
                  onClick={() => handleLogin()}
                  className="cursor-pointer border border-[#f2f2f2] bg-[#f2f2f2] px-4 py-1 text-[12.5px] font-bold text-[#000000] transition-colors hover:bg-[#080808] hover:text-[#f2f2f2]"
                >
                  Login
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Main split workstation: Left = Window Stage, Right = Icons + Live Terminal */
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* LEFT/CENTER: Window Workspace */}
          <div
            ref={stageRef}
            className="relative min-h-[340px] flex-1 overflow-hidden md:min-h-0"
          >
            {shownWindows.length === 0 && (
              <div className="pointer-events-none flex h-full items-center justify-center p-6 text-center text-[13px] text-[#8a8a8a]">
                <div className="border border-[#3a3a3a] bg-[#080808]/90 px-5 py-4">
                  No folders open. Click an icon on the right or run{' '}
                  <span className="text-[#f2f2f2]">open projects</span> in the terminal.
                </div>
              </div>
            )}

            {shownWindows.map((cfg) => {
              const st = winMap[cfg.id];
              const isActive = focusedId === cfg.id;

              const style: React.CSSProperties = isMobile
                ? { zIndex: st.z }
                : st.maximized
                  ? { left: 0, top: 0, width: '100%', height: '100%', zIndex: st.z }
                  : { left: st.x, top: st.y, width: st.w, height: st.h, zIndex: st.z };

              return (
                <article
                  key={cfg.id}
                  onPointerDown={() => {
                    if (focusedId !== cfg.id) focusWin(cfg.id);
                  }}
                  style={style}
                  className={`xerox-win flex flex-col ${
                    isMobile ? 'relative mx-3 my-3 h-[420px]' : 'absolute'
                  } ${isActive ? 'active' : ''} ${st.maximized ? 'maximized' : ''}`}
                >
                  {/* Single thin 24px Xerox Title & Control Bar (no square box before title) */}
                  <div
                    onPointerDown={(e) => startDrag(cfg.id, e)}
                    onDoubleClick={() => toggleMaximizeWin(cfg.id)}
                    className={`flex h-6 shrink-0 select-none items-center gap-2 border-b px-2 text-[12px] font-bold ${
                      isActive
                        ? 'border-[#f2f2f2] bg-[#f2f2f2] text-[#000000]'
                        : 'border-[#555555] bg-[#0b0b0b] text-[#cfcfcf]'
                    } ${!st.maximized && !isMobile ? 'cursor-grab active:cursor-grabbing' : ''}`}
                  >
                    {/* Slim inline Xerox actions on left */}
                    <div className="flex shrink-0 items-center gap-1 font-normal text-[10.5px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          closeWin(cfg.id);
                        }}
                        className={`cursor-pointer border px-1.5 py-0 leading-[15px] ${
                          isActive
                            ? 'border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#f2f2f2]'
                            : 'border-[#666666] text-[#cfcfcf] hover:border-[#f2f2f2] hover:bg-[#f2f2f2] hover:text-[#000000]'
                        }`}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          minimizeWin(cfg.id);
                        }}
                        className={`cursor-pointer border px-1.5 py-0 leading-[15px] ${
                          isActive
                            ? 'border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#f2f2f2]'
                            : 'border-[#666666] text-[#cfcfcf] hover:border-[#f2f2f2] hover:bg-[#f2f2f2] hover:text-[#000000]'
                        }`}
                      >
                        Min
                      </button>
                      {!isMobile && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMaximizeWin(cfg.id);
                          }}
                          className={`cursor-pointer border px-1.5 py-0 leading-[15px] ${
                            isActive
                              ? 'border-[#000000] text-[#000000] hover:bg-[#000000] hover:text-[#f2f2f2]'
                              : 'border-[#666666] text-[#cfcfcf] hover:border-[#f2f2f2] hover:bg-[#f2f2f2] hover:text-[#000000]'
                          }`}
                        >
                          {st.maximized ? 'Restore' : 'Max'}
                        </button>
                      )}
                    </div>

                    <span
                      className={`h-[1px] flex-1 ${
                        isActive ? 'bg-[#000000]/25' : 'bg-transparent'
                      }`}
                    />
                    <span className="whitespace-nowrap">{cfg.title}</span>
                    <span
                      className={`h-[1px] flex-1 ${
                        isActive ? 'bg-[#000000]/25' : 'bg-transparent'
                      }`}
                    />
                    <span
                      className={`hidden text-[10.5px] font-normal sm:inline ${
                        isActive ? 'text-[#333333]' : 'text-[#7a7a7a]'
                      }`}
                    >
                      ~/{cfg.id}
                    </span>
                  </div>

                  {/* Window Body */}
                  <div className="xerox-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">
                    {renderWindowBody(cfg.id)}
                  </div>

                  {/* Resize grip */}
                  {!st.maximized && !isMobile && (
                    <div
                      onPointerDown={(e) => startResize(cfg.id, e)}
                      aria-label="Resize window"
                      className="xerox-grip absolute right-0 bottom-0 z-10 h-4 w-4 cursor-nwse-resize touch-none"
                    />
                  )}
                </article>
              );
            })}
          </div>

          {/* RIGHT RAIL: Xerox Icon Grid (top) + Live Terminal (bottom) */}
          <aside className="flex w-full shrink-0 flex-col border-t border-[#f2f2f2] bg-[#080808] md:h-full md:w-[360px] md:border-t-0 md:border-l lg:w-[400px] xl:w-[430px]">
            {/* Xerox Icon Grid */}
            <div className="grid shrink-0 grid-cols-4 gap-1.5 p-3 sm:grid-cols-5 md:grid-cols-4">
              {WINDOW_CONFIGS.map((cfg) => {
                const isOpen = winMap[cfg.id].open && !winMap[cfg.id].minimized;
                const isActive = focusedId === cfg.id;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => openWin(cfg.id)}
                    className={`group flex cursor-pointer flex-col items-center gap-1.5 border p-2 text-center transition-colors ${
                      isActive
                        ? 'border-[#f2f2f2] bg-[#f2f2f2] text-[#000000]'
                        : isOpen
                          ? 'border-[#f2f2f2] bg-[#141414] text-[#f2f2f2]'
                          : 'border-transparent bg-transparent text-[#d6d6d6] hover:border-[#666666]'
                    }`}
                  >
                    <FolderIcon className="h-8 w-9" inverted={isActive} />
                    <span className="w-full truncate text-[11px] font-medium leading-tight">
                      {cfg.title === 'Technical Skills' ? 'Skills' : cfg.title}
                    </span>
                  </button>
                );
              })}

              {/* CV.pdf */}
              <a
                href={PORTFOLIO_PROFILE.cvHref}
                download={PORTFOLIO_PROFILE.cvDownloadName}
                onClick={() =>
                  appendTerminalBatch(`curl -O ${PORTFOLIO_PROFILE.cvDownloadName}`, [
                    'downloading Abdullah_Ahmed_Bhatti_CV.pdf ...',
                  ])
                }
                className="group flex flex-col items-center gap-1.5 border border-transparent p-2 text-center text-[#d6d6d6] no-underline hover:border-[#666666] hover:text-[#ffffff]"
              >
                <DocIcon className="h-8 w-7" />
                <span className="w-full truncate text-[11px] font-medium leading-tight">
                  CV.pdf
                </span>
              </a>

              {/* GitHub */}
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  appendTerminalBatch(`xdg-open ${PORTFOLIO_PROFILE.githubUrl}`, [
                    'opening GitHub profile (AAB-69) in new tab',
                  ])
                }
                className="group flex flex-col items-center gap-1.5 border border-transparent p-2 text-center text-[#d6d6d6] no-underline hover:border-[#666666] hover:text-[#ffffff]"
              >
                <LinkDocIcon className="h-8 w-7" />
                <span className="w-full truncate text-[11px] font-medium leading-tight">
                  GitHub
                </span>
              </a>

              {/* LinkedIn */}
              <a
                href={PORTFOLIO_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  appendTerminalBatch(`xdg-open ${PORTFOLIO_PROFILE.linkedinUrl}`, [
                    'opening LinkedIn profile in new tab',
                  ])
                }
                className="group flex flex-col items-center gap-1.5 border border-transparent p-2 text-center text-[#d6d6d6] no-underline hover:border-[#666666] hover:text-[#ffffff]"
              >
                <LinkDocIcon className="h-8 w-7" />
                <span className="w-full truncate text-[11px] font-medium leading-tight">
                  LinkedIn
                </span>
              </a>
            </div>

            {/* Live Terminal */}
            <div className="flex min-h-[220px] flex-1 flex-col md:min-h-0">
              <TerminalPane
                entries={termEntries}
                activePath={activePath}
                activeUser={activeUser}
                onClear={() =>
                  setTermEntries([
                    { id: ++logIdRef.current, kind: 'sys', text: 'terminal cleared' },
                  ])
                }
                onRunCommand={(raw) => {
                  setTermEntries((prev) => [
                    ...prev.slice(-80),
                    { id: ++logIdRef.current, kind: 'cmd', text: raw },
                  ]);
                  executeShellCommand(raw, {
                    openWin,
                    closeWin,
                    clearTerminal: () =>
                      setTermEntries([
                        { id: ++logIdRef.current, kind: 'sys', text: 'terminal cleared' },
                      ]),
                    triggerClean: onTriggerClean,
                    appendOutput: (lines) => appendTerminalBatch(null, lines),
                  });
                }}
              />
            </div>
          </aside>
        </div>
      )}

      {/* Bottom Xerox Dock / Taskbar */}
      <div className="flex h-9 shrink-0 items-center gap-2.5 border-t border-[#f2f2f2] bg-[#000000] px-2.5 text-[12px]">
        <span className="hidden border-r border-[#f2f2f2] pr-2.5 text-[#8a8a8a] sm:inline">
          abdullah-ox-69
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {isLoggedIn ? (
            openList.map((cfg) => {
              const st = winMap[cfg.id];
              const isActive = focusedId === cfg.id && !st.minimized;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => {
                    if (st.minimized) openWin(cfg.id);
                    else if (isActive) minimizeWin(cfg.id);
                    else focusWin(cfg.id, true);
                  }}
                  className={`flex shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 py-0.5 text-[11.5px] ${
                    isActive
                      ? 'border-[#f2f2f2] bg-[#f2f2f2] font-bold text-[#000000]'
                      : st.minimized
                        ? 'border-dashed border-[#666666] bg-[#000000] text-[#8a8a8a]'
                        : 'border-[#f2f2f2] bg-[#000000] text-[#f2f2f2]'
                  }`}
                >
                  <FolderIcon className="h-3.5 w-4" inverted={isActive} />
                  <span>{cfg.title}</span>
                </button>
              );
            })
          ) : (
            <span className="text-[11.5px] text-[#8a8a8a]">awaiting user login</span>
          )}
        </div>
        <span className="hidden whitespace-nowrap text-[#8a8a8a] tabular-nums sm:inline">
          {clockText}
        </span>
      </div>
    </section>
  );
};
