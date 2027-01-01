import type { ComponentProps, ReactNode } from 'react';
import { Callout } from 'fumadocs-ui/components/callout';
import { Step as FumaStep, Steps as FumaSteps } from 'fumadocs-ui/components/steps';
import { ChevronRight } from 'lucide-react';
import { CsvSheet } from './csv-sheet';

export function Note({ children, title }: { children: ReactNode; title?: ReactNode }) {
  return (
    <Callout type="info" title={title}>
      {children}
    </Callout>
  );
}

export function Tip({ children, title }: { children: ReactNode; title?: ReactNode }) {
  return (
    <Callout type="success" title={title}>
      {children}
    </Callout>
  );
}

export function Warning({ children, title }: { children: ReactNode; title?: ReactNode }) {
  return (
    <Callout type="warn" title={title}>
      {children}
    </Callout>
  );
}

export function Steps({ children }: { children: ReactNode }) {
  return <FumaSteps>{children}</FumaSteps>;
}

export function Step({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <FumaStep>
      {title ? <h3 className="mt-0 font-semibold">{title}</h3> : null}
      {children}
    </FumaStep>
  );
}

export function AccordionGroup({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 divide-y divide-fd-border overflow-hidden rounded-xl border border-fd-border bg-fd-card [&>details]:my-0 [&>details]:rounded-none [&>details]:border-0">
      {children}
    </div>
  );
}

export function Accordion({
  title,
  defaultOpen,
  children,
}: {
  title: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group my-3 overflow-hidden rounded-xl border border-fd-border bg-fd-card"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-muted/40 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 shrink-0 text-fd-muted-foreground transition-transform duration-150 group-open:rotate-90" />
        <span>{title}</span>
      </summary>
      <div className="border-t border-fd-border/70 px-4 py-3 text-sm [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </details>
  );
}

export function Frame({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  return (
    <figure className="my-5 w-fit max-w-full overflow-hidden rounded-xl border border-fd-border bg-fd-muted/20 p-2.5">
      <div className="[&_img]:my-0 [&_img]:border-0 [&_img]:rounded-lg">{children}</div>
      {caption ? (
        <figcaption className="mt-2 text-center text-xs text-fd-muted-foreground">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

export function Update({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative my-8 grid grid-cols-1 gap-4 border-b border-fd-border/70 pb-8 last:border-b-0 md:grid-cols-[150px_1fr] md:gap-8">
      <div className="md:sticky md:top-20 md:self-start">
        <span className="inline-flex items-center rounded-md border border-fd-primary/30 bg-fd-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-fd-primary">
          {label}
        </span>
        {description ? (
          <p className="mt-1.5 text-xs text-fd-muted-foreground">{description}</p>
        ) : null}
      </div>
      <div className="min-w-0 [&>ul]:mt-0 [&>p:first-child]:mt-0">{children}</div>
    </div>
  );
}

type DivProps = ComponentProps<'div'> & {
  'data-csv'?: string;
  'data-title'?: string;
  'data-filename'?: string;
  'data-freeze-cols'?: string;
  'data-max-height'?: string;
};

export function MintDiv(props: DivProps) {
  const csvUrl = props['data-csv'];
  if (csvUrl) {
    return (
      <CsvSheet
        src={csvUrl}
        title={props['data-title']}
        filename={props['data-filename']}
        freezeCols={props['data-freeze-cols'] ? Number(props['data-freeze-cols']) : 2}
        maxHeight={props['data-max-height'] ? Number(props['data-max-height']) : 600}
      />
    );
  }
  return <div {...props} />;
}
