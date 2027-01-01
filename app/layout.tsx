import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { appName } from '@/lib/shared';
import { DownloadHashHandler } from '@/components/download-hash-handler';

export const metadata: Metadata = {
  title: { default: `${appName} 用户手册`, template: `%s | ${appName}` },
  description: 'AlimadeM2 引擎使用指南、脚本开发、网关安全与万能登陆器配置手册',
  icons: {
    icon: '/favicon.svg',
  },
};

const zhTranslations = {
  displayName: '简体中文',
  'Search(search trigger)': '搜索文档...',
  'Search(search dialog)': '输入关键词搜索文档...',
  'No results found(search dialog)': '没有找到相关内容',
  'Search failed(search dialog)': '搜索出错，请重试',
  'On this page(table of contents)': '本页目录',
  'No Headings(table of contents)': '本页无目录',
  'Table of Contents(inline table of contents)': '本页目录',
  'Previous Page(pagination)': '上一页',
  'Next Page(pagination)': '下一页',
  'Last updated on(page footer)': '最后更新于',
  'Hide Sidebar(sidebar)': '收起侧边栏',
  'Show Sidebar(sidebar)': '展开侧边栏',
  'Collapse Sidebar(sidebar)(aria-label)': '收起侧边栏',
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col antialiased">
        <RootProvider
          theme={{ defaultTheme: 'light' }}
          i18n={{
            locale: 'zh',
            translations: zhTranslations,
          }}
        >
          {children}
          <DownloadHashHandler />
        </RootProvider>
      </body>
    </html>
  );
}
