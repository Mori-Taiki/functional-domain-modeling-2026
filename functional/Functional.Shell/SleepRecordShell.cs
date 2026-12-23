using Functional.Core;
using Microsoft.Data.Sqlite;

namespace Functional.Shell;

/// <summary>
/// 関数型アーキテクチャの Imperative Shell（『単体テストの考え方/使い方』第6章の「コントローラ象限」）。
/// 業務判断（分岐）はすべて Functional.Core で完結しているため、
/// Shell は「Core を呼び、成功した『記録完了』だけを NOT NULL 制約つきテーブルへ保存・取得する」薄い配線に徹する。
/// </summary>
public sealed class SleepRecordShell(string connectionString)
{
    public void EnsureSchema()
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE IF NOT EXISTS completed_sleep_records (
                id TEXT PRIMARY KEY,
                start_at TEXT NOT NULL,
                end_at TEXT NOT NULL
            );
            """;
        cmd.ExecuteNonQuery();
    }

    public Result<記録完了, 時刻逆転> RecordAndSave(Guid id, 入眠時刻 入眠, 起床時刻 起床)
    {
        var result = 記録完了.確定(入眠, 起床);
        if (result is 記録完了 完了)
            SaveVerified(id, 完了);
        return result;
    }

    public IReadOnlyList<記録完了> LoadAllVerified()
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT start_at, end_at FROM completed_sleep_records;";
        using var reader = cmd.ExecuteReader();
        var list = new List<記録完了>();
        while (reader.Read())
        {
            var start = new 入眠時刻(DateTimeOffset.Parse(reader.GetString(0)));
            var end = new 起床時刻(DateTimeOffset.Parse(reader.GetString(1)));
            var parsed = 記録完了.確定(start, end);
            if (parsed is 記録完了 ok)
                list.Add(ok);
            else
                throw new InvalidOperationException("DB内のレコードが不変条件（入眠 ≦ 起床）に違反しています。");
        }
        return list;
    }

    public int CountSaved()
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*) FROM completed_sleep_records;";
        return Convert.ToInt32(cmd.ExecuteScalar());
    }

    private void SaveVerified(Guid id, 記録完了 完了)
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT OR REPLACE INTO completed_sleep_records (id, start_at, end_at)
            VALUES ($id, $start, $end);
            """;
        cmd.Parameters.AddWithValue("$id", id.ToString());
        cmd.Parameters.AddWithValue("$start", 完了.入眠.値.ToString("O"));
        cmd.Parameters.AddWithValue("$end", 完了.起床.値.ToString("O"));
        cmd.ExecuteNonQuery();
    }

    private SqliteConnection OpenConnection()
    {
        var conn = new SqliteConnection(connectionString);
        conn.Open();
        return conn;
    }
}
