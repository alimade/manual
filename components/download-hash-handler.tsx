'use client';

import { useEffect, useState } from 'react';

const HASH_DOWNLOADS: Record<string, { url: string; filename: string }> = {
  '#download-alimadem2-skill': {
    url: '/downloads/alimadem2.zip',
    filename: 'alimadem2.zip',
  },
  '#download-dianfeng-dummy-176': {
    url: '/downloads/dianfeng-dummy-176.zip',
    filename: 'dianfeng-dummy-176.zip',
  },
};

export function DownloadHashHandler() {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    function triggerDownload(hash: string) {
      const target = HASH_DOWNLOADS[hash];
      if (!target) return false;

      const link = document.createElement('a');
      link.href = target.url;
      link.download = target.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setToast(`正在下载 ${target.filename}`);
      window.setTimeout(() => setToast(null), 2600);

      if (window.location.hash === hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      return true;
    }

    function onClick(e: MouseEvent) {
      const anchor = (e.target as HTMLElement | null)?.closest?.('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (href && HASH_DOWNLOADS[href]) {
        e.preventDefault();
        triggerDownload(href);
      }
    }

    function onHashChange() {
      if (window.location.hash) {
        triggerDownload(window.location.hash);
      }
    }

    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', onHashChange);
    if (window.location.hash) {
      triggerDownload(window.location.hash);
    }

    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  if (!toast) return null;

  return (
    <div className="fixed right-5 bottom-5 z-50 rounded-lg border border-fd-primary/30 bg-fd-card px-4 py-2.5 text-sm font-medium text-fd-foreground shadow-lg">
      {toast}
    </div>
  );
}
