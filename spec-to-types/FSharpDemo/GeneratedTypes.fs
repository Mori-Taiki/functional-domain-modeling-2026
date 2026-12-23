module SleepTracking.FSharpDemo.GeneratedTypes

type 入眠時刻 = 入眠時刻 of System.DateTimeOffset
type 起床時刻 = 起床時刻 of System.DateTimeOffset

type 入眠のみ記録 = { 入眠時刻: 入眠時刻 }
type 起床のみ記録 = { 起床時刻: 起床時刻 }
type 記録完了 = { 入眠時刻: 入眠時刻; 起床時刻: 起床時刻 }
type 睡眠記録 = 未記録 | 入眠のみ記録 of 入眠のみ記録 | 起床のみ記録 of 起床のみ記録 | 記録完了 of 記録完了
type 時刻逆転 = 時刻逆転
type 起床を記録する = 入眠のみ記録 * 起床時刻 -> Result<記録完了, 時刻逆転>
