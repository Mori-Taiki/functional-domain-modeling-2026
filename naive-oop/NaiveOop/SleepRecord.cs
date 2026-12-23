namespace NaiveOop;

/// <summary>
/// 記録の状態。ありがちな OOP 実装では「状態は enum で持つ」のが自然な第一歩。
/// ただし enum はケースごとに異なるデータ（入眠時刻だけ／両方の時刻）を持てないため、
/// 時刻は別の nullable プロパティとして並べることになる。
/// </summary>
public enum SleepStatus
{
    NotStarted,
    Sleeping,
    Completed,
}

/// <summary>
/// レベル0：素朴な OOP 実装。
/// 「記録途中」から「記録完了」までの状態と4つの振る舞いを 1 つの可変クラス SleepRecord にまとめている。
/// Status × Start? × End?（3×2×2＝12通り）や時刻逆転・完了後のプロパティ書き換えが同じ型に同居するため、
/// 各メソッドが毎回自分自身の状態を防御する必要がある。
/// </summary>
public class SleepRecord
{
    public static readonly TimeSpan LongSleepThreshold = TimeSpan.FromHours(4);

    public SleepStatus Status { get; set; }
    public DateTimeOffset? Start { get; set; }
    public DateTimeOffset? End { get; set; }

    // ① 記録の確定
    public bool TryComplete()
    {
        if (Start is null || End is null)
            return false;
        if (Start.Value > End.Value)
            return false;

        Status = SleepStatus.Completed;
        return true;
    }

    // ② 時間の表示
    public string FormatDuration()
    {
        if (Status != SleepStatus.Completed)
            return "未確定";
        if (Start is null || End is null)
            throw new InvalidOperationException("完了状態ですが、入眠または起床時刻が欠損しています。");
        if (Start.Value > End.Value)
            throw new InvalidOperationException("入眠時刻と起床時刻が逆転しています。");

        TimeSpan duration = End.Value - Start.Value;
        return $"{(int)duration.TotalHours}時間{duration.Minutes}分";
    }

    // ③ 1日の合計集計
    public static TimeSpan CalculateDailyTotal(IEnumerable<SleepRecord> records)
    {
        TimeSpan total = TimeSpan.Zero;

        foreach (SleepRecord record in records)
        {
            if (record.Status != SleepStatus.Completed)
                continue;
            if (record.Start is null || record.End is null)
                throw new InvalidOperationException("完了済み記録の時刻が欠損しています。");
            if (record.Start.Value > record.End.Value)
                throw new InvalidOperationException("時刻が逆転した記録が含まれています。");

            total += record.End.Value - record.Start.Value;
        }

        return total;
    }

    // ④ 長時間睡眠の通知判定（4時間以上なら true）
    public bool ShouldNotifyLongSleep()
    {
        if (Status != SleepStatus.Completed || Start is null || End is null)
            return false;
        if (Start.Value > End.Value)
            throw new InvalidOperationException("入眠時刻と起床時刻が逆転しています。");

        return (End.Value - Start.Value) >= LongSleepThreshold;
    }
}
