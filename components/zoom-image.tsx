'use client';

import { useEffect, useState, type ComponentProps } from 'react';
import { X } from 'lucide-react';

type ZoomImageProps = Omit<ComponentProps<'img'>, 'src'> & {
  src?: string | Blob | { src: string; width?: number; height?: number };
};

export function ZoomImage({ src, alt, className, style, ...props }: ZoomImageProps) {
  const [open, setOpen] = useState(false);
  const resolvedSrc =
    typeof src === 'string'
      ? src
      : src && typeof src === 'object' && 'src' in src
        ? src.src
        : undefined;

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!resolvedSrc) return null;

  return (
    <>
      <img
        {...props}
        src={resolvedSrc}
        alt={alt ?? ''}
        onClick={() => setOpen(true)}
        title={props.title || (alt ? `${alt}（点击查看大图）` : '点击查看大图')}
        style={{
          width: 'auto',
          height: 'auto',
          maxWidth: 'min(100%, 820px)',
          maxHeight: '540px',
          ...style,
        }}
        className={`doc-zoom-img block cursor-zoom-in rounded-lg border border-fd-border/70 object-contain transition-opacity hover:opacity-95 ${className ?? ''}`}
      />

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt || '图片预览'}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-6 backdrop-blur-xs cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="关闭预览"
            className="fixed top-5 right-5 inline-flex size-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 cursor-pointer"
          >
            <X className="size-5" />
          </button>
          <img
            src={resolvedSrc}
            alt={alt ?? ''}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-lg object-contain shadow-2xl cursor-default"
          />
        </div>
      )}
    </>
  );
}
