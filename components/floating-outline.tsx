'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { List, Search, X } from 'lucide-react';
import type { TOCItemType } from 'fumadocs-core/toc';

interface OutlineItem {
  id: string;
  url: string;
  title: string;
  depth: number;
}

function toPlainText(node: TOCItemType['title']): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map((item) => toPlainText(item)).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    const props = (node as { props?: { children?: TOCItemType['title'] } }).props;
    return toPlainText(props?.children ?? '');
  }
  return '';
}

export function FloatingOutline({ toc }: { toc: TOCItemType[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>('');
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<OutlineItem[]>(
    () =>
      toc
        .map((item) => ({
          id: item.url.replace(/^#/, ''),
          url: item.url,
          title: toPlainText(item.title).trim(),
          depth: item.depth,
        }))
        .filter((item) => item.id && item.title),
    [toc],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.title.toLowerCase().includes(q));
  }, [items, query]);

  // Track active section while scrolling
  useEffect(() => {
    if (items.length === 0) return;

    function updateActive() {
      let current = items[0].id;
      const offset = 110;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = item.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    }

    updateActive();
    let raf = 0;
    function onScroll() {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        updateActive();
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [items]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;

    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
    }
  }, [open]);

  if (items.length === 0) return null;

  function handleJump(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${id}`);
      setActiveId(id);
    }
    setOpen(false);
  }

  return (
    <div ref={rootRef} className="fixed top-3.5 right-5 z-50">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="打开本页目录"
        className={`inline-flex h-8.5 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium shadow-xs backdrop-blur-md transition-all cursor-pointer ${
          open
            ? 'border-fd-primary bg-emerald-50/95 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
            : 'border-fd-border bg-white/90 text-fd-foreground hover:border-fd-primary/50 hover:text-fd-primary dark:bg-fd-card/90'
        }`}
      >
        <List className="size-3.5 shrink-0" />
        <span>目录</span>
        <span
          className={`inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
            open
              ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-fd-muted text-fd-muted-foreground'
          }`}
        >
          {items.length}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="本页大纲目录"
          className="absolute top-[calc(100%+8px)] right-0 flex max-h-[min(74vh,620px)] w-80 max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-fd-border bg-fd-muted/40 px-3.5 py-2.5">
            <span className="text-[13px] font-semibold text-fd-foreground">本页目录</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="关闭目录"
              className="inline-flex size-6 items-center justify-center rounded-md text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="border-b border-fd-border px-3 py-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fd-muted-foreground" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="筛选本页标题..."
                aria-label="筛选本页标题"
                className="h-8 w-full rounded-md border border-fd-border bg-fd-background pl-8 pr-2.5 text-xs text-fd-foreground outline-none focus:border-fd-primary"
              />
            </div>
          </div>

          <ul className="m-0 flex-1 list-none overflow-y-auto p-1.5">
            {filtered.map((item) => {
              const isActive = item.id === activeId;
              const indentClass =
                item.depth >= 4 ? 'pl-8 text-xs' : item.depth === 3 ? 'pl-5.5 text-[12.5px]' : 'pl-2.5 text-[13px]';
              return (
                <li key={item.id} className="my-0.5">
                  <button
                    type="button"
                    onClick={() => handleJump(item.id)}
                    title={item.title}
                    className={`block w-full truncate rounded-md border-l-2 py-1.5 pr-2.5 text-left leading-snug transition-colors cursor-pointer ${indentClass} ${
                      isActive
                        ? 'border-fd-primary bg-fd-primary/10 font-medium text-fd-primary'
                        : 'border-transparent text-fd-muted-foreground hover:bg-fd-accent/60 hover:text-fd-foreground'
                    }`}
                  >
                    {item.title}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-3 py-6 text-center text-xs text-fd-muted-foreground">
                未找到匹配的标题
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
