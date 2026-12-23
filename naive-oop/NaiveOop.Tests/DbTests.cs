using NaiveOop.Db;

namespace NaiveOop.Tests;

/// <summary>
/// 素朴なOOP ＋ DB永続化のテストスイート（18件すべてが実ファイル SQLite にアクセスする）。
/// </summary>
public sealed class DbTests : IDisposable
{
    private readonly string _dbPath = Path.Combine(Path.GetTempPath(), $"naive_sleep_{Guid.NewGuid():N}.db");
    private readonly PersistedSleepRecord _sut;

    public DbTests()
    {
        _sut = new PersistedSleepRecord($"Data Source={_dbPath};Pooling=False");
        _sut.EnsureSchema();
    }

    public void Dispose()
    {
        if (File.Exists(_dbPath))
            File.Delete(_dbPath);
    }

    private static DateTimeOffset Time(string hhmm) =>
        DateTimeOffset.Parse($"2026-12-15T{hhmm}:00+09:00");

    // ① 記録の確定とDB保存：5件（仕様2 ＋ 防御3）
    [Fact]
    public void 記録の確定_仕様_入眠より起床が後なら確定しDB保存される()
    {
        Assert.True(_sut.TryCompleteAndSave(Guid.NewGuid(), Time("13:10"), Time("14:00")));
        Assert.Equal(1, _sut.CountSaved());
    }

    [Fact]
    public void 記録の確定_仕様_同時刻の0分睡眠も確定しDB保存される()
    {
        Assert.True(_sut.TryCompleteAndSave(Guid.NewGuid(), Time("13:10"), Time("13:10")));
        Assert.Equal(1, _sut.CountSaved());
    }

    [Fact]
    public void 記録の確定_防御_Startがnullなら確定できずDB保存されない()
    {
        Assert.False(_sut.TryCompleteAndSave(Guid.NewGuid(), null, Time("14:00")));
        Assert.Equal(0, _sut.CountSaved());
    }

    [Fact]
    public void 記録の確定_防御_Endがnullなら確定できずDB保存されない()
    {
        Assert.False(_sut.TryCompleteAndSave(Guid.NewGuid(), Time("13:10"), null));
        Assert.Equal(0, _sut.CountSaved());
    }

    [Fact]
    public void 記録の確定_防御_時刻逆転なら確定できずDB保存されない()
    {
        Assert.False(_sut.TryCompleteAndSave(Guid.NewGuid(), Time("13:10"), Time("12:00")));
        Assert.Equal(0, _sut.CountSaved());
    }

    // ② 時間の表示：5件（仕様1 ＋ 防御4）
    [Fact]
    public void 時間の表示_仕様_DB上の確定済み記録を時間と分で表示する()
    {
        var id = Guid.NewGuid();
        _sut.TryCompleteAndSave(id, Time("13:10"), Time("14:40"));
        Assert.Equal("1時間30分", _sut.FormatDuration(id));
    }

    [Fact]
    public void 時間の表示_防御_DB上の未完了レコードなら未確定と表示する()
    {
        var id = Guid.NewGuid();
        _sut.SeedRaw(id, Time("13:10"), null, status: SleepStatus.Sleeping);
        Assert.Equal("未確定", _sut.FormatDuration(id));
    }

    [Fact]
    public void 時間の表示_防御_完了状態でStartがnullなら例外で検知する()
    {
        var id = Guid.NewGuid();
        _sut.SeedRaw(id, null, Time("14:40"), status: SleepStatus.Completed);
        Assert.Throws<InvalidOperationException>(() => _sut.FormatDuration(id));
    }

    [Fact]
    public void 時間の表示_防御_完了状態でEndがnullなら例外で検知する()
    {
        var id = Guid.NewGuid();
        _sut.SeedRaw(id, Time("13:10"), null, status: SleepStatus.Completed);
        Assert.Throws<InvalidOperationException>(() => _sut.FormatDuration(id));
    }

    [Fact]
    public void 時間の表示_防御_時刻逆転レコードなら例外で検知する()
    {
        var id = Guid.NewGuid();
        _sut.SeedRaw(id, Time("13:10"), Time("12:00"), status: SleepStatus.Completed);
        Assert.Throws<InvalidOperationException>(() => _sut.FormatDuration(id));
    }

    // ③ 1日の合計集計：4件（仕様1 ＋ 防御3）
    [Fact]
    public void 合計集計_仕様_DB上の完了済み記録を合算する()
    {
        _sut.TryCompleteAndSave(Guid.NewGuid(), Time("13:10"), Time("14:00"));
        _sut.TryCompleteAndSave(Guid.NewGuid(), Time("21:00"), Time("23:10"));
        Assert.Equal(TimeSpan.FromHours(3), _sut.CalculateDailyTotal());
    }

    [Fact]
    public void 合計集計_防御_未完了レコードが混ざっていても除外して合算する()
    {
        _sut.TryCompleteAndSave(Guid.NewGuid(), Time("13:10"), Time("14:00"));
        _sut.SeedRaw(Guid.NewGuid(), Time("19:00"), null, status: SleepStatus.Sleeping);
        Assert.Equal(TimeSpan.FromMinutes(50), _sut.CalculateDailyTotal());
    }

    [Fact]
    public void 合計集計_防御_完了状態で時刻nullの壊れた行があれば例外で検知する()
    {
        _sut.SeedRaw(Guid.NewGuid(), Time("13:10"), null, status: SleepStatus.Completed);
        Assert.Throws<InvalidOperationException>(() => _sut.CalculateDailyTotal());
    }

    [Fact]
    public void 合計集計_防御_時刻逆転レコードが混入していたら例外で検知する()
    {
        _sut.TryCompleteAndSave(Guid.NewGuid(), Time("13:10"), Time("14:00"));
        _sut.SeedRaw(Guid.NewGuid(), Time("15:00"), Time("14:10"), status: SleepStatus.Completed);
        Assert.Throws<InvalidOperationException>(() => _sut.CalculateDailyTotal());
    }

    // ④ 長時間睡眠判定：4件（仕様2 ＋ 防御2）
    [Fact]
    public void 長時間睡眠判定_仕様_4時間未満なら通知しない()
    {
        var id = Guid.NewGuid();
        _sut.TryCompleteAndSave(id, Time("10:00"), Time("13:59"));
        Assert.False(_sut.ShouldNotifyLongSleep(id));
    }

    [Fact]
    public void 長時間睡眠判定_仕様_4時間以上なら通知する()
    {
        var id = Guid.NewGuid();
        _sut.TryCompleteAndSave(id, Time("10:00"), Time("14:00"));
        Assert.True(_sut.ShouldNotifyLongSleep(id));
    }

    [Fact]
    public void 長時間睡眠判定_防御_未完了レコードなら通知しない()
    {
        var id = Guid.NewGuid();
        _sut.SeedRaw(id, Time("10:00"), Time("15:00"), status: SleepStatus.Sleeping);
        Assert.False(_sut.ShouldNotifyLongSleep(id));
    }

    [Fact]
    public void 長時間睡眠判定_防御_時刻逆転レコードなら例外で検知する()
    {
        var id = Guid.NewGuid();
        _sut.SeedRaw(id, Time("14:00"), Time("10:00"), status: SleepStatus.Completed);
        Assert.Throws<InvalidOperationException>(() => _sut.ShouldNotifyLongSleep(id));
    }
}
