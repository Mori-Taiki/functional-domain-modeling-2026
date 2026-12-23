namespace NaiveOop.Tests;

public class InMemoryTests
{
    private static DateTimeOffset Time(string hhmm) =>
        DateTimeOffset.Parse($"2026-12-15T{hhmm}:00+09:00");

    // =====================================================================
    // ① 記録の確定：5件（仕様2 ＋ 防御3）
    // =====================================================================

    [Fact]
    public void 記録の確定_仕様_入眠より起床が後なら確定できる()
    {
        var record = new SleepRecord { Status = SleepStatus.Sleeping, Start = Time("13:10"), End = Time("14:00") };

        Assert.True(record.TryComplete());
        Assert.Equal(SleepStatus.Completed, record.Status);
    }

    [Fact]
    public void 記録の確定_仕様_入眠と起床が同時刻の0分睡眠も確定できる()
    {
        var record = new SleepRecord { Status = SleepStatus.Sleeping, Start = Time("13:10"), End = Time("13:10") };

        Assert.True(record.TryComplete());
        Assert.Equal(SleepStatus.Completed, record.Status);
    }

    [Fact]
    public void 記録の確定_防御_入眠時刻がnullなら確定できない()
    {
        var record = new SleepRecord { Status = SleepStatus.Sleeping, Start = null, End = Time("14:00") };

        Assert.False(record.TryComplete());
        Assert.NotEqual(SleepStatus.Completed, record.Status);
    }

    [Fact]
    public void 記録の確定_防御_起床時刻がnullなら確定できない()
    {
        var record = new SleepRecord { Status = SleepStatus.Sleeping, Start = Time("13:10"), End = null };

        Assert.False(record.TryComplete());
        Assert.NotEqual(SleepStatus.Completed, record.Status);
    }

    [Fact]
    public void 記録の確定_防御_入眠より起床が前の時刻逆転なら確定できない()
    {
        var record = new SleepRecord { Status = SleepStatus.Sleeping, Start = Time("13:10"), End = Time("12:00") };

        Assert.False(record.TryComplete());
        Assert.NotEqual(SleepStatus.Completed, record.Status);
    }

    // =====================================================================
    // ② 時間の表示：5件（仕様1 ＋ 防御4）
    // =====================================================================

    [Fact]
    public void 時間の表示_仕様_確定済み記録の睡眠時間を時間と分で表示する()
    {
        var record = new SleepRecord { Start = Time("13:10"), End = Time("14:40"), Status = SleepStatus.Completed };

        Assert.Equal("1時間30分", record.FormatDuration());
    }

    [Fact]
    public void 時間の表示_防御_未完了状態なら未確定と表示する()
    {
        var record = new SleepRecord { Start = Time("13:10"), End = null, Status = SleepStatus.Sleeping };

        Assert.Equal("未確定", record.FormatDuration());
    }

    [Fact]
    public void 時間の表示_防御_完了状態なのにStartがnullなら例外で検知する()
    {
        var record = new SleepRecord { Start = null, End = Time("14:40"), Status = SleepStatus.Completed };

        Assert.Throws<InvalidOperationException>(() => record.FormatDuration());
    }

    [Fact]
    public void 時間の表示_防御_完了状態なのにEndがnullなら例外で検知する()
    {
        var record = new SleepRecord { Start = Time("13:10"), End = null, Status = SleepStatus.Completed };

        Assert.Throws<InvalidOperationException>(() => record.FormatDuration());
    }

    [Fact]
    public void 時間の表示_防御_時刻が逆転した状態ならマイナス表示せず例外で検知する()
    {
        var record = new SleepRecord { Start = Time("13:10"), End = Time("12:00"), Status = SleepStatus.Completed };

        Assert.Throws<InvalidOperationException>(() => record.FormatDuration());
    }

    // =====================================================================
    // ③ 1日の合計集計：4件（仕様1 ＋ 防御3）
    // =====================================================================

    [Fact]
    public void 合計集計_仕様_完了済み記録の睡眠時間を合算する()
    {
        SleepRecord[] records =
        [
            new() { Start = Time("13:10"), End = Time("14:00"), Status = SleepStatus.Completed },
            new() { Start = Time("21:00"), End = Time("23:10"), Status = SleepStatus.Completed },
        ];

        Assert.Equal(TimeSpan.FromHours(3), SleepRecord.CalculateDailyTotal(records));
    }

    [Fact]
    public void 合計集計_防御_未完了の記録が混ざっていても集計から除外する()
    {
        SleepRecord[] records =
        [
            new() { Start = Time("13:10"), End = Time("14:00"), Status = SleepStatus.Completed },
            new() { Start = Time("19:00"), End = null, Status = SleepStatus.Sleeping },
        ];

        Assert.Equal(TimeSpan.FromMinutes(50), SleepRecord.CalculateDailyTotal(records));
    }

    [Fact]
    public void 合計集計_防御_完了状態で時刻がnullの壊れた記録があれば例外で検知する()
    {
        SleepRecord[] records = [new() { Start = Time("13:10"), End = null, Status = SleepStatus.Completed }];

        Assert.Throws<InvalidOperationException>(() => SleepRecord.CalculateDailyTotal(records));
    }

    [Fact]
    public void 合計集計_防御_時刻逆転データが混入していたら正常分を相殺せず例外で検知する()
    {
        SleepRecord[] records =
        [
            new() { Start = Time("13:10"), End = Time("14:00"), Status = SleepStatus.Completed },
            new() { Start = Time("15:00"), End = Time("14:10"), Status = SleepStatus.Completed },
        ];

        Assert.Throws<InvalidOperationException>(() => SleepRecord.CalculateDailyTotal(records));
    }

    // =====================================================================
    // ④ 長時間睡眠判定：4件（仕様2 ＋ 防御2）
    // =====================================================================

    [Fact]
    public void 長時間睡眠判定_仕様_4時間未満なら通知しない()
    {
        var record = new SleepRecord { Start = Time("10:00"), End = Time("13:59"), Status = SleepStatus.Completed };

        Assert.False(record.ShouldNotifyLongSleep());
    }

    [Fact]
    public void 長時間睡眠判定_仕様_4時間以上なら通知する()
    {
        var record = new SleepRecord { Start = Time("10:00"), End = Time("14:00"), Status = SleepStatus.Completed };

        Assert.True(record.ShouldNotifyLongSleep());
    }

    [Fact]
    public void 長時間睡眠判定_防御_未完了または時刻欠損の状態なら通知しない()
    {
        var record = new SleepRecord { Start = Time("10:00"), End = Time("15:00"), Status = SleepStatus.Sleeping };

        Assert.False(record.ShouldNotifyLongSleep());
    }

    [Fact]
    public void 長時間睡眠判定_防御_時刻が逆転した状態なら例外で検知する()
    {
        var record = new SleepRecord { Start = Time("14:00"), End = Time("10:00"), Status = SleepStatus.Completed };

        Assert.Throws<InvalidOperationException>(() => record.ShouldNotifyLongSleep());
    }
}
