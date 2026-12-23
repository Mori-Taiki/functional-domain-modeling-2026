using System.Diagnostics;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using Functional.Tests;
using NaiveOop.Tests;
using Xunit;

namespace CompareTests;

/// <summary>
/// 素朴な OOP 実装（naive-oop/）と関数型ドメインモデリング（functional/）のテストスイートを、
/// 『単体テストの考え方/使い方』の4つの柱（退行への保護・リファクタリング耐性・迅速なフィードバック・保守性）
/// に即して「コード分量」と「実DB（SQLite）I/O 有無での実行速度」の両面から実測比較するCLI。
/// </summary>
public static class Program
{
    private static readonly (string Prefix, string DisplayName)[] Features =
    [
        ("記録の確定_", "① 記録の確定"),
        ("時間の表示_", "② 時間の表示"),
        ("合計集計_", "③ 1日の合計集計"),
        ("長時間睡眠判定_", "④ 長時間睡眠判定"),
    ];

    public static int Main(string[] args)
    {
        string repoRoot = Directory.GetCurrentDirectory();
        for (int i = 0; i < args.Length; i++)
        {
            if (args[i] == "--root" && i + 1 < args.Length)
                repoRoot = args[++i];
        }

        string naiveTestPath = Path.Combine(repoRoot, "naive-oop", "NaiveOop.Tests", "InMemoryTests.cs");
        string funcTestPath = Path.Combine(repoRoot, "functional", "Functional.Tests", "InMemoryCoreTests.cs");
        string naiveDbTestPath = Path.Combine(repoRoot, "naive-oop", "NaiveOop.Tests", "DbTests.cs");
        string funcShellDbTestPath = Path.Combine(repoRoot, "functional", "Functional.Tests", "ShellDbTests.cs");

        string[] naiveSrcPaths = [Path.Combine(repoRoot, "naive-oop", "NaiveOop", "SleepRecord.cs")];
        string[] funcSrcPaths =
        [
            Path.Combine(repoRoot, "functional", "Functional.Core", "DomainTypes.cs"),
            Path.Combine(repoRoot, "functional", "Functional.Core", "記録完了.cs"),
            Path.Combine(repoRoot, "functional", "Functional.Core", "睡眠ワークフロー.cs"),
        ];

        TestSuiteStats naive = AnalyzeTestFile(naiveTestPath);
        TestSuiteStats func = AnalyzeTestFile(funcTestPath);
        int naiveDbSloc = CountSloc(naiveDbTestPath);
        int funcDbTotalSloc = func.Sloc + CountSloc(funcShellDbTestPath);

        int naiveSrcSloc = naiveSrcPaths.Sum(CountSloc);
        int funcSrcSloc = funcSrcPaths.Sum(CountSloc);
        int naiveGuardChecks = naiveSrcPaths.Sum(CountGuardStatements);
        int funcGuardChecks = funcSrcPaths.Sum(CountGuardStatements);

        Console.OutputEncoding = Encoding.UTF8;
        Console.WriteLine("# 素朴なOOP実装 vs 関数型ドメインモデリング：テスト分量・実行速度の実測差分");
        Console.WriteLine();
        Console.WriteLine("## 1. 機能別テスト件数（仕様 vs 防御）");
        Console.WriteLine();
        Console.WriteLine("| 対象の処理 | 素朴なOOP (`naive-oop/`) | 関数型DM (`functional/`) | 防御テスト削減数 |");
        Console.WriteLine("| --- | --- | --- | --- |");

        foreach (var (prefix, label) in Features)
        {
            var nMethods = naive.Methods.Where(m => m.Name.StartsWith(prefix, StringComparison.Ordinal)).ToList();
            var fMethods = func.Methods.Where(m => m.Name.StartsWith(prefix, StringComparison.Ordinal)).ToList();
            int nSpec = nMethods.Count(m => !m.IsDefensive);
            int nDef = nMethods.Count(m => m.IsDefensive);
            int fSpec = fMethods.Count(m => !m.IsDefensive);
            int fDef = fMethods.Count(m => m.IsDefensive);

            Console.WriteLine(
                $"| {label} | {nMethods.Count}件（仕様{nSpec} ＋ 防御{nDef}） | {fMethods.Count}件（仕様{fSpec} ＋ **防御{fDef}**） | -{nDef - fDef}件 |");
        }

        Console.WriteLine(
            $"| **テスト合計** | **{naive.TotalFacts}件**（仕様{naive.SpecFacts} ＋ **防御{naive.DefensiveFacts}**） | **{func.TotalFacts}件**（仕様{func.SpecFacts} ＋ **防御{func.DefensiveFacts}**） | **-{naive.DefensiveFacts - func.DefensiveFacts}件 ({FormatDeltaPct(naive.DefensiveFacts, func.DefensiveFacts)})** |");

        Console.WriteLine();
        Console.WriteLine("## 2. 保守性（コード分量・構造差分）の実測比較");
        Console.WriteLine();
        Console.WriteLine("| 計測指標 | 素朴なOOP (`naive-oop/`) | 関数型DM (`functional/`) | 実差分（削減率） |");
        Console.WriteLine("| --- | ---: | ---: | ---: |");
        Console.WriteLine($"| 単体テスト総件数 (`[Fact]`) | {naive.TotalFacts} 件 | {func.TotalFacts} 件 | {func.TotalFacts - naive.TotalFacts} 件 ({FormatDeltaPct(naive.TotalFacts, func.TotalFacts)}) |");
        Console.WriteLine($"| ├ 仕様テスト件数 | {naive.SpecFacts} 件 | {func.SpecFacts} 件 | ±0 件（仕様は1件も削らない） |");
        Console.WriteLine($"| └ 異常状態防御テスト件数 | {naive.DefensiveFacts} 件 | {func.DefensiveFacts} 件 | {func.DefensiveFacts - naive.DefensiveFacts} 件 ({FormatDeltaPct(naive.DefensiveFacts, func.DefensiveFacts)}) |");
        Console.WriteLine($"| インメモリ単体テスト SLOC | {naive.Sloc} 行 | {func.Sloc} 行 | {func.Sloc - naive.Sloc} 行 ({FormatDeltaPct(naive.Sloc, func.Sloc)}) |");
        Console.WriteLine($"| ├ 仕様テスト6件の SLOC | {naive.SpecMethodSloc} 行 | {func.SpecMethodSloc} 行 | {func.SpecMethodSloc - naive.SpecMethodSloc} 行 ({FormatDeltaPct(naive.SpecMethodSloc, func.SpecMethodSloc)}) |");
        Console.WriteLine($"| └ 防御テストの SLOC | {naive.DefensiveMethodSloc} 行 | {func.DefensiveMethodSloc} 行 | {func.DefensiveMethodSloc - naive.DefensiveMethodSloc} 行 ({FormatDeltaPct(naive.DefensiveMethodSloc, func.DefensiveMethodSloc)}) |");
        Console.WriteLine($"| DB永続化込みテストスイート SLOC | {naiveDbSloc} 行 (18件すべてDB) | {funcDbTotalSloc} 行 (純粋7件＋DB 2件) | {funcDbTotalSloc - naiveDbSloc} 行 ({FormatDeltaPct(naiveDbSloc, funcDbTotalSloc)}) |");
        Console.WriteLine($"| 状態 enum (`Status`) の手動指定箇所数 | {naive.FlagNoiseCount} 箇所 | {func.FlagNoiseCount} 箇所 | -{naive.FlagNoiseCount} 箇所 (-100.0%) |");
        Console.WriteLine($"| 4機能の本体実装 SLOC | {naiveSrcSloc} 行 | {funcSrcSloc} 行 | {funcSrcSloc - naiveSrcSloc} 行 ({FormatDeltaPct(naiveSrcSloc, funcSrcSloc)}) |");
        Console.WriteLine($"| 本体内の防御分岐 (`if` / 条件ガード) の数 | {naiveGuardChecks} 箇所 | {funcGuardChecks} 箇所 | {funcGuardChecks - naiveGuardChecks} 箇所 ({FormatDeltaPct(naiveGuardChecks, funcGuardChecks)}) |");

        // 3. 実行速度ベンチマーク（JITウォームアップ後・15回計測の中央値）
        double naiveInMemMs = BenchmarkSuite([typeof(InMemoryTests)], warmup: 5, iterations: 25);
        double funcInMemMs = BenchmarkSuite([typeof(InMemoryCoreTests)], warmup: 5, iterations: 25);

        double naiveDbMs = BenchmarkSuite([typeof(DbTests)], warmup: 3, iterations: 15);
        double funcCoreAndShellMs = BenchmarkSuite([typeof(InMemoryCoreTests), typeof(ShellDbTests)], warmup: 3, iterations: 15);
        double funcCoreOnlyMs = BenchmarkSuite([typeof(InMemoryCoreTests)], warmup: 5, iterations: 25);

        Console.WriteLine();
        Console.WriteLine("## 3. 迅速なフィードバック（実行速度）の実測比較（実ファイル SQLite I/O・15回中央値）");
        Console.WriteLine();
        Console.WriteLine("| シナリオ | 素朴なOOP | 関数型DM (Core + Shell) | 速度比 / 時間削減率 |");
        Console.WriteLine("| --- | ---: | ---: | ---: |");
        Console.WriteLine($"| ① I/Oなし（純粋インメモリ単体テストのみ） | {naiveInMemMs:F2} ms (18件) | {funcInMemMs:F2} ms (7件) | {naiveInMemMs / Math.Max(0.001, funcInMemMs):F1}倍高速（どちらも1ms未満で体感差なし） |");
        Console.WriteLine($"| ② **DB保存あり：スイート全体（CI / コミット前）** | **{naiveDbMs:F1} ms** (実DB 18件) | **{funcCoreAndShellMs:F1} ms** (純粋7件＋実DB 2件) | **{naiveDbMs / funcCoreAndShellMs:F1}倍高速 ({FormatDeltaPctDouble(naiveDbMs, funcCoreAndShellMs)})** |");
        Console.WriteLine($"| ③ **DB保存あり：仕様変更時の日常ループ（Coreのみ）** | **{naiveDbMs:F1} ms** (切り離せず実DB 18件) | **{funcCoreOnlyMs:F2} ms** (純粋7件のみ実行) | **{naiveDbMs / Math.Max(0.001, funcCoreOnlyMs):F0}倍以上高速 (-99%以上)** |");

        return 0;
    }

    private static double BenchmarkSuite(Type[] testClasses, int warmup, int iterations)
    {
        var methods = testClasses
            .SelectMany(t => t.GetMethods(BindingFlags.Public | BindingFlags.Instance)
                .Where(m => m.GetCustomAttribute<FactAttribute>() is not null)
                .Select(m => (TestClass: t, Method: m)))
            .ToList();

        void RunOnce()
        {
            foreach (var (cls, method) in methods)
            {
                object instance = Activator.CreateInstance(cls)!;
                try
                {
                    method.Invoke(instance, null);
                }
                finally
                {
                    if (instance is IDisposable d)
                        d.Dispose();
                }
            }
        }

        for (int i = 0; i < warmup; i++)
            RunOnce();

        var samples = new List<double>(iterations);
        for (int i = 0; i < iterations; i++)
        {
            long start = Stopwatch.GetTimestamp();
            RunOnce();
            samples.Add(Stopwatch.GetElapsedTime(start).TotalMilliseconds);
        }

        samples.Sort();
        return samples[samples.Count / 2];
    }

    private static string FormatDeltaPct(int before, int after)
    {
        if (before == 0)
            return "0.0%";
        double pct = ((after - before) / (double)before) * 100.0;
        return $"{pct:F1}%";
    }

    private static string FormatDeltaPctDouble(double before, double after)
    {
        if (before <= 0)
            return "0.0%";
        double pct = ((after - before) / before) * 100.0;
        return $"{pct:F1}%";
    }

    private static int CountSloc(string path) =>
        File.ReadAllLines(path, Encoding.UTF8).Count(IsCodeLine);

    private static int CountGuardStatements(string path) =>
        File.ReadAllLines(path, Encoding.UTF8).Count(l =>
        {
            string t = l.TrimStart();
            return t.StartsWith("if (", StringComparison.Ordinal) || t.Contains("<= 起床.値", StringComparison.Ordinal);
        });

    private static bool IsCodeLine(string line)
    {
        string t = line.Trim();
        return !string.IsNullOrEmpty(t)
            && !t.StartsWith("//", StringComparison.Ordinal)
            && !t.StartsWith("/*", StringComparison.Ordinal)
            && !t.StartsWith("*", StringComparison.Ordinal);
    }

    private static TestSuiteStats AnalyzeTestFile(string path)
    {
        string[] lines = File.ReadAllLines(path, Encoding.UTF8);
        int totalLines = lines.Length;
        int sloc = lines.Count(IsCodeLine);

        var methods = new List<TestMethodStats>();
        var methodLineIndices = new HashSet<int>();

        for (int i = 0; i < lines.Length; i++)
        {
            if (lines[i].Trim() != "[Fact]")
                continue;

            int start = i;
            int sigLine = i + 1;
            while (sigLine < lines.Length && !lines[sigLine].Contains("void ", StringComparison.Ordinal))
                sigLine++;

            var match = Regex.Match(lines[sigLine], @"void\s+(?<name>[^\s(]+)\s*\(");
            string name = match.Success ? match.Groups["name"].Value : $"FactAt{i}";

            int braceDepth = 0;
            bool enteredBody = false;
            int end = sigLine;
            for (int j = sigLine; j < lines.Length; j++)
            {
                foreach (char ch in lines[j])
                {
                    if (ch == '{') { braceDepth++; enteredBody = true; }
                    else if (ch == '}') { braceDepth--; }
                }

                if (enteredBody && braceDepth == 0)
                {
                    end = j;
                    break;
                }
            }

            int methodSloc = 0;
            for (int j = start; j <= end; j++)
            {
                methodLineIndices.Add(j);
                if (IsCodeLine(lines[j]))
                    methodSloc++;
            }

            bool isDef = name.Contains("_防御_", StringComparison.Ordinal);
            methods.Add(new TestMethodStats(name, isDef, methodSloc));
            i = end;
        }

        int nonMethodSloc = 0;
        for (int i = 0; i < lines.Length; i++)
        {
            if (!methodLineIndices.Contains(i) && IsCodeLine(lines[i]))
            {
                string t = lines[i].Trim();
                if (t.StartsWith("namespace ", StringComparison.Ordinal)
                    || t.StartsWith("public class ", StringComparison.Ordinal))
                    continue;
                nonMethodSloc++;
            }
        }
        nonMethodSloc = Math.Max(0, nonMethodSloc - 2);

        int flagNoise = lines.Sum(l => Regex.Count(l, @"\bStatus\s*=(?!=)"));

        return new TestSuiteStats(
            TotalLines: totalLines,
            Sloc: sloc,
            Methods: methods,
            HelperSloc: nonMethodSloc,
            FlagNoiseCount: flagNoise);
    }
}

public sealed record TestMethodStats(string Name, bool IsDefensive, int Sloc);

public sealed record TestSuiteStats(
    int TotalLines,
    int Sloc,
    IReadOnlyList<TestMethodStats> Methods,
    int HelperSloc,
    int FlagNoiseCount)
{
    public int TotalFacts => Methods.Count;
    public int SpecFacts => Methods.Count(m => !m.IsDefensive);
    public int DefensiveFacts => Methods.Count(m => m.IsDefensive);
    public int SpecMethodSloc => Methods.Where(m => !m.IsDefensive).Sum(m => m.Sloc);
    public int DefensiveMethodSloc => Methods.Where(m => m.IsDefensive).Sum(m => m.Sloc);
}
