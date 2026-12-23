# 構造化日本語ドキュメントと決定論的型変換（F# / C# 15）

AI による曖昧なコード生成ではなく、**制限日本語文法**で書かれた仕様ドキュメント（[`sleep-spec.txt`](../spec-to-types/sleep-spec.txt)）から、コンパイル可能な型定義（命題）を**機械的・決定論的**に変換します。

- **仕様 ⇄ 型（命題の定義）**：ブレてはいけないため、規則ベースで決定論的に変換し人間が握る
- **型 → 実装 `{ ... }`（命題の証明）**：AI に任せ、コンパイラ（証明チェッカ）と最小限の境界テストで検証する

---

## 1. 変換元の日本語仕様（`spec-to-types/sleep-spec.txt`）

```text
入眠時刻 の 日時
起床時刻 の 日時

睡眠記録：
  - 未記録
  - 入眠のみ記録（入眠時刻）
  - 起床のみ記録（起床時刻）
  - 記録完了（入眠時刻 と 起床時刻）

起床を記録する：
  入眠のみ記録 と 起床時刻 → 記録完了 または 時刻逆転
```

---

## 2. 決定論的な変換規則

| 日本語仕様の記法 | 命題論理 / 型理論の概念 | F# の出力 | C# 15 (.NET 11) の出力 |
| --- | --- | --- | --- |
| `<名前> の <素の型>` | 単一概念の区別（ドメインプリミティブ） | `type 名前 = 名前 of <CLR型>` | `public readonly record struct 名前(<CLR型> 値);` |
| `A と B` | かつ（$A \land B$ / 直積型） | `type 名前 = { A: A; B: B }` | `public sealed record 名前(A A, B B);` |
| 箇条書き `- ケース（型）` | または（$A \lor B$ / 状態ファミリー） | `type 名前 = C1 \| C2 of C2` | `public closed record 名前;` ＋ `sealed record` 群 |
| `A → B または E` | ならば（$A \to B \lor E$ / 全域関数） | `A -> Result<B, E>` | `union Result<T, TError>(T, TError);` |

素の型の対応表：
- `日時` → `System.DateTimeOffset`
- `時間間隔` → `System.TimeSpan`
- `文字列` → `string`
- `整数` → `int`
- `真偽値` → `bool`

---

## 3. 機械的変換の出力結果（`npm run spec:generate`）

### F#（[`spec-to-types/FSharpDemo/GeneratedTypes.fs`](../spec-to-types/FSharpDemo/GeneratedTypes.fs)）

```fsharp
type 入眠時刻 = 入眠時刻 of System.DateTimeOffset
type 起床時刻 = 起床時刻 of System.DateTimeOffset

type 入眠のみ記録 = { 入眠時刻: 入眠時刻 }
type 起床のみ記録 = { 起床時刻: 起床時刻 }
type 記録完了 = { 入眠時刻: 入眠時刻; 起床時刻: 起床時刻 }
type 睡眠記録 = 未記録 | 入眠のみ記録 of 入眠のみ記録 | 起床のみ記録 of 起床のみ記録 | 記録完了 of 記録完了
type 時刻逆転 = 時刻逆転
type 起床を記録する = 入眠のみ記録 * 起床時刻 -> Result<記録完了, 時刻逆転>
```

### C# 15（`closed record` と `union` による等価表現）

```csharp
public union Result<T, TError>(T, TError);

public readonly record struct 入眠時刻(System.DateTimeOffset 値);
public readonly record struct 起床時刻(System.DateTimeOffset 値);

public closed record 睡眠記録;
public sealed record 未記録 : 睡眠記録;
public sealed record 入眠のみ記録(入眠時刻 入眠時刻) : 睡眠記録;
public sealed record 起床のみ記録(起床時刻 起床時刻) : 睡眠記録;
public sealed record 記録完了(入眠時刻 入眠時刻, 起床時刻 起床時刻) : 睡眠記録;
public sealed record 時刻逆転;
public delegate Result<記録完了, 時刻逆転> 起床を記録する(入眠のみ記録 入眠のみ記録, 起床時刻 起床時刻);
```

---

## 4. レベル1 → レベル2：カプセル化と不変性による不変条件の封じ込め

機械的に生成された型定義（レベル1）に対して、「`記録完了` が存在する ⇔ `入眠 ≦ 起床` が証明済み」という不変条件を守るため、実装（[`functional/Functional.Core/記録完了.cs`](../functional/Functional.Core/%E8%A8%98%E9%8C%B2%E5%AE%8C%E4%BA%86.cs)）ではコンストラクタを `private` に閉じ、`記録完了.確定` を唯一の入口にします。

```csharp
public sealed record 記録完了 : 睡眠記録
{
    public 入眠時刻 入眠 { get; }
    public 起床時刻 起床 { get; }

    private 記録完了(入眠時刻 入眠, 起床時刻 起床)
        => (this.入眠, this.起床) = (入眠, 起床);

    public static Result<記録完了, 時刻逆転> 確定(入眠時刻 入眠, 起床時刻 起床)
        => 入眠.値 <= 起床.値
            ? new 記録完了(入眠, 起床)
            : new 時刻逆転();
}
```

これにより、`記録完了` を受け取る後続のすべての関数（時間の表示・1日の合計集計・長時間睡眠判定・今後のグラフやCSV出力など）において、「`null` 混入」「未完了レコード混入」「時刻逆転データの混入」という**異常系テスト自体がコンパイル不能（不要）**になります。
