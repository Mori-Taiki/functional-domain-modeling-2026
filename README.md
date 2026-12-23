# 娘よ、親に向かってなんだそのオプショナル型は

**〜 命題を型で表現し、テストと手続きを減らして問題領域に向き合う方法 〜**

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/Mori-Taiki/functional-domain-modeling-2026?quickstart=1)

テックカンフ 2026 冬 発表用（公開版）リポジトリです。
構造化された日本語ドキュメントから **F# / C# 15 (`closed record` / `union`)** の型定義を決定論的に生成し、**「素朴なオブジェクト指向実装（`naive-oop/`）」と「関数型ドメインモデリング（`functional/`）」でテストの分量と実行速度が実際にどれだけ変わるか**を対称ディレクトリ構成で比較できます。

---

## 発表スライドをすぐ見る

GitHub Pages で公開しているため、ブラウザからそのままアニメーション付きで閲覧できます：

- **Web スライド（GitHub Pages・アニメーション付き）**：https://mori-taiki.github.io/functional-domain-modeling-2026/
- **PDF 版（直接閲覧・ダウンロード）**：https://mori-taiki.github.io/functional-domain-modeling-2026/slides.pdf / [`dist/slides.pdf`](./dist/slides.pdf)
- **HTML 版（リポジトリ内）**：[`dist/slides.html`](./dist/slides.html)
- **Markdown ソース**：[`slides/deck.md`](./slides/deck.md)

---

## GitHub Codespaces ですぐ試す

上の **Open in GitHub Codespaces** ボタン（または GitHub の `Code` → `Codespaces` → `Create codespace on main`）から起動すると、**.NET 11 SDK（C# 15 / F# 11）・Node.js 22・Marp CLI の導入から全プロジェクトの事前ビルドまで自動で完了**します。

起動直後にターミナル（またはコマンドパレットの `Tasks: Run Task`）から次の 3 つをそのまま試せます：

1. **オブジェクト指向 vs 関数型ドメインモデルの実測比較を実行する**
   ```bash
   npm run compare
   ```
   テスト件数（18件 vs 7件）・SLOC・防御分岐数・実 SQLite 実行速度の比較レポートが出力されます。

2. **日本語仕様 → C# 15 型生成 ＆ `closed record` 網羅性検査 (`CS8509`) を体験する**
   [`spec-to-types/CSharpCliDemo/sleep-spec.txt`](./spec-to-types/CSharpCliDemo/sleep-spec.txt) の `睡眠記録：` に `- 起床のみ記録（起床時刻）` を 1 行追加して次を実行します。
   ```bash
   npm run demo:cli
   ```
   [`DemoWorkflow.cs`](./spec-to-types/CSharpCliDemo/DemoWorkflow.cs) の `switch` 未対応箇所だけが `CS8509` コンパイルエラーになり、下流の `睡眠時間を表示する(記録完了)` は無傷のまま守られることを確認できます。
   試した後に初期状態へ戻す場合：
   ```bash
   npm run demo:reset
   ```

3. **Marp スライドをプレビューする**
   ```bash
   npm run slides:serve
   ```
   ポート `8080` が自動転送されるので、通知からブラウザで [`slides/deck.md`](./slides/deck.md) を閲覧できます（エディタ上で `slides/deck.md` を開いて Marp プレビュー拡張を使うこともできます）。

---

## どこを見比べればよいか（1対1 対応ガイド）

| 比較したい観点 | 素朴なオブジェクト指向（`naive-oop/`） | 関数型ドメインモデリング（`functional/`） |
| --- | --- | --- |
| **① ドメイン本体（I/Oなし）** | [`naive-oop/NaiveOop/SleepRecord.cs`](./naive-oop/NaiveOop/SleepRecord.cs)<br>（1クラスに状態と4メソッドを凝集・防御分岐10箇所） | [`functional/Functional.Core/`](./functional/Functional.Core/)<br>（[`DomainTypes.cs`](./functional/Functional.Core/DomainTypes.cs)・[`記録完了.cs`](./functional/Functional.Core/%E8%A8%98%E9%8C%B2%E5%AE%8C%E4%BA%86.cs)・[`睡眠ワークフロー.cs`](./functional/Functional.Core/%E7%9D%A1%E7%9C%A0%E3%83%AF%E3%83%BC%E3%82%AF%E3%83%95%E3%83%AD%E3%83%BC.cs)：防御分岐は入口1箇所のみ） |
| **② 単体テスト（I/Oなし）** | [`naive-oop/NaiveOop.Tests/InMemoryTests.cs`](./naive-oop/NaiveOop.Tests/InMemoryTests.cs)<br>（**18件 / 131行 SLOC**：仕様6 ＋ 防御12） | [`functional/Functional.Tests/InMemoryCoreTests.cs`](./functional/Functional.Tests/InMemoryCoreTests.cs)<br>（**7件 / 55行 SLOC**：仕様6 ＋ 防御1） |
| **③ DB保存（SQLite永続化）** | [`naive-oop/NaiveOop.Db/PersistedSleepRecord.cs`](./naive-oop/NaiveOop.Db/PersistedSleepRecord.cs)<br>（業務操作とDB読み書きが一体化） | [`functional/Functional.Shell/SleepRecordShell.cs`](./functional/Functional.Shell/SleepRecordShell.cs)<br>（検証済み `記録完了` のみを保存・取得する薄い Imperative Shell） |
| **④ DB込みテストスイート** | [`naive-oop/NaiveOop.Tests/DbTests.cs`](./naive-oop/NaiveOop.Tests/DbTests.cs)<br>（**実DB 18件 / ~650〜750ms**：全パターン×実DB） | `InMemoryCoreTests.cs`（**純粋7件**）＋ [`ShellDbTests.cs`](./functional/Functional.Tests/ShellDbTests.cs)（**実DB 2件**）<br>（**計9件 / ~70〜80ms**：約9倍高速） |

---

## ディレクトリ構成

```text
.
├── naive-oop/                              # 【比較①】素朴なオブジェクト指向実装
│   ├── NaiveOop/                           #   ドメイン本体（SleepRecord.cs）
│   ├── NaiveOop.Db/                        #   DB永続化（PersistedSleepRecord.cs）
│   └── NaiveOop.Tests/                     #   テスト（InMemoryTests.cs [18件] / DbTests.cs [実DB 18件]）
│
├── functional/                             # 【比較②】関数型ドメインモデリング（C# 15）
│   ├── Functional.Core/                    #   純粋ドメイン層（I/O参照ゼロ：記録完了.cs / 睡眠ワークフロー.cs 等）
│   ├── Functional.Shell/                   #   DB永続化シェル（SleepRecordShell.cs）
│   └── Functional.Tests/                   #   テスト（InMemoryCoreTests.cs [7件] / ShellDbTests.cs [実DB 2件]）
│
├── spec-to-types/                          # 【ライブデモ】構造化日本語仕様 → 型定義の決定論的変換
│   ├── sleep-spec.txt                      #   変換元の日本語仕様テキスト
│   ├── SpecToTypes/                        #   制限日本語文法 → F# / C# 15 変換CLI
│   ├── CSharpCliDemo/                      #   C# 15 CLI生成デモ（sleep-spec.txt / DemoWorkflow.cs）
│   ├── FSharpDemo/                         #   機械的に出力された F# 型定義（GeneratedTypes.fs）
│   └── SpecToTypes.Tests/                  #   決定論的変換の検証テスト
│
├── tools/
│   └── CompareTests/                       # コード分量（SLOC・防御分岐）＆ 実SQLite実行速度の計測CLI
├── docs/
│   ├── domain-model-ja.md                  # 日本語仕様 ⇄ F# / C# 15 の決定論的変換ルール解説
│   └── test-comparison.md                  # 『単体テストの考え方/使い方』4つの柱・分量・速度の実測レポート
├── slides/
│   ├── deck.md                             # Marp スライド本体
│   └── themes/conf-theme.css               # カスタムテーマ
└── dist/
    ├── slides.pdf                          # ビルド済みスライド（PDF版・GitHub上で直接閲覧可）
    └── slides.html                         # ビルド済みスライド（アニメーション付きHTML版）
```

---

## 実測ハイライト（`npm run compare`）

| 計測指標 | 素朴なオブジェクト指向（`naive-oop/`） | 関数型ドメインモデル（`functional/`） | 実差分（削減率 / 速度比） |
| --- | ---: | ---: | ---: |
| **単体テスト件数** | **18件**（仕様6 ＋ **防御12**） | **7件**（仕様6 ＋ **防御1**） | **-11件（防御 -91.7%）** |
| **単体テスト実効行数 (SLOC)** | **131 行** | **55 行** | **-76 行 (-58.0%)** |
| **4機能の本体実装 SLOC** | **51 行** | **34 行** | **-17 行 (-33.3%)** |
| **本体内の防御分岐 (`if` ガード) 数** | **10 箇所** | **1 箇所** | **-9 箇所 (-90.0%)** |
| **DB保存ありスイート実行時間（実SQLite）** | **~650〜760 ms（実DB 18件）** | **~70〜78 ms（純粋7＋実DB 2件）** | **約9〜10倍高速 (-89%)** |
| └ 仕様変更時の日常ループ実行時間 | ~650〜760 ms（DB切り離し不可） | **~0.01 ms（Core 7件のみ）** | **モック不要で超高速** |

詳細は [`docs/test-comparison.md`](./docs/test-comparison.md) を参照してください。

---

## 実行コマンド（Codespaces なら導入済み / ローカルは要 .NET 11 SDK・Node.js 22）

```bash
# 1. コード分量と実ファイルSQLite実行速度の実測レポートを表示
npm run compare

# 2. 単体テスト（I/Oなし：18件 vs 7件）・DB込みテスト・全体テストを実行
npm run test:naive
npm run test:functional
npm run test:db:naive
npm run test:db:functional
npm test

# 3. 構造化日本語仕様から F# / C# 15 の型定義を決定論的に生成＆ライブデモを実行
npm run spec:generate
npm run demo:cli
npm run demo:reset

# 4. Marp スライドのビルド・プレビュー
npm run slides:html
npm run slides:serve
npm run slides:pdf
```
