#!/usr/bin/env bash
set -euo pipefail

echo "▶ .NET 11 ソリューションの依存パッケージを復元しています..."
dotnet restore FunctionalDomainModeling.sln

echo "▶ 全プロジェクト（C# 15 / F# 11 / テスト含む）を事前ビルドしています..."
dotnet build FunctionalDomainModeling.sln --no-restore --nologo

echo "▶ 比較ベンチマーク（CompareTests Release）を事前ビルドしています..."
dotnet build -c Release tools/CompareTests/CompareTests.csproj --no-restore --nologo

echo "▶ Node.js / Marp CLI の依存パッケージをインストールしています..."
npm ci

echo "✅ セットアップ完了！起動直後からすべてのデモ・テスト・スライドプレビューを試せます。"
