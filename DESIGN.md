---
version: alpha
name: Astro Starter
description: 公司前台範本。只寫品牌色；中性色、字級、圓角與元件規矩全部沿用 cs-standards 設計標準。開新站時把 primary 換成客戶品牌色。
colors:
  primary: "#c800de"
  on-primary: "#ffffff"
  primary-hover: "#a800b7"
typography:
  body:
    fontFamily: Noto Sans TC
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
---

## Overview

沿用 cs-standards 設計標準 `@node_modules/cs-standards/design/DESIGN.md`，以下只寫本專案不同的地方。

範本本身沒有品牌個性；開新站時先在這裡寫一句「像…一樣」的參考物，再換品牌色。

## Colors

- **primary** 是 Tailwind `fuchsia-600`（`#c800de`），hover 用 `fuchsia-700`（`#a800b7`）。
- 定義在 `src/styles/index.css` 的 `@theme`：色階 `--color-primary-50`～`950` 指向品牌色，`--color-primary` 指 600；
  中性色 `foreground`、`muted-foreground`、`placeholder`、`border`、`input`、`secondary`、`destructive` 的值同設計標準。
- typography 只是讓 lint 有字級可讀，值同設計標準（`--font-sans` 的 Noto Sans TC）；客戶站換字型時一起改。
- 換品牌色只改 `--color-primary-*` 色階與這裡的 hex，改完跑 `npx @google/design.md lint DESIGN.md`；白字對 primary 要 ≥ 4.5:1，不夠就把 `--color-primary` 改指更深一階。
