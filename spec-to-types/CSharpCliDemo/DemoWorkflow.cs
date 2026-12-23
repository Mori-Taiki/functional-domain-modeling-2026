using 仕様 = CSharpCliDemo;

namespace CSharpCliDemo;

/// <summary>
/// ライブデモ（パターンA：CLI生成）用ワークフロー。
/// ・デモ①：初期の3状態（未記録 / 入眠のみ記録 / 記録完了）で `npm run demo:cli` → ビルド成功
/// ・デモ②：sleep-spec.txt に `- 起床のみ記録（起床時刻）` を1行追加して `npm run demo:cli`
///          → closed record の網羅性検査（CS8509）が switch の未対応箇所だけを即座にエラー検出し、
///            下流の『記録完了』を受け取る関数は無傷のまま守られることを確認できます。
/// </summary>
public static class DemoWorkflow
{
    public static readonly 仕様.状態を表示する 状態を表示する = 記録 => 記録 switch
    {
        未記録 => "記録を始める",
        入眠のみ記録 => "起床時刻を入力",
        記録完了 => "記録済み",
    };

    public static readonly 仕様.起床を記録する 起床を記録する = (入眠記録, 起床) =>
        入眠記録.入眠時刻.値 <= 起床.値
            ? new 記録完了(入眠記録.入眠時刻, 起床)
            : new 時刻逆転();

    public static readonly 仕様.睡眠時間を表示する 睡眠時間を表示する = 記録 =>
    {
        TimeSpan 時間 = 記録.起床時刻.値 - 記録.入眠時刻.値;
        return $"{(int)時間.TotalHours}時間{時間.Minutes}分";
    };
}
