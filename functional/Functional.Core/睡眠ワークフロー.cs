namespace Functional.Core;

/// <summary>
/// 証明済みの『記録完了』を受け取る後続の純粋関数群（Functional Core）。
/// 引数の型だけで「nullなし・完了済み・入眠 ≦ 起床」が 100% 保証されるため、防御分岐が一切要らない。
/// </summary>
public static class 睡眠ワークフロー
{
    public static readonly TimeSpan 長時間睡眠の基準 = TimeSpan.FromHours(4);

    // ② 時間の表示
    public static string 睡眠時間を表示する(記録完了 記録)
        => $"{(int)記録.睡眠時間.TotalHours}時間{記録.睡眠時間.Minutes}分";

    // ③ 1日の合計集計
    public static TimeSpan 合計睡眠時間を集計する(IReadOnlyList<記録完了> 一覧)
        => 一覧.Aggregate(TimeSpan.Zero, static (合計, 記録) => 合計 + 記録.睡眠時間);

    // ④ 長時間睡眠の通知判定（4時間以上なら true）
    public static bool 長時間睡眠か判定する(記録完了 記録)
        => 記録.睡眠時間 >= 長時間睡眠の基準;
}
