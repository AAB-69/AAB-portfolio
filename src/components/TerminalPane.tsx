import React, { useEffect, useRef, useState } from 'react';
import { TerminalIcon } from './XeroxIcons';
import { PORTFOLIO_PROFILE, WINDOW_CONFIGS, WindowId } from '../data/portfolio';

export interface TerminalEntry {
  id: number;
  kind: 'cmd' | 'out' | 'sys';
  text: string;
}

interface TerminalPaneProps {
  entries: TerminalEntry[];
  onClear: () => void;
  onRunCommand: (rawCmd: string) => void;
  activePath: string;
  activeUser: string;
}

export const TerminalPane: React.FC<TerminalPaneProps> = ({
  entries,
  onClear,
  onRunCommand,
  activePath,
  activeUser,
}) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistIdx(-1);
    setInput('');
    onRunCommand(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(histIdx + 1, history.length - 1);
      if (history[next] !== undefined) {
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next] ?? '');
      }
    }
  };

  return (
    <div
      className="flex min-h-0 flex-1 flex-col border-t border-[#f2f2f2] bg-[#060606]"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Thin crisp Xerox terminal header */}
      <div className="flex h-6 shrink-0 items-center justify-between border-b border-[#f2f2f2] bg-[#f2f2f2] px-2.5 text-[11.5px] font-bold text-[#000000]">
        <div className="flex items-center gap-1.5">
          <TerminalIcon className="h-3 w-3" />
          <span>tty0 · abdullah-ox-69</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden font-normal text-[#333333] sm:inline">{activePath}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="cursor-pointer border border-[#000000] bg-transparent px-1.5 py-0 text-[10.5px] font-medium leading-[15px] text-[#000000] hover:bg-[#000000] hover:text-[#f2f2f2]"
          >
            clear
          </button>
        </div>
      </div>

      {/* Scrolling terminal output */}
      <div
        ref={scrollRef}
        className="xerox-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2 font-mono text-[12px] leading-[1.55]"
      >
        {entries.map((entry) => {
          if (entry.kind === 'cmd') {
            return (
              <div key={entry.id} className="mt-1.5 first:mt-0 text-[#ffffff]">
                <span className="text-[#8a8a8a]">{activeUser}@abdullah-ox-69:~$ </span>
                <span>{entry.text}</span>
              </div>
            );
          }
          if (entry.kind === 'sys') {
            return (
              <div key={entry.id} className="text-[#8a8a8a]">
                {entry.text}
              </div>
            );
          }
          return (
            <div key={entry.id} className="pl-2 text-[#cfcfcf]">
              {entry.text}
            </div>
          );
        })}

        {/* Interactive command prompt */}
        <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-1.5 text-[12px]">
          <span className="shrink-0 text-[#8a8a8a]">{activeUser}@abdullah-ox-69:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type 'help' or click a folder..."
            aria-label="Terminal command input"
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[12px] text-[#ffffff] placeholder-[#555555] focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
};

export function executeShellCommand(
  raw: string,
  actions: {
    openWin: (id: WindowId) => void;
    closeWin: (id: WindowId) => void;
    clearTerminal: () => void;
    triggerClean: () => void;
    appendOutput: (lines: string[]) => void;
  }
) {
  const parts = raw.trim().split(/\s+/);
  const cmd = (parts[0] || '').toLowerCase();
  const arg = (parts[1] || '').toLowerCase();

  const ids = WINDOW_CONFIGS.map((w) => w.id);

  if (cmd === 'help' || cmd === '?') {
    actions.appendOutput([
      'commands: ls, open <folder>, close <folder>, whoami, cat about, clean, clear',
      `folders:  ${ids.join(', ')}`,
    ]);
    return;
  }
  if (cmd === 'ls' || cmd === 'dir') {
    actions.appendOutput([
      'experience/   projects/    skills/      education/',
      'volunteer/    languages/   contact/     CV.pdf',
    ]);
    return;
  }
  if (cmd === 'clear' || cmd === 'cls') {
    actions.clearTerminal();
    return;
  }
  if (cmd === 'whoami') {
    actions.appendOutput([
      `${PORTFOLIO_PROFILE.name} — ${PORTFOLIO_PROFILE.tagline}`,
    ]);
    return;
  }
  if (cmd === 'clean') {
    actions.triggerClean();
    return;
  }
  if (cmd === 'cat' && arg === 'about') {
    actions.appendOutput(PORTFOLIO_PROFILE.aboutParagraphs);
    return;
  }
  if (cmd === 'open' || cmd === 'cd') {
    const match = ids.find((id) => id === arg || id.startsWith(arg));
    if (match) {
      actions.openWin(match);
    } else {
      actions.appendOutput([`open: '${arg || ''}' not found. try: ${ids.join(', ')}`]);
    }
    return;
  }
  if (cmd === 'close') {
    const match = ids.find((id) => id === arg || id.startsWith(arg));
    if (match) {
      actions.closeWin(match);
    } else {
      actions.appendOutput([`close: specify one of ${ids.join(', ')}`]);
    }
    return;
  }

  // Shortcut: typing folder name directly opens it
  const direct = ids.find((id) => id === cmd);
  if (direct) {
    actions.openWin(direct);
    return;
  }

  actions.appendOutput([`sh: ${cmd}: command not found (type 'help')`]);
}
