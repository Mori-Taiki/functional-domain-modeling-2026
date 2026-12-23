namespace Functional.Core;

/// <summary>
/// カプセル化（private コンストラクタによる生成経路の限定）と不変性により
/// 「値が存在する ⇔ nullなし・入眠 ≦ 起床」を証明済みにする完了状態の型。
/// with 式でも壊せない読み取り専用プロパティのみを公開する。
/// </summary>
public sealed record 記録完了 : 睡眠記録
{
    public 入眠時刻 入眠 { get; }
    public 起床時刻 起床 { get; }
    public TimeSpan 睡眠時間 => 起床.値 - 入眠.値;

    private 記録完了(入眠時刻 入眠, 起床時刻 起床)
        => (this.入眠, this.起床) = (入眠, 起床);

    // ① 記録の確定（検証の入口をこの1箇所だけに絞る）
    public static Result<記録完了, 時刻逆転> 確定(入眠時刻 入眠, 起床時刻 起床)
        => 入眠.値 <= 起床.値
            ? new 記録完了(入眠, 起床)
            : new 時刻逆転();
}
