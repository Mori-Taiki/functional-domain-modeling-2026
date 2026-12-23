namespace Functional.Tests;

public class StateWorkflowTests
{
    private static 入眠時刻 入眠(string hhmm) =>
        new(DateTimeOffset.Parse($"2026-12-15T{hhmm}:00+09:00"));

    private static 起床時刻 起床(string hhmm) =>
        new(DateTimeOffset.Parse($"2026-12-15T{hhmm}:00+09:00"));

    [Fact]
    public void 順不同入力_起きた時間だけ先にメモし後から入眠時刻を入れても記録完了にできる()
    {
        var step1 = 睡眠記録ワークフロー.起床を記録する(new 未記録(), 起床("14:00"));
        var endOnly = Assert.IsType<起床のみ記録>(step1.Value);
        Assert.Equal("起床のみ記録（入眠時刻待ち）", 睡眠記録ワークフロー.状態を表示する(endOnly));

        var step2 = 睡眠記録ワークフロー.入眠を記録する(endOnly, 入眠("13:10"));
        var completed = Assert.IsType<記録完了>(step2.Value);
        Assert.Equal("0時間50分", 睡眠ワークフロー.睡眠時間を表示する(completed));
    }

    [Fact]
    public void 順不同入力_起床14時を先に入れ後から入眠15時を入れた場合も同じ時刻逆転型で返る()
    {
        var endOnly = Assert.IsType<起床のみ記録>(
            睡眠記録ワークフロー.起床を記録する(new 未記録(), 起床("14:00")).Value);

        var reversed = 睡眠記録ワークフロー.入眠を記録する(endOnly, 入眠("15:00"));

        Assert.IsType<時刻逆転>(reversed.Value);
    }
}
