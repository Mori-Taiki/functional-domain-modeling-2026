using Functional.Shell;

namespace Functional.Tests;

/// <summary>
/// Imperative Shell の実ファイル SQLite 統合テスト（2件のみ）。
/// 業務分岐はすべて InMemoryCoreTests（7件・I/Oゼロ）で証明済みのため、
/// 実 DB に対しては「保存して読み出せること」と「エラー時に保存されないこと」の往復配線だけを検証する。
/// </summary>
public sealed class ShellDbTests : IDisposable
{
    private readonly string _dbPath = Path.Combine(Path.GetTempPath(), $"func_sleep_{Guid.NewGuid():N}.db");
    private readonly SleepRecordShell _shell;

    public ShellDbTests()
    {
        _shell = new SleepRecordShell($"Data Source={_dbPath};Pooling=False");
        _shell.EnsureSchema();
    }

    public void Dispose()
    {
        if (File.Exists(_dbPath))
            File.Delete(_dbPath);
    }

    private static 入眠時刻 入眠(string hhmm) =>
        new(DateTimeOffset.Parse($"2026-12-15T{hhmm}:00+09:00"));

    private static 起床時刻 起床(string hhmm) =>
        new(DateTimeOffset.Parse($"2026-12-15T{hhmm}:00+09:00"));

    [Fact]
    public void Shell1_統合_確定した記録完了をDB保存し読み出して後続ワークフローへ渡せる()
    {
        _shell.RecordAndSave(Guid.NewGuid(), 入眠("13:10"), 起床("14:00"));
        _shell.RecordAndSave(Guid.NewGuid(), 入眠("19:00"), 起床("23:10"));

        IReadOnlyList<記録完了> loaded = _shell.LoadAllVerified();

        Assert.Equal(2, loaded.Count);
        Assert.Equal("0時間50分", 睡眠ワークフロー.睡眠時間を表示する(loaded[0]));
        Assert.Equal(TimeSpan.FromHours(5), 睡眠ワークフロー.合計睡眠時間を集計する(loaded));
        Assert.True(睡眠ワークフロー.長時間睡眠か判定する(loaded[1]));
    }

    [Fact]
    public void Shell2_統合_時刻逆転時はDBに保存されず時刻逆転が返る()
    {
        var result = _shell.RecordAndSave(Guid.NewGuid(), 入眠("13:10"), 起床("12:00"));

        Assert.IsType<時刻逆転>(result.Value);
        Assert.Equal(0, _shell.CountSaved());
    }
}
