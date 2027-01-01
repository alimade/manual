import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'AlimadeM2';
export const docsRoute = '/';
export const docsImageRoute = '/og/docs';

export const gitConfig = {
  user: 'alimade',
  repo: 'manual',
  branch: 'main',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = page.slugs.length > 0 ? [...page.slugs, 'image.png'] : ['index', 'image.png'];
  return { segments, url: getImageUrl(segments, page.locale) };
}
