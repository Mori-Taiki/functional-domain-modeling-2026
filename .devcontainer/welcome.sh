#!/usr/bin/env bash
set -euo pipefail

DOTNET_VER="$(dotnet --version 2>/dev/null || echo 'N/A')"
NODE_VER="$(node -v 2>/dev/null || echo 'N/A')"

cat <<EOF

========================================================================
  functional-domain-modeling-2026 — Codespaces Ready!
  (.NET SDK: ${DOTNET_VER} / Node.js: ${NODE_VER})
========================================================================

起動直後から以下のコマンドで全デモ・比較を試せます（VS Code の「タスクの実行」からも可）：

  1. 素朴なOOP vs 関数型DM の分量・実SQLite速度を実測比較
     \$ npm run compare

  2. 日本語仕様 → C# 15 型生成 & closed record 網羅性検査 (CS8509) を体験
     \$ npm run demo:cli        # CLI生成デモ（sleep-spec.txt に1行足して再実行）
     \$ npm run demo:reset      # デモ用ファイルの変更を初期状態に戻す

  3. テストを実行（単体テスト 18件 vs 7件 / 全テスト）
     \$ npm run test:naive
     \$ npm run test:functional
     \$ npm test

  4. Marp スライドをブラウザでプレビュー（ポート 8080 自動転送）
     \$ npm run slides:serve

詳細は自動で開いている README.md をご覧ください。
========================================================================

EOF
