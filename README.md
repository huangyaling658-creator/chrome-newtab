# Chrome 新标签页生成器 · Claude Skill

> 对话式生成专属 Chrome 新标签页——你只回答问题，AI 帮你把常用网站做成一个点开即用的仪表盘扩展。

## 这是什么

一个 [Claude Code](https://claude.com/claude-code) Skill。把"手动改代码做 Chrome 扩展"变成"聊几句就生成"：AI 问你平时常用哪些网站，自动产出一个可加载的 Chrome 扩展——**新标签页从此变成「常用网站集中入口 + 时钟 + 搜索」**，不用每次去搜索框找。装好后还能直接在页面里增删链接。

## 怎么用

在 Claude Code 里说一句就触发：

- "做个新标签页"
- "把我常用的网站做成仪表盘"
- "自定义 Chrome 新标签页"

AI 会问你常用网站，然后生成扩展。装载方式：Chrome → 扩展程序 → 打开「开发者模式」→「加载已解压的扩展程序」→ 选生成的文件夹。

## 扩展功能

- 🔗 常用网站宫格入口，点开即达
- 🕐 实时时钟
- 🔍 搜索框
- ➕ 页面内直接增删链接，无需改代码

## 目录结构

```
chrome-newtab/
├── SKILL.md          ← Skill 说明书（AI 读这个）
└── template/         ← 扩展模板
    ├── manifest.json
    ├── newtab.html / newtab.css / newtab.js
    ├── icon128.png
    └── bg.jpg
```

---

由 [Santa](https://github.com/huangyaling658-creator) 一个人 + AI 打造。
