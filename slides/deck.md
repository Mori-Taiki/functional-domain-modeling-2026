---
marp: true
theme: conf-theme
paginate: true
size: 16:9
title: 娘よ、親に向かってなんだそのオプショナル型は
description: テックカンフ 2026 冬 発表資料 〜 命題を型で表現し、テストと手続きを減らして問題領域に向き合う方法 〜（関数型ドメインモデリング / C# 15 / F# 11）
url: https://mori-taiki.github.io/functional-domain-modeling-2026/
image: https://mori-taiki.github.io/functional-domain-modeling-2026/ogp.png?v=2
footer: テックカンフ 2026 冬 | 娘よ、親に向かってなんだそのオプショナル型は
---

<!-- _class: lead -->
<!-- _paginate: false -->

# 娘よ、親に向かってなんだそのオプショナル型は

〜 命題を**型**で表現し、テストと手続きを減らして**問題領域**に向き合う方法 〜


**ta-mori**

<div class="cover-repo-link">
  <span class="repo-badge">GitHub</span>
  <a href="https://github.com/Mori-Taiki/functional-domain-modeling-2026">github.com/Mori-Taiki/functional-domain-modeling-2026</a>
</div>

---


# 娘が産まれました！

<div class="intro-split">
<div>

- **2026年5月末ごろ**、第一子となる娘が誕生 🎉

- 乳児期に一番苦労することといえば…
- **3時間おきの授乳と寝かしつけ**
- 妻のおすすめで育児記録アプリ **「ピヨログ」** を導入

<div class="intro-app-card">
  <img class="app-icon" src="assets/intro/piyolog-icon.jpg" alt="ぴよログ アプリアイコン" />
  <div class="intro-app-info">
    <div class="intro-app-name">育児記録 - ぴよログ</div>
    <div class="intro-app-desc">授乳の量やタイミング、おしっこ・うんち、睡眠などをこれ一つで一元記録できる優れもの</div>
  </div>
</div>

</div>
<div class="intro-photo-card">
  <img class="baby-illustration" src="assets/intro/baby-newborn.png" alt="おくるみに巻かれた赤ちゃんのイラスト" />
  <div class="intro-photo-caption">2026年5月末 誕生 👶</div>
</div>
</div>

---

# 面倒なユーザー(私)、アプリにケチを付ける

<div class="intro-split intro-split--phone">
<div>

- 「寝る」ボタン → 入眠時刻を記録
- 「起きる」ボタン → 起床時刻を記録
- **しかし、「寝る」を押さずに「起きる」を押せてしまう**

> むむ…エンジニアとしてこれは違和感…

</div>
<div class="phone-frame">
  <img class="phone-shot" src="assets/intro/piyolog.jpeg" alt="ピヨログの記録画面" />
</div>
</div>

---

# 違和感は現実に

<div class="sleep-timeline">
  <div class="timeline-row">
    <div class="timeline-header">
      <div class="timeline-label">本来の記録</div>
      <div class="timeline-sub">「寝る」のあとに「起きる」を記録</div>
    </div>
    <div class="timeline-flow">
      <span class="event-chip event-chip--sleep">寝る 11:15</span>
      <span class="timeline-arrow">→</span>
      <span class="event-chip event-chip--wake">起きる 1:25</span>
    </div>
    <div class="timeline-result">
      <span class="timeline-result-label">表示される睡眠時間</span>
      <span class="good">2時間10分</span>
    </div>
  </div>
  <div class="timeline-row timeline-row--error">
    <div class="timeline-header">
      <div class="timeline-label">記録漏れ</div>
      <div class="timeline-sub">「寝る」を入力し損ねていた！</div>
    </div>
    <div class="timeline-flow">
      <span class="event-chip event-chip--missing">前日の寝る（抜け）</span>
      <span class="timeline-arrow">→</span>
      <span class="event-chip event-chip--wake">起きる</span>
    </div>
    <div class="timeline-result">
      <span class="timeline-result-label">表示される睡眠時間</span>
      <span class="bad">---</span>
    </div>
  </div>
</div>

> 寝る前に起きることなど無いのだから、
> **寝てない時に「起きる」ボタンを押させるべきでは無いのでは！？**

---

# 寝不足の父、キレる
> 「寝る」と「起きる」が別々に記録できてしまうということは、**それぞれの値が任意**ということ

```csharp
public class SleepRecord
{
    public DateTimeOffset? Start { get; set; }
    public DateTimeOffset? End { get; set; }
}
```

## ↑つまりこういうこと？？（想像）

<div class="punchline-stage">
  <div class="punchline-quote">
    「なんだこの<strong>オプショナル型</strong>は😡😡😡」
  </div>
</div>

---


# 本題：AI時代に必要なものとは？


---

# 型！！

---


<!-- _class: focus-last-col -->

# 型をつかってください！！
AIが実装を量産できる時代、**製品をより良くし開発をスケールさせる**「型」の4つの側面

<div class="compact table-with-book">

| 側面 | 型とは何か | 型がもたらすもの |
| --- | --- | --- |
| **① 値の集合と文脈** | **不変条件**と**文脈**を保持するもの | 一度検証した条件を、後続では保証済みと見做せる |
| **② 命題** | **命題論理**に対応し、条件を手続きから**宣言**に昇華するもの | **かつ**・**または**をif文に埋め込まずに済む |
| **③ モデル** | 課題解決に必要な状態だけを表現する**ドメインモデル** | 意味のない**状態**をそもそも作れない |
| **④ テスト** | 実行せずに検証が済む、最も速く壊れにくい**検査** | 型が保証した分だけ、必要な**テストが減る** |

<div class="pillars-book">
  <img class="book-cover" src="assets/books/functional-domain-modeling.jpg" alt="書籍『関数型ドメインモデリング』書影" />
  <div class="book-meta">Scott Wlaschin 著 / 猪股健太郎 訳</div>
</div>
</div>

これらを包括的に実践する「**関数型ドメインモデリング**」について紹介します

---

<!-- _class: lead -->

# 第1部：型のメンタルモデル

「**型**」　それは人類の叡知

---

<!-- _class: sublead -->

### 第1部：型のメンタルモデル（1 / 4）
# 型の4つの側面①【値の集合と文脈】

型は、**値の集合**と**文脈**を表現する

---

### 型の4つの側面①【値の集合と文脈】
# 値の集合（不変条件）と文脈

<div class="diagram">
  <img src="assets/type-set-and-context.svg" alt="型は値の集合（不変条件による絞り込み）と文脈（入眠時刻・起床時刻などの意味付け）を表現する図" />
</div>

---

### 型の4つの側面①【値の集合と文脈】
# 不変条件と変換文脈

```csharp
string input = Console.ReadLine();               // 無限の文字列（何でも入る）
if (DateTimeOffset.TryParse(input, out var t))   // ① パース成功で「有効な日時」が保証
{
    var 入眠 = new 入眠時刻(t);                  // ② さらに「入眠」という文脈を付ける
    入眠を記録する(入眠);                        // 以降は再検証不要。起床時刻と取り違えない
}
```

1. **値そのものの不変条件（`string` → `DateTimeOffset`）**
   - 値は「有効な日時である」ことが保証される
2. **通過した操作の文脈（`DateTimeOffset` → `入眠時刻`）**
   - 独自の型に変換すれば、**入眠と起床を二度と取り違えられない**
   ※C# は普通の型で表現でき、TS なら Brand が必要

---

<!-- _class: sublead -->

### 第1部：型のメンタルモデル（2 / 4）
# 型の4つの側面②【命題】

**AかつB　ならば　CまたはD**のような、命題論理を**型**で表現できる
- **命題** 
- **かつ（$A \land B$ ）**
- **または（$A \lor B$）**
- **ならば（$A \to B$ ）**

>  A かつ B　ならば　C
`入眠時刻`と`起床時刻`が与えられている**ならば**、`睡眠時間`が得られる

---

### 型の4つの側面②【命題】

# 直和型の導入で命題論理のパーツが揃った

<div class="columns">
<div>

## 型だけで命題論理を表現できる

- **命題**：型
- **かつ（$A \land B$ / 直積型）**：`record`
- **または（$A \lor B$ / 直和型）**：
**`closed record`による判別共用体**
（または`union`）
- **ならば（$A \to B$ / 含意）**：関数

</div>
<div>

**C# 15 (.NET 11)** で導入された `closed` 宣言

```csharp
public closed record 睡眠記録; // 基底の抽象型
public sealed record 未記録 : 睡眠記録;
public sealed record 入眠のみ記録(入眠時刻 入眠) : 睡眠記録;
public sealed record 記録完了(入眠時刻 入眠, 起床時刻 起床) : 睡眠記録;

string 表示(睡眠記録 記録) => 記録 switch
{
    未記録 => "記録を始める",
    入眠のみ記録 => "起床時刻を入力",
    記録完了 => "記録済み", // ← 1つでも欠けると CS8509！
}
```

</div>
</div>

> **Note:** closed 宣言は、抽象型の継承先（実装先）をアセンブリ内のみに**制限するだけ**の修飾子。
> しかし、この制限によって、**網羅性チェックが可能**になり、実質的な直和型が表現可能になった。

## 直和型において**網羅性チェック**は最重要

「A**または**B**または**C ならば D」という命題を導くには、「AならばD」**かつ**「BならばD」**かつ**「CならばD」が成立していなければならない。(**選言除去**）1つでも捌き損ねると、論理が破綻してしまう。

---

### C# 15 における直和型
# ※ 直和型って普通 **union** じゃないの…？

<div class="columns">
<div>

- `union` 宣言は**値型**（`struct`）として実装される
→`default`（未初期化状態）で内部値が `null` 
＝ **定義外の値になりうる**罠がある……

## 実行時に暗黙の状態（null）が入る可能性があるが、<br>nullを捌かなくても**網羅性チェックにかからない**

・・・・・・・マジ？？？

</div>
<div>

**実務での使い分け指針**：
  1. **基本は `closed record` を使う**
     - 参照型階層として安全に閉じられ、
     未初期化の定義外状態を防げる
```csharp
public closed record 睡眠記録; 
public sealed record 未記録 : 睡眠記録;
public sealed record 入眠のみ記録(入眠時刻 入眠) : 睡眠記録;
public sealed record 記録完了(入眠時刻 入眠, 起床時刻 起床) : 睡眠記録;
```
  2. **`Result<T, TError>` 等には `union` を使う**
     - 共通の基底抽象型を置くことに違和感がある場合、 `union` が簡潔（必ずTとTErrorには別の型を使う）
```csharp
public union Result<T, TError>(T, TError)
    where T : notnull
    where TError : notnull;
```

</div>
</div>


---

<!-- _class: sublead -->

### 第1部：型のメンタルモデル（3 / 4）
# 型の4つの側面③【モデル】

命題の定義は役に立つ「**模型**」になっているだろうか？

---

### 型の4つの側面③【モデル】
# モデル化 ＝ 現実から必要な情報だけを拾う（捨象）

<div class="diagram naive-modeling-animated">
  <img style="max-height: 438px" src="assets/naive-modeling.svg" alt="現実世界の赤ちゃんが寝て起きる様子から不要な情報を捨象し、3つの状態と2つのnullableプロパティを持つクラスが素朴に生み出される図" />
</div>

> 現実から必要な情報だけを拾い、不要な情報を捨象してデータ構造に落とす営みが**モデル化**。

---

### 型の4つの側面③【モデル】
# アンチパターン **ショットガンバリデーション**

<div class="columns">
<div class="compact">

## 状態マトリクス  **3 × 4 ＝ 12通り**
| `Status` / 時刻 | 両方 `null` | `Start` のみ | `End` のみ | 両方あり |
| --- | --- | --- | --- | --- |
| `NotStarted` | <span class="good">◯ 未記録</span> | <span class="bad">× 矛盾</span> | <span class="bad">× 矛盾</span> | <span class="bad">× 矛盾</span> |
| `Sleeping` | <span class="bad">× 矛盾</span> | <span class="good">◯ 入眠中</span> | <span class="bad">× 矛盾</span> | <span class="bad">× 矛盾</span> |
| `Completed` | <span class="bad">× 矛盾</span> | <span class="bad">× 矛盾</span> | <span class="bad">× 矛盾</span> | <span class="good">◯ 完了</span>|

> ステータス（`enum`）と nullable な時刻を並べると**掛け算**になり、12マス中9マスが不要（矛盾）になる

</div>
<div>

## 同じチェックを何度も繰り返す

```csharp
public class SleepRecord
{
    public SleepStatus Status { get; set; }
    public DateTimeOffset? Start { get; set; }
    public DateTimeOffset? End { get; set; }

    public string FormatDuration() // 全メソッドが毎回自分を疑う
    {
        if (Status != SleepStatus.Completed) return "未確定";
        if (Start is null || End is null)
            throw new InvalidOperationException("時刻欠損");
        if (Start.Value > End.Value)
            throw new InvalidOperationException("時刻逆転");
        var d = End.Value - Start.Value;
        return $"{(int)d.TotalHours}時間{d.Minutes}分";
    }
    // 他のメソッドにも同じ if ガードが散在（計10箇所 → 防御テスト12件！）
}
```

</div>
</div>

---

### 型の4つの側面③【モデル】
# 意味のある状態だけ残す

モデルとはそもそも「**模型**」である。意味のある状態だけを表現できるモデルに作り直してみよう。

<div class="diagram">
  <img style="max-height: 318px" src="assets/domain-model-states.svg" alt="Before（オプショナルのまま同じSleepRecord型を書き換えて進める）とAfter（未記録・入眠のみ記録・記録完了・時刻逆転と状態ごとに型を分けて遷移する）の比較図" />
</div>

## このような課題解決に必要な模型を**ドメインモデル**と言う

- これで、**意味のない状態自体がプログラム上で作れなくなる**
- **「どんなデータ項目が必要か？」ではなく「どんな状態を表現できれば必要十分か？」に着目する**

## この営みを総じて**ドメインモデリング**と言う

---

<!-- _class: sublead -->

### 第1部：型のメンタルモデル（4 / 4）
# 型の4つの側面④【テスト】

型とは最も高速で軽量な**テスト**である

---

### 型の4つの側面④【テスト】
# どのようなテストにするべきか

> 自動テスト： 機能開発を**スケール**させ、日々迫りくる依存ライブラリの**脆弱性更新**に対処するために、**必須**！


## 単体テストの価値を測る4つの軸
1. **デグレ耐性** = **真陽性**（仕様の誤りで落ちる）
2. **リファクタリング耐性** = **真陰性**（仕様の誤り以外では落ちない）
3. **実行速度**
4. **メンテナンスコスト**

<aside class="book-aside" aria-label="参考書籍：単体テストの考え方/使い方">
  <img class="book-cover" src="assets/books/unit-testing.jpg" alt="書籍『単体テストの考え方/使い方』書影" />
  <div class="book-aside-info">
    <div class="book-title">『単体テストの考え方/使い方』</div>
    <div class="book-meta">Vladimir Khorikov 著<br>須田智之 訳（マイナビ出版）</div>
  </div>
</aside>

---

### 型の4つの側面④【テスト】
# テストコードは資産ではなく「負債」

**実行速度**・**メンテナンスコスト**を改善する最も確実な方法は、**テストコードを減らすこと**。

## テストを減らせば・・・
1. **実行時間の減少**
   - テストが減るほどフィードバックループが速くなり、開発の回転数が上がる
2. **保守コストの削減**
   - 増えるほど仕様変更時の追従・維持コストが膨らむ


> 型が保証できることは**コンパイラに肩代わり**させ、テストは本当に必要な検証だけに絞る。

---

# 速習まとめ：型で状態空間を絞り、テストを減らす

<div class="diagram">
  <img src="assets/state-reduction.svg" alt="素朴なオブジェクト指向はずっと12パターンを持ち続け、関数型ドメインモデルは変換後に3パターンへ絞り込まれる図" />
</div>

> 値・命題・模型の力で状態空間を絞り込むほど、テスト（負債）をコンパイラに肩代わりさせられる。

---

<!-- _class: lead -->

# 第2部：実践編

**型駆動設計**と「型が嘘をつかない」ためのプラクティス

---

<!-- _class: sublead -->

# 型駆動設計

**日本語の仕様ドキュメント**をそのまま**コンパイル可能な型**にする

---

### 型駆動設計
# 自然言語の命題論理で設計する

<div class="columns">
<div>

<span class="demo-badge">LIVE DEMO：CLI による決定論的型生成（C# 15）</span>

- 「**型 ＝ 命題**」と捉えることで、
**実装の詳細（手続き）に立ち入らず、自然言語の命題論理のままシステムを設計できる**

-   システムで表現したいような
決定論的処理（いわゆる**ビジネスロジック**）は
**データのモデル**（型）と
**それに対応する変換**（論理）で表現しきれるはず

</div>
<div class="compact-col">

## `sleep-spec.txt`

```text
入眠時刻 の 日時
起床時刻 の 日時

睡眠記録：
  - 未記録
  - 入眠のみ記録（入眠時刻）
  - 記録完了（入眠時刻 と 起床時刻）
起床を記録する：
  入眠のみ記録 と 起床時刻 → 記録完了 または 時刻逆転
```

- 「の」をデータ型に
- 「と」を「record（直積型）」に
- 箇条書きを「closed record（直和型）」に
- またはを「union（直和型）」

</div>
</div>

> いわゆる仕様駆動開発（SDD）のように自然言語ドキュメントから AI が解釈して生成するのではなく、
**決定論的に変換**できる

---

# 型は命題・・・・・・・ホントに？？？

型チェックが通っていてもバグが発生する例なんていくらでもある。

## 型が嘘をつくと困るなぁ

- **Verification（証明の健全性）**：途中で型から外れたり、型に出てこないことをしたり
- **Validation（命題の妥当性）**：そもそも立てた命題（型）が現実の業務とズレていたり

---

<!-- _class: sublead -->

# Verification（証明の健全性）

途中で型から外れたり、**型に出てこないこと**をしないために

---

### Verification（証明の健全性）
# 対策①：カプセル化と不変性（immutable）

<div class="diagram immutable-animated" style="max-height: 420px">
  <img style="max-height: 410px" src="assets/smart-ctor-immutable.svg" alt="カプセル化と不変性で未検証newとmutable書き換えの裏口を塞ぎ、型の宣言を守り切る図" />
</div>

> **入口1箇所だけで検証し、生成後は書き換え不能にする**ことで、後続のすべての関数から防御的 `if` が消える。

---

### Verification（証明の健全性）
# 対策②：型に現れない副作用を端に追いやる

## Functional Core, Imperative Shell

<div class="diagram fcis-animated" style="max-height: 380px">
  <img style="max-height: 370px" src="assets/fcis-step3-separated.svg" alt="先頭Shell・中央Functional Core・末尾Shellに分離された構造" />
</div>

> Core を純粋関数にすると、DB を使わずに**入力と出力だけで業務判断をテスト**できます。

---

<!-- _class: focus-last-col -->

# Verification（証明の健全性） まとめ

（私見）　様々な設計プラクティスは、実は「**型による定理証明が健全に行われるため**」に存在している…！？

<div class="compact">

| 型が嘘をつくパターン | 何が起きるか（偽の証明の裏道） | 健全性を守るプラクティス |
| --- | --- | --- |
| **① 全域性がなくなり爆発する** | `throw`（never）で戻り値を返さない／無限ループ／分岐の網羅漏れ | **`Result` 型（直和型）** ／ 停止性の担保 ／ **網羅的パターンマッチ** |
| **② カプセル化が破られる** | 別経路から未検証のまま `new` される／後からプロパティを書き換えられる | **生成経路の限定（`private` ctor）** ／ **Immutable 強制（`record`）** |
| **③ 命題と含意以外が発生する** | 引数にない現在時刻や DB を暗黙参照・更新する（副作用） | **Functional Core, Imperative Shell**（Core から I/O 参照を断つ） |
| **④ 型システムから脱出する** | `any` や強制キャスト、`!`（null免除演算子）で検査を黙らせる | コンパイラの **strict 設定**・静的解析リンタでの禁止 |
| **⑤ 型システムに入らない** | 外界の `string` や DTO のままドメイン層を引き回す | **Parse, Don't Validate**（境界で即座にドメインの型へ変換する） |

</div>

> 「**コンパイルが通っている ＝ 実装を見なくても型の主張を信じてよい**」状態になる。

---

<!-- _class: sublead -->

# Validation（命題の妥当性）

**そもそも立てた命題（型）が現実の業務とズレていたら**役に立つ製品は作れない

---

### Validation（命題の妥当性）
# システムは**エンジニアの理解**に基づいて作られる

<p class="quote-lead">使う人の業務理解ではなく・・・</p>

<div class="quote-book-layout">
  <div class="brandolini-quote">
    <p class="brandolini-quote-en">“It is not the domain expert’s knowledge that goes into production, it is the assumption of the developers that goes into production.”</p>
    <p class="brandolini-quote-ja">本番環境にリリースされるのはドメインエキスパートの知識ではなく、<br>開発者の思い込み（理解）である。</p>
    <p class="brandolini-quote-author">— Alberto Brandolini <span class="brandolini-quote-role">（アルベルト・ブランドリーニ / イベントストーミング考案者）</span></p>
  </div>
  <div class="book-card-vertical">
    <img class="book-cover" src="assets/books/learning-ddd.jpg" alt="書籍『ドメイン駆動設計をはじめよう』書影" />
    <div class="book-title">『ドメイン駆動設計をはじめよう』</div>
    <div class="book-meta">Vlad Khononov 著 / 増田亨・綿引琢磨 訳<br>（オライリー・ジャパン）</div>
  </div>
</div>

---

# 私：オプショナル型は滅ぼした、<br>これで「寝てないのに起きる」という**不正な状態**は無くなったな😤

---

### Validation（命題の妥当性）
# 妻「起きた時間だけ先にメモしたい」



妻：「寝落ちして何時に寝たかわからない。**起きた時間だけ先に残したい**😡」
- 「赤ちゃんは寝てから起きる」という**現実の摂理をモデル化**しても役に立たなかった！😱
- モデル化すべきは「子供の睡眠を記録する」という**仕事の方**だった
  - ぴよログはわたしよりずっと深いモデルを捉えていた。
  - ぴよログ・・・・・・お前がNo1だ・・・

--- 

### Validation（命題の妥当性）
# ほな最初からオプショナルのプロパティにすればよかったんやないか？

```csharp
入眠時刻? 入眠;   // 無し または 入眠時刻 →  2通り
起床時刻? 起床;   // 無し または 起床時刻 →  2通り
```

<div class="columns">
<div>

## オプショナル2つにした場合の辛み

| `Status` / 時刻 | 両方 `null` | `Start` のみ | `End` のみ | 両方 |
| --- | --- | --- | --- | --- |
| `NotStarted` | <span class="good">◯</span> | <span class="bad">×</span> | <span class="bad">×</span> | <span class="bad">×</span> |
| `Sleeping` | <span class="bad">×</span> | <span class="good">◯</span> | <span class="bad">×</span> | <span class="bad">×</span> |
|**起床のみ記録** | <span class="bad">×</span> | <span class="bad">×</span> | <span class="good">◯</span> | <span class="bad">×</span> |
| `Completed` | <span class="bad">×</span> | <span class="bad">×</span> | <span class="bad">×</span> | <span class="good">◯</span>|

1. ショットガンバリデーションに逆戻り
2. 元々弾いていた分岐一つ一つを有効にしていく

</div>
<div>

## 関数型ドメインモデルでの変更

ドキュメントに1行追加　これでほぼ人間の仕事完了
```diff
 睡眠記録：
   - 未記録
   - 入眠のみ記録（入眠時刻）
+  - 起床のみ記録（起床時刻）
   - 記録完了（入眠時刻 と 起床時刻）
```

1. **コンパイラが** `switch` 漏れを検出
2. `記録完了` を受け取る
**下流3機能とテスト7件は変更ゼロ（無傷）！**

<span class="demo-badge">LIVE DEMO：仕様変更がどう波及するか</span>

</div>
</div>

---

### Validation（命題の妥当性）
# テストには仕様が現れる（仕様以外は現れない）

<div class="diagram test-reduction-animated">
  <img style="max-height: 390px" src="assets/test-reduction.svg" alt="状態空間の縮小に伴って、時間の表示の防御テスト4件が消滅し仕様テスト1件だけが残る図" />
</div>

> 防御的なテストが消えたことで、**業務の「仕様」だけが残る** → テストが仕様書になる。

---

<!-- _class: focus-last-col -->

# 実装の中身見る必要はあるだろうか？（いやない）


| 確認したいこと | 肩代わりするもの | どのようにチェックするか |
| --- | --- | --- |
| 引数の取り違え・`null` 混入 | コンパイラ | ドメインプリミティブ・非null型 |
| ありえない状態の組み合わせ・分岐漏れ | コンパイラ | `closed record` / `union` の網羅性検査 |
| 勝手な DB 更新・時計参照などの副作用 | コンパイラ | Functional Core の参照分離 |
| 想定外の例外クラッシュ | リンタ・型 | 全域関数・`Result` の `union` |
| 後続処理で不変条件が守られる（入眠 ≦ 起床など） | カプセル化＋不変性 | 入口1箇所で保証 |
## 静的に解析できないものは以下の二つ
- 仕様（**境界条件（`<=` vs `<`）や計算結果**）
  **単体テスト**を ドキュメントとして定義する 
- **使う人の目的に合っているか** 
 **型**を構造化ドキュメントとして定義し、ステークホルダーとすり合わせを行う
  - ※デモのような型生成ツールを使ってほしいわけではなく、ドキュメントのように読める型を定義してほしいという趣旨

> **元々必要なドキュメント**（型とテスト）だけが残り、それ以外は見る必要が無い。

---

# **型**を信じられるようにし、**手続き**を見る量を減らす

- これら一連の取り組みの効果は、**認知負荷の軽減**と**ドメイン（課題領域）への理解促進**にある
- 「手続き（例えばifの分岐）を追う」という**副次的な複雑さ**を抑え、
「ドメイン（業界・顧客）の課題」という**本質的な複雑さ**に向き合うための手法とも言える

<br>

- AIがコードを書けるようになり、機能の追加そのものは容易になった
- しかし、**その機能は本当に使われる機能だろうか？**
  - 使われない機能はただの**保守負債**であり、セキュリティ上の**攻撃断面**を増やすだけでしかない

> 「何があれば価値を提供できるか？」「そもそも価値ってなんだ？」という**妥当性**の問いがクリティカルな時代

---

# 結び：我々SaaS開発者こそがドメインエキスパートたれ

## **SaaS**開発において、ドメインエキスパート（仕様の正解を教えてくれる人）はいない
- 各社ごとに業務のやり方が少しずつ異なる中で、
    担当者の役に立つシステムを**こちらから提案**する必要があるから
  - だからこそ、「こう仕事を進めれば良くなるはずだ」という**信念と業界知識**を持ち
    **我々自身がドメインエキスパート（仕様の正解を決める存在）でなくてはならない**

## 私たち(現場で実務の手を動かすわけではない)がドメインエキスパートたるには：
- 顧客と十分に会話し、いくつも試作し、**概念を整理し、その関係性を健全に体系化**する
  **過程で学ぶ**しかない
  - 同時にエンジニアとして、コンピュータや分散システムの知識をもとに
    **適切なコストで安全なシステムを構築するトレードオフ**を判断するためにも、
    深いドメイン理解が不可欠である

> **型駆動設計・関数型ドメインモデリング**は、そのための体系的な手法です。
ぜひ関心のあるところから取り入れてみてください。

---

<!-- _class: lead lead-closing -->
<!-- _paginate: false -->

# ご清聴ありがとうございました

<div class="closing-repo-card">
  <div class="closing-repo-label">スライド・C# 15 / F# 11 デモコード・実測比較（Codespaces 対応）</div>
  <div class="closing-repo-url">
    <a href="https://github.com/Mori-Taiki/functional-domain-modeling-2026">https://github.com/Mori-Taiki/functional-domain-modeling-2026</a>
  </div>
</div>

