import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import {
  Accordion,
  AccordionGroup,
  Frame,
  MintDiv,
  Note,
  Step,
  Steps,
  Tip,
  Update,
  Warning,
} from './mintlify';
import { CsvSheet } from './csv-sheet';
import { ZoomImage } from './zoom-image';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Note,
    Tip,
    Warning,
    Steps,
    Step,
    Accordion,
    AccordionGroup,
    Frame,
    Update,
    CsvSheet,
    ZoomImage,
    div: MintDiv,
    img: ZoomImage,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
