---
name: alimadem2
description: AlimadeM2（传奇服务端引擎）版本制作、脚本开发、地图爆率数据库配置与开服运维专家技能。用户在 D:\MirServer（或任意 AlimadeM2 服务端目录）编写 NPC/QFunction/QManage/Robot 脚本、修改 MapInfo/MonGen/MonItems/StdItems/Monster/Magic、配置元素/套装/假人/自动拾取/封挂/网关/GameCenter/DBServer/登陆器微端，或使用 /alimadem2 查阅 AlimadeM2 功能用法时触发。
---

# AlimadeM2 版本制作与运维技能（`/alimadem2`）

本技能帮助你在 **AlimadeM2** 服务端目录（默认 `D:\MirServer`，若用户位于其他目录则以用户实际路径为准）高效、准确地完成版本制作、脚本编写、参数配置、封挂调优与日常运维。

## 1. 权威文档按需查阅流程（禁止凭经验瞎猜）

AlimadeM2 虽高度兼容 HeroM2，但在脚本前缀、变量持久化、爆率模式、地图参数和新增系统上有明确差异。**编写任何不确定的命令、参数或配置键前，先查官方文档**：

1. **先查目录定位专题**：优先查阅随附的 [`references/sitemap.md`](references/sitemap.md)（若在线环境有更新，也可拉取 `https://www.alimade01.top/llms.txt`），锁定对应的专题页面路径。
2. **直接拉取单页纯 Markdown 原文**（最省上下文、格式最干净）：
   - 规则：`https://www.alimade01.top/<页面路径>.md`
   - 示例：
     - 脚本条件指令：`https://www.alimade01.top/m2/scripts/conditions.md`
     - 脚本动作指令：`https://www.alimade01.top/m2/scripts/actions.md`
     - 脚本变量大全：`https://www.alimade01.top/m2/scripts/variables.md`
     - 事件触发大全：`https://www.alimade01.top/m2/scripts/triggers.md`
     - 地图参数速查：`https://www.alimade01.top/m2/config/mapinfo.md`
     - 刷怪与爆率：`https://www.alimade01.top/m2/config/monsters-drops.md`
     - 物品库与装备规则：`https://www.alimade01.top/m2/config/items-db.md`
3. **跨专题全局检索**：必要时可读取全站合并文本 `https://www.alimade01.top/llms-full.txt`。

## 2. `D:\MirServer` 常见文件落点速查

在 `D:\MirServer`（或用户指定的服务端根目录）开展版本制作时，常用文件位置如下：

| 业务需求 | 默认文件路径（相对服务端根目录） |
| --- | --- |
| 引擎主配置 / 命令权限 / 提示语 | `Mir200\!Setup.txt`、`Mir200\Command.ini`、`Mir200\String.ini` |
| 地图定义、路由与地图参数 | `Mir200\Envir\MapInfo.txt`、`MiniMap.txt`、`StartPoint.txt` |
| 刷怪点与爆率表 | `Mir200\Envir\MonGen.txt`、`Mir200\Envir\MonItems\<怪物名>.txt` |
| 无人不清理怪物 / 怪物高级显名 | `Mir200\Envir\NoClearMonList.txt`、`Mir200\Envir\MonAdvanceAllows.txt` |
| 登录与全局定时脚本 | `Mir200\Envir\MapQuest_def\QManage.txt` |
| 全局事件触发脚本（拾取/杀怪/攻守/物品） | `Mir200\Envir\Market_Def\QFunction-0.txt` |
| 地图杀怪触发 / 地图坐标事件 / 地图任务 | `Market_Def\QMapEnent-0.txt`、`Envir\MapEvent.txt`、`Envir\MapQuest.txt` |
| 商人 / 功能 NPC 与公共脚本库 | `Envir\Merchant.txt`、`Envir\Market_Def\`、`Envir\QuestDiary\`、`Envir\Defines\` |
| 机器人定时任务 | `Envir\Robot.txt`、`Envir\Robot_def\RobotManage.txt`、`Envir\Robot_def\<脚本>.txt` |
| 套装 / 单品规则 / 自动拾取白名单 / 备注 | `Envir\ItemPack.txt`、`RuleItemList.txt`、`AllowAutoPickupItem.txt`、`ItemDescList.txt` |
| Smart 人形怪 / 假人配置 | `Envir\MonUseItems\`、`Envir\DummyConfig\` |
| 地图专属封速覆盖 | `Envir\Speed_Def\*.ini` |
| 自定义玩家 `@命令` / 管理员名单 | `Envir\UserCmd.txt`、`Envir\AdminList.txt` |
| 静态游戏库（物品/怪物/技能） | 默认 Access 模式 `HeroDB.MDB`（由 `!Setup.txt` 与 `DBServer\dbsrc.ini` 指定） |
| 玩家数据 / 账号库 / 业务日志 | `DBServer\FDB\`、`LoginSrv\IDDB\`、`LogServer\BaseDir\` |
| 三道网关与过滤词/黑名单 | `LoginGate\`、`SelGate\`、`RunGate\`（`Config.ini`、`BlockIPList.txt`、`WordFilter.txt`） |

## 3. 编辑 `D:\MirServer` 文件的铁律

1. **必须保持 GBK（CP936）编码 + CRLF 换行**：
   - `Mir200\` 下所有脚本、爆率、地图、套装、名单及配置文本（`*.txt`、`*.ini`）均须使用 **GBK（CP936）** 读写。
   - **禁止**用 UTF-8（含或不含 BOM）直接覆盖脚本/配置文件，否则游戏内中文会出现乱码、物品名/地图名匹配失败甚至脚本报错。
   - 在 Windows PowerShell 下推荐读写方式：
     ```powershell
     $enc = [System.Text.Encoding]::GetEncoding(936)
     $text = [System.IO.File]::ReadAllText("D:\MirServer\Mir200\Envir\MapInfo.txt", $enc)
     # 修改 $text 后原编码写回
     [System.IO.File]::WriteAllText("D:\MirServer\Mir200\Envir\MapInfo.txt", $text, $enc)
     ```
2. **先读现有文件再定点修改**：改脚本或配置前先检查目标目录现有写法与命名习惯，避免重名标签冲突或覆盖已有逻辑。
3. **每次改动必须告知服主如何热重载与验证**：
   - 改 `QFunction-0.txt` → M2「控制 → 重新加载 → QFunction」或 `@ReloadNpc`
   - 改 `QManage.txt` → M2「控制 → 重新加载 → QManage」或 `@ReloadManage`
   - 改 `Market_Def\` NPC → M2「控制 → 重新加载 → ALLNPC」或 `@ReloadNpc`
   - 改 `MonItems\` 爆率 → M2「控制 → 重新加载 → 怪物爆率」或 `@ReloadMonItems`
   - 改 `Robot_def\` → M2「控制 → 重新加载 → Robot」或 `@ReloadRobot`
   - 改 `HeroDB`（`StdItems` / `Monster` / `Magic`）→ 对应「重新加载数据库」；其中**改技能库后在线玩家需重新登录**才生效。

## 4. 高频迁移避坑速查（写脚本与配表前必看）

从 HeroM2 / GOM / GEE 迁移或编写新脚本时，务必遵守以下引擎真实口径：

- **命令前缀规则**：
  - 英雄前缀是 **`$HERO.`**（条件和动作均支持），**不支持 `H.`**。
  - 目标前缀 **`M.`** 仅动作支持，且当前仅对 `HUMANHP`、`HUMANMP`、`SETTARGETKILLCREDIT` 生效。
  - `S0.`~`S99.` 是按变量里的角色名切换其他在线玩家，**`S.` 不是宝宝前缀**（不支持宝宝前缀）。
- **逻辑语法**：
  - `#IF` 为段内逻辑与，`#OR` 为段落级逻辑或，条件行首支持 `NOT ` 取反。
- **变量口径**：
  - 内置 `<$xxx>` 变量**区分大小写**（例如 `<$GetExp>`、`<$HeroGetExp>`）；注意 `<$CURRRTARGETNAME>` 和 `<$CURRRUSEMAGICID>` 都是**三个 R**。
  - **`T0..T999` 是全局临时字符串**（重启清零），不是个人保存变量；**`U0..U255` 是个人持久化 64 位整数变量**（随角色存盘于 `DBServer\FDB\HumVar.DB`，下线/重启保留，需配套新版 `DBServer`）。个人开关状态或持久化字符串请使用 `[1]..[800]` 标志位或 `VAR HUMAN` + `SAVEVAR` / `LOADVAR`。
  - `<$MACHINEID>` 为硬件机器码，玩家刚进 `@Login` 时可能暂为 `UNKNOWN`。
- **地图参数顺序**：
  - `MapInfo.txt` 的 `DECHP` / `INCHP` / `DECGAMEGOLD` / `INCGAMEGOLD` / `DECGAMEPOINT` / `INCGAMEPOINT` 括号格式为 **`(间隔秒数/增减点数)`**（前秒后点，切勿写反）。
  - 地图级速度覆盖写法为 `SPEED(文件名.ini)`（文件放在 `Envir\Speed_Def\`）。
- **机器人定时周期**：
  - `#AutoRun NPC` 仅 `SEC`、`MIN`、`HOUR`、`DAY`、`RUNONDAY`、`RUNONWEEK` 生效；**`RUNONHOUR`、`RUNONMIN`、`RUNONSEC` 不生效**。
- **装备、爆率与拾取边界**：
  - 装备穿戴位置共 `0..15`（`15` 号为独立盾牌槽，`StdMode=48`，变量 `<$SHIELD>`）；部分旧检测命令仅支持 `0..13`，使用前请查 `conditions.md`。
  - 物品重叠（`Overlap`）仅对 `StdMode` 为 `0、2、3、31、40、41、42` 生效。
  - `CLOSEFULLPICKUP` 参数**只能填 `0`**，且自动拾取必须同步配置 `AllowAutoPickupItem.txt`。
  - 拾取触发 `@PickUpItem` / `@PickUpItem<Idx>` / `@PickUpItemEx` 中，可将 `SETNEWITEMVALUE` 或 `CHANGEITEMUPGRADECOUNT` 的位置参数写为 **`-1`** 直接修改本次拾取物品。
  - 爆率 `#CHILD` 支持 `RANDOM`（等概率随机 1 件）、`FIRST`（顺序命中首件）与无模式（逐项独立判定）。
  - 神秘套装（`Shape 130~132`）无效果；自定义套装请用 `ItemPack.txt` 且 `Reserved >= 15`（`Reserved < 15` 的祈祷装备会触发死亡删装）。
- **明确不支持的功能（切勿为用户编造脚本）**：
  - 不支持：**内功、经络、心法、连击、首饰盒、神佑、装备打孔镶嵌、MySQL 数据库、独立可视化任务编辑器**。

## 5. 回复与协助规范

- 给出脚本或配置时，优先提供**可直接复制进 `D:\MirServer` 的完整片段**，并注明目标文件路径、GBK 编码要求、重载步骤与游戏内验证方法。
- 如果用户的问题涉及具体命令参数、变量名、地图标志、GM 命令或配置项，优先按 `references/sitemap.md` 拉取对应 `.md` 页面核实后再作答，确保参数顺序与枚举值 100% 准确。
