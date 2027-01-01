import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { GLASS_THEMES, ThemeId } from '../hooks/useTheme';

interface ThemeSwitcherProps {
  theme: ThemeId;
  onSelect: (theme: ThemeId) => void;
}

export function ThemeSwitcher({ theme, onSelect }: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Change glass theme"
        className="glass-surface glass-surface-hover inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Palette className="h-3.5 w-3.5 text-accent" />
        <span className="hidden sm:inline">Theme</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Glass themes"
          className="glass-modal absolute right-0 top-12 z-50 w-52 rounded-2xl p-2"
        >
          <p className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Themes
          </p>
          <div className="space-y-1">
            {GLASS_THEMES.map((option) => {
              const active = option.id === theme;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onSelect(option.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'glass-accent'
                      : 'text-slate-800 dark:text-slate-100 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-white/60 shadow-inner"
                      style={{ background: option.swatch }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
