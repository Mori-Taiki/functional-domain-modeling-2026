namespace Functional.Core;

// 単一概念の区別（ドメインプリミティブ）
public readonly record struct 入眠時刻(DateTimeOffset 値);
public readonly record struct 起床時刻(DateTimeOffset 値);

// C# 15: 成功値とエラー値を束ねる Result は union 1行で表現できる
public union Result<T, TError>(T, TError);
public sealed record 時刻逆転;

// C# 15: ドメインの状態ファミリーは closed record で閉じる（外部継承不可・switch 網羅性検査）
public closed record 睡眠記録;
public sealed record 未記録 : 睡眠記録;
public sealed record 入眠のみ記録(入眠時刻 入眠) : 睡眠記録;
public sealed record 起床のみ記録(起床時刻 起床) : 睡眠記録;
// 完了状態『記録完了 : 睡眠記録』は不変条件（入眠 ≦ 起床）のカプセル化のため 記録完了.cs に定義
