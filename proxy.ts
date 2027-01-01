import { NextRequest, NextResponse } from 'next/server';
import { isMarkdownPreferred } from 'fumadocs-core/negotiation';

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    isMarkdownPreferred(request) &&
    !/\.(md|txt|svg|png|jpg|jpeg|webp|csv|zip|ico|css|js)$/i.test(pathname) &&
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/_next/') &&
    !pathname.startsWith('/llms.mdx/')
  ) {
    const target = pathname === '/' ? '/llms.mdx/index.md' : `/llms.mdx${pathname}.md`;
    return NextResponse.rewrite(new URL(target, request.nextUrl), {
      headers: { Vary: 'Accept' },
    });
  }

  return NextResponse.next();
}
