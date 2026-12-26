# Operit Claude Code 角色卡扩展

把 [dsh-claude-preset](https://github.com/killher1/dsh-claude-preset) 的 Claude Code 英文编程预设移植为 Operit2 的 Character Cards 角色卡扩展。

## 功能

- **行为系统提示词**：创建原生 `Claude Code` 角色卡，英文行为设定写入角色卡自身的 `characterSetting`，随角色卡配置生效。
- **工具描述增强**：为已有工具说明追加 Claude Code 用法；不新增或启用工具，不改变参数、权限和执行器。
- **Plan Mode 增强**：为官方计划模式补充五段式方案结构，沿用官方只读限制、提问、审批与实施入口。
- **设置页与聊天快捷开关**：独立控制两项增强，可在单聊输入菜单切换本角色卡。

## 安装

1. 从 [Releases](https://github.com/kaka100330/operit-claude-code-preset/releases) 下载 `local.dsh_claude_preset-1.0.2.toolpkg`。
2. 在 Operit2 的插件管理中导入并启用。
3. 依赖 `com.operit.character_cards`（Character Cards 角色卡）≥ `0.2.15` 已启用；启用本扩展后会自动创建预设角色卡。
4. 使用 Plan Mode 增强还需启用官方 `com.operit.plan_mode_bundle`。

注意：官方 `com.operit.coding_suite` 会暂停角色卡及依赖它的插件，请在角色卡可用的空间中使用。ToolPkg API 版本：`2.0.1`；包 ID：`local.dsh_claude_preset`。

## 版本

完整记录见 [CHANGELOG.md](CHANGELOG.md)。

| 版本 | 说明 |
|---|---|
| 1.0.2 | 启用时自动建卡；跨版本更新覆盖原卡的角色设定、头像和描述并保留角色 ID、记忆、模型配置及聊天绑定；重新启用时补建已删除的预设 |
| 1.0.1 | 增加角色卡头像，内置本地资源 |
| 1.0.0 | 首个版本：行为提示词、工具描述增强、Plan Mode 增强、设置页与聊天快捷开关 |

## 仓库结构

```text
local.dsh_claude_preset/   ToolPkg 源码与编译产物
  src/                     TypeScript 源码
  dist/                    CommonJS 编译产物
  resources/               包 LOGO 与角色卡头像
  manifest.json / package.json / tsconfig.json / bundle.py
types/v201/                Operit2 ToolPkg 2.0.1 类型声明（来自 PackageBuilder）
artifacts/                 已打包的 .toolpkg 成品
落地方案.md                 需求、实现方案与兼容边界
验收文档.md                 交给目标环境 Agent 的验收单
```

## 构建

需要 Node.js 与 Python 3。

```powershell
cd local.dsh_claude_preset
npm install --ignore-scripts
npm run bundle
```

产物：`artifacts/local.dsh_claude_preset-<version>.toolpkg`。

## 许可

[MIT](local.dsh_claude_preset/LICENSE)。英文行为、工具引导与规划文本改编自 [killher1/dsh-claude-preset v1.0.4](https://github.com/killher1/dsh-claude-preset/tree/a2cf12e7eae3cc373b2540595808d7ef8292911e)。
