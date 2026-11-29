# AlimadeM2 用户手册

本目录存放面向服主、版本制作者、脚本作者和运维人员的 Mintlify 用户手册源码。

## 本地预览

需安装 Node.js（19 及以上版本），在当前目录（`docs.json` 所在目录）运行：

```powershell
npm i -g mint
mint dev
```

启动后访问 `http://localhost:3000`，修改 `.mdx` 或 `docs.json` 会自动热更新。

## 维护约定

- 面向使用者写作，只说明功能用途、配置方式、脚本写法与排障方法，不写源码实现细节。
- 新增、移动或删除 `.mdx` 页面后，需同步更新 `docs.json` 导航索引。
- 每个 `.mdx` 文件必须包含 `title` 与 `description` frontmatter，正文从 `##` 二级标题开始。
