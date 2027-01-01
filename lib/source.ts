import { llms, loader } from 'fumadocs-core/source';
import type * as PageTree from 'fumadocs-core/page-tree';
import { docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import docsConfig from '../docs.json';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
  },
  meta: {
    schema: metaSchema,
  },
});

export const source = loader(docs.toFumadocsSource(), {
  baseUrl: docsRoute,
});

type MintNavEntry =
  | string
  | {
      group: string;
      expanded?: boolean;
      pages: MintNavEntry[];
    };

function slugStringToSegments(pageId: string): string[] {
  const normalized = pageId.replace(/^\/+|\/+$/g, '');
  if (!normalized || normalized === 'index') return [];
  return normalized.split('/');
}

function buildNavNodes(entries: MintNavEntry[], prefix: string): PageTree.Node[] {
  const nodes: PageTree.Node[] = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (typeof entry === 'string') {
      const page = source.getPage(slugStringToSegments(entry));
      if (!page) continue;
      nodes.push({
        $id: `${prefix}:page:${entry}`,
        type: 'page',
        name: page.data.title,
        url: page.url,
      });
    } else {
      nodes.push({
        $id: `${prefix}:folder:${i}:${entry.group}`,
        type: 'folder',
        name: entry.group,
        defaultOpen: entry.expanded ?? true,
        children: buildNavNodes(entry.pages, `${prefix}:${i}`),
      });
    }
  }
  return nodes;
}

export function getDocsPageTree(): PageTree.Root {
  const tabs = docsConfig.navigation?.tabs ?? [];
  const children: PageTree.Node[] = [];

  for (let t = 0; t < tabs.length; t++) {
    const groups = tabs[t].groups ?? [];
    for (let g = 0; g < groups.length; g++) {
      const group = groups[g];
      children.push({
        $id: `sep:${t}:${g}:${group.group}`,
        type: 'separator',
        name: group.group,
      });
      children.push(...buildNavNodes(group.pages as MintNavEntry[], `grp:${t}:${g}`));
    }
  }

  return {
    $id: 'root',
    name: docsConfig.name || 'AlimadeM2',
    children,
  };
}

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});
