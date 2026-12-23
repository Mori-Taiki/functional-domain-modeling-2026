using Microsoft.Data.Sqlite;

namespace NaiveOop.Db;

/// <summary>
/// 素朴なOOP ＋ DB永続化（『単体テストの考え方/使い方』第7章における「業務判断とプロセス外依存が混ざった状態」）。
/// 各操作が DB の読み書きと一体化しているため、モックを使わずに退行保護・リファクタリング耐性を保とうとすると、
/// 仕様6件＋防御12件＝全18件すべてで実 DB I/O を回す必要がある。
/// </summary>
public sealed class PersistedSleepRecord(string connectionString)
{
    public void EnsureSchema()
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE IF NOT EXISTS sleep_records (
                id TEXT PRIMARY KEY,
                start_at TEXT NULL,
                end_at TEXT NULL,
                status TEXT NOT NULL
            );
            """;
        cmd.ExecuteNonQuery();
    }

    public void SeedRaw(Guid id, DateTimeOffset? start, DateTimeOffset? end, SleepStatus status)
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT OR REPLACE INTO sleep_records (id, start_at, end_at, status)
            VALUES ($id, $start, $end, $status);
            """;
        cmd.Parameters.AddWithValue("$id", id.ToString());
        cmd.Parameters.AddWithValue("$start", (object?)start?.ToString("O") ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$end", (object?)end?.ToString("O") ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$status", status.ToString());
        cmd.ExecuteNonQuery();
    }

    // ① 記録の確定とDB保存
    public bool TryCompleteAndSave(Guid id, DateTimeOffset? start, DateTimeOffset? end)
    {
        var record = new SleepRecord { Start = start, End = end };
        if (!record.TryComplete())
            return false;

        SeedRaw(id, record.Start, record.End, record.Status);
        return true;
    }

    // ② DB上の記録から時間を表示
    public string FormatDuration(Guid id) => LoadById(id).FormatDuration();

    // ③ DB上の1日分の記録から合計睡眠時間を集計
    public TimeSpan CalculateDailyTotal() => SleepRecord.CalculateDailyTotal(LoadAll());

    // ④ DB上の記録から長時間睡眠の通知要否を判定
    public bool ShouldNotifyLongSleep(Guid id) => LoadById(id).ShouldNotifyLongSleep();

    public int CountSaved()
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*) FROM sleep_records WHERE status = 'Completed';";
        return Convert.ToInt32(cmd.ExecuteScalar());
    }

    private SleepRecord LoadById(Guid id)
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT start_at, end_at, status FROM sleep_records WHERE id = $id;";
        cmd.Parameters.AddWithValue("$id", id.ToString());
        using var reader = cmd.ExecuteReader();
        if (!reader.Read())
            throw new KeyNotFoundException($"Record not found: {id}");

        return ReadRow(reader);
    }

    private List<SleepRecord> LoadAll()
    {
        using var conn = OpenConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT start_at, end_at, status FROM sleep_records;";
        using var reader = cmd.ExecuteReader();
        var list = new List<SleepRecord>();
        while (reader.Read())
            list.Add(ReadRow(reader));
        return list;
    }

    private static SleepRecord ReadRow(SqliteDataReader reader) => new()
    {
        Start = reader.IsDBNull(0) ? null : DateTimeOffset.Parse(reader.GetString(0)),
        End = reader.IsDBNull(1) ? null : DateTimeOffset.Parse(reader.GetString(1)),
        Status = Enum.Parse<SleepStatus>(reader.GetString(2)),
    };

    private SqliteConnection OpenConnection()
    {
        var conn = new SqliteConnection(connectionString);
        conn.Open();
        return conn;
    }
}
