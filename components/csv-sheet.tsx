'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Download, Search, X } from 'lucide-react';

interface CsvSheetProps {
  src: string;
  title?: string;
  filename?: string;
  freezeCols?: number;
  maxHeight?: number;
}

function parseCSV(text: string): string[][] {
  if (!text) return [];
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < text.length && text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      row.push(field);
      field = '';
      if (ch === '\r' && i + 1 < text.length && text[i + 1] === '\n') i++;
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((c) => c.trim() !== '')) rows.push(row);
  }

  if (rows.length > 0) {
    let colCount = rows[0].length;
    while (colCount > 1 && rows[0][colCount - 1].trim() === '') colCount--;
    for (let r = 0; r < rows.length; r++) {
      if (rows[r].length > colCount) rows[r] = rows[r].slice(0, colCount);
      while (rows[r].length < colCount) rows[r].push('');
    }
  }

  return rows;
}

function isNumeric(val: string): boolean {
  return /^-?\d+(\.\d+)?$/.test(val.trim());
}

export function CsvSheet({
  src,
  title = '数据表',
  filename = 'data.csv',
  freezeCols = 2,
  maxHeight = 600,
}: CsvSheetProps) {
  const [rows, setRows] = useState<string[][]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(src)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) {
          setRows(parseCSV(text));
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  const header = rows[0] ?? [];
  const dataRows = useMemo(() => rows.slice(1), [rows]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q
      ? dataRows.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)))
      : dataRows;

    if (sortCol !== null) {
      list = [...list].sort((a, b) => {
        const va = (a[sortCol] ?? '').trim();
        const vb = (b[sortCol] ?? '').trim();
        let cmp = 0;
        if (isNumeric(va) && isNumeric(vb)) {
          cmp = Number(va) - Number(vb);
        } else {
          cmp = va.localeCompare(vb, 'zh-CN', { numeric: true });
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return list;
  }, [dataRows, query, sortCol, sortDir]);

  function handleSort(colIdx: number) {
    if (sortCol === colIdx) {
      if (sortDir === 'asc') {
        setSortDir('desc');
      } else {
        setSortCol(null);
      }
    } else {
      setSortCol(colIdx);
      setSortDir('asc');
    }
  }

  function handleCopyCell(value: string) {
    if (!value) return;
    navigator.clipboard?.writeText(value).catch(() => {});
    setToast(`已复制：${value}`);
    setTimeout(() => setToast(null), 1600);
  }

  const freezeOffsets = useMemo(() => {
    const widths = [74, 136, 110, 110];
    const offsets: number[] = [];
    let acc = 0;
    for (let i = 0; i < freezeCols; i++) {
      offsets.push(acc);
      acc += widths[i] ?? 110;
    }
    return { widths, offsets };
  }, [freezeCols]);

  if (loading) {
    return (
      <div className="my-4 rounded-xl border border-fd-border bg-fd-card p-6 text-sm text-fd-muted-foreground">
        正在加载电子表格 {filename} ...
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        无法加载 CSV 数据（{src}）：{error}
      </div>
    );
  }

  return (
    <div className="not-prose my-5 overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold text-fd-foreground">{title}</span>
          <span className="rounded-full bg-fd-primary/10 px-2 py-0.5 text-xs font-medium text-fd-primary">
            {filteredAndSorted.length} / {dataRows.length} 行 · {header.length} 列
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fd-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选技能名 / MagID / 参数..."
              className="h-8 w-52 rounded-md border border-fd-border bg-fd-background pl-8 pr-7 text-xs text-fd-foreground outline-none focus:border-fd-primary"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-fd-muted-foreground hover:text-fd-foreground"
                aria-label="清空筛选"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <a
            href={src}
            download={filename}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-fd-primary px-3 text-xs font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
          >
            <Download className="size-3.5" />
            下载 CSV
          </a>
        </div>
      </div>

      <div className="relative overflow-auto" style={{ maxHeight: `${maxHeight}px` }}>
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 z-20 bg-fd-muted text-fd-foreground">
            <tr>
              {header.map((col, idx) => {
                const isFrozen = idx < freezeCols;
                const isSorted = sortCol === idx;
                return (
                  <th
                    key={idx}
                    onClick={() => handleSort(idx)}
                    style={
                      isFrozen
                        ? {
                            position: 'sticky',
                            left: `${freezeOffsets.offsets[idx]}px`,
                            minWidth: `${freezeOffsets.widths[idx] ?? 110}px`,
                            zIndex: 30,
                          }
                        : undefined
                    }
                    className={`cursor-pointer select-none whitespace-nowrap border-b border-r border-fd-border bg-fd-muted px-3 py-2 font-semibold transition-colors hover:bg-fd-accent ${
                      isFrozen && idx === freezeCols - 1 ? 'shadow-[2px_0_4px_-2px_rgba(0,0,0,0.12)]' : ''
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col}
                      {isSorted ? (
                        sortDir === 'asc' ? (
                          <ArrowUp className="size-3 text-fd-primary" />
                        ) : (
                          <ArrowDown className="size-3 text-fd-primary" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3 opacity-30" />
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="border-b border-fd-border/70 odd:bg-fd-background even:bg-fd-muted/20 hover:bg-fd-primary/5"
              >
                {row.map((cell, cIdx) => {
                  const isFrozen = cIdx < freezeCols;
                  return (
                    <td
                      key={cIdx}
                      onDoubleClick={() => handleCopyCell(cell)}
                      title="双击复制单元格内容"
                      style={
                        isFrozen
                          ? {
                              position: 'sticky',
                              left: `${freezeOffsets.offsets[cIdx]}px`,
                              minWidth: `${freezeOffsets.widths[cIdx] ?? 110}px`,
                              zIndex: 10,
                            }
                          : undefined
                      }
                      className={`whitespace-nowrap border-r border-fd-border/60 px-3 py-1.5 font-mono text-[12px] ${
                        isFrozen
                          ? 'bg-fd-background font-medium text-fd-foreground'
                          : 'text-fd-foreground/90'
                      } ${
                        isFrozen && cIdx === freezeCols - 1 ? 'shadow-[2px_0_4px_-2px_rgba(0,0,0,0.1)]' : ''
                      }`}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
            {filteredAndSorted.length === 0 && (
              <tr>
                <td
                  colSpan={header.length || 1}
                  className="px-4 py-8 text-center text-sm text-fd-muted-foreground"
                >
                  未找到匹配「{query}」的技能数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-fd-border bg-fd-muted/30 px-4 py-1.5 text-[11px] text-fd-muted-foreground">
        <span>提示：点击列头排序 · 前 {freezeCols} 列已冻结 · 双击任意单元格可复制</span>
        {toast && <span className="font-medium text-fd-primary">{toast}</span>}
      </div>
    </div>
  );
}
