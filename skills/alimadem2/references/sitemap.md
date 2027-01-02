# AlimadeM2 官方用户手册专题地图

在线根地址：`https://www.alimade01.top`
- 全站 AI 结构化索引：`https://www.alimade01.top/llms.txt`
- 全站合并纯文本：`https://www.alimade01.top/llms-full.txt`
- 单页纯 Markdown 规则：将下表路径拼接为 `https://www.alimade01.top/<路径>.md` 直接拉取阅读。

## 快速开始

| 页面 | 路径（加 `.md` 即可读取） | 适用场景 |
| --- | --- | --- |
| 引擎介绍 | `index` | 引擎总览、支持与不支持功能边界 |
| 服务端架构与目录说明 | `getting-started/architecture` | 8 大进程职责、公网/内网端口表、服务端目录速查 |
| 快速开服指南 | `getting-started/quickstart` | Access/BDE/SQLite 选型、GameCenter 9 步开服与首次登录排障 |

## 游戏配置与玩法

| 页面 | 路径（加 `.md` 即可读取） | 适用场景 |
| --- | --- | --- |
| 地图配置（MapInfo） | `m2/config/mapinfo` | `MapInfo.txt` 全部 50+ 地图参数、路由、`SPEED`、`NOMANNOMON`、`SECRET`、`CHECKQUEST` |
| 怪物、刷怪与爆率配置 | `m2/config/monsters-drops` | `MonGen.txt` 死亡重置计时、`MonItems` `#CHILD` 三模式、全局×个人爆率、`NoClearMonList`、高级显名 |
| 物品库与装备规则 | `m2/config/items-db` | `StdItems` 16 槽位（含 15 号盾牌）、`StdMode/Shape/Need`、`Overlap` 白名单、`RuleItemList`、持久磨损与锻造星号 |
| M2 控制台配置与热重载 | `m2/config/m2-settings` | 热重载对照表、最高等级与限制 ChangeExp、体力消耗、F12 内挂开关、麻痹 4 开关、未知命令屏蔽 |
| GM 与玩家命令大全 | `m2/config/gm-commands` | 全部内置 GM/玩家命令、`Command.ini` 改名改权限、`AdminList.txt`、`UserCmd.txt` |
| 技能数据 | `m2/magics/magicdb` | 技能编号、扩展技能（含 70 号召回全部宝宝）、英雄六大合击、四级技能 |
| 技能伤害与倍率 | `m2/magics/damage` | 魔法库字段、法道四步公式、战士技能与基本剑术规则、面板倍率、施毒倍率 |
| 技能声音 | `m2/magics/audio` | 客户端 `sound.lst` 音效编号规律与新技能配置 |
| 技能图标 | `m2/magics/icon` | `MagIcon.wil` 图标索引换算规则（`Effect × 2`） |
| 核心玩法配置总览 | `m2/gameplay/features` | 英雄合击、转生、酿酒、大背包/无限仓库、商铺/摆摊/拍卖/寄售、行会沙巴克、结婚师徒挑战、离线挂机、宝箱探索、顶戴发型与不支持边界 |
| 元素功能 | `m2/scripts/elements` | 0~10 号元素、`CHECKNEWITEMVALUE`/`SETNEWITEMVALUE`（含 `-1` 拾取物）、`<$VALUE1..11>` 与战斗公式 |
| 套装配置 | `m2/scripts/suit-config` | `ItemPack.txt` 31 属性位、M2 面板、`@TakeOnEx`/`@TakeOffEx`、内置套装与 `Reserved >= 15` 边界 |
| 假人系统 | `m2/scripts/dummy` | 假人 5 分钟上手、名单表、`!Setup.txt` 参数、人设 INI、13 条脚本命令与范例 |
| Smart 智能人形怪配置 | `m2/gameplay/smart-mob` | `Race=150` 人形怪、`MonUseItems` 配置、`@SmartMob`、三职业攻走速与战士三档智能调参 |
| 分身术与分身倍率配置 | `m2/gameplay/clone` | 技能 46 分身术、`!Setup.txt` 三职业倍率与 `NOCALLHERO` 禁分身地图 |
| 召唤月灵与月灵配置 | `m2/gameplay/moon-spirit` | 技能 72 召唤月灵、`HeroDB` 三表参考数据、M2 行为设置（含不躲避拉扯）与客户端 `Mon18/Magic5` 素材配套 |
| 自动拾取 | `m2/examples/autopickup` | `OPENFULLPICKUP`、`CLOSEFULLPICKUP 0`、`AllowAutoPickupItem.txt` 白名单 |

## 引擎脚本开发

| 页面 | 路径（加 `.md` 即可读取） | 适用场景 |
| --- | --- | --- |
| 脚本入门与语法规范 | `m2/scripts/readme` | 文件体系、GBK 编码、`#IF`/`#OR`/`NOT`、`#CALL`/`#DEFINE`、商人头、`$HERO.`/`M.`/`S0.` 前缀规则、对话框/输入框/批购 |
| 脚本变量大全 | `m2/scripts/variables` | 全量内置 `<$...>` 变量、12 类自定义变量（含持久化 `U0..U255`）与 800 标志位、大小写/T 变量避坑 |
| 事件触发大全 | `m2/scripts/triggers` | `QManage`/`QFunction-0`/`QMapEnent`/`MapQuest`/`MapEvent`/`CHECKQUEST`/`MTask` 全部触发标签与范例 |
| 条件指令 | `m2/scripts/conditions` | `#IF`/`#OR` 全部有效条件指令分类语法与实战示例 |
| 动作指令 | `m2/scripts/actions` | `#ACT`/`#ELSEACT` 全部有效动作指令分类语法与实战示例 |
| 机器人定时脚本 | `m2/scripts/robot` | `Robot.txt`/`Robot_def` 三文件联动、6 种有效周期、无效周期警示与范例 |

## 网关安全与封挂

| 页面 | 路径（加 `.md` 即可读取） | 适用场景 |
| --- | --- | --- |
| 封挂与速度控制 | `m2/examples/speedcontrol` | 封速 4 模式、挖肉节流、走跑步长严格校验、RunGate 脚本、地图级 `SPEED(...)` 覆盖全量键说明 |
| RunGate 游戏网关指南 | `gates/rungate` | 安全过滤、聊天过滤 5 模式、同目录多开（最多 20 实例）、异步日志与 `[统计]`/`[体征]`/`[主线程]` 判读 |
| LoginGate 与 SelGate 安全防护 | `gates/login-sel-gate` | 自动 CC 防护、防广告注册、客户端反外挂窗口/进程黑名单热更 |

## 服务端运维与工具

| 页面 | 路径（加 `.md` 即可读取） | 适用场景 |
| --- | --- | --- |
| 游戏控制器使用指南 | `ops/gamecenter` | 9 步配置向导、串行启停与崩溃拉起、定时备份、13 项开区清档 |
| 无响应监控与自动重启 | `gamecenter/monitor` | 子进程假死探测、`[Monitor]` 参数配置、日志判读与安全保护 |
| 数据服务（DBServer）运维 | `ops/dbserver` | 角色管理与改名、无限仓库管理、拍卖与排行榜、数据库修复升级、查杀复制装备 |
| 账号登录服务（LoginSrv） | `ops/loginsrv` | 账号注册控制、禁纯数字账号、重登冷却、多区路由与在线上限 |
| 业务日志服务（LogServer） | `ops/logserver` | 38 类业务日志与内置日志查询追踪交易/盗号 |
| 配套运维工具 | `ops/tools` | `BDEConverter`（BDE 转 MDB）、`DataMerger`（合区工具）、IP 归属地启用 |

## 万能登陆器 2024 与微端

| 页面 | 路径（加 `.md` 即可读取） | 适用场景 |
| --- | --- | --- |
| 万能登陆器 2024 简介 | `dlq2024/index` | 登陆器核心特性导览 |
| 大背包 | `dlq2024/bigbag` | 服务端开关、`mir.ini` 126 格配置与大背包 UI |
| 微端配置 | `dlq2024/microsrv` | IIS 无状态 HTTP 微端、MIME 类型与 `!debug.txt` 排障 |
| 自定义界面 | `dlq2024/custom-ui` | `Shift+Ctrl+B` 编辑器、多分辨率 JSON 与图库名称 |
| 使用 NPC 图片 | `dlq2024/npc` | 对话框 `<{IMG:编号;x:X;y:Y}/@标签>` 语法与示例 |
| 专用皮肤配置 | `dlq2024/skin` | `dlq.vip` 导出、本地/远程列表与皮肤编辑器 |
