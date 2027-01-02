---
pdm_translation: "0.1"
translation_of: css-core-site-spec
locale: ja-JP
canonical_file: docs/css-core-site-spec.md
canonical_updated_at: 2027-01-02
---

# CSS Coreサイトシステム仕様

正本は英語版（`docs/css-core-site-spec.md`）です。

契約バージョン：`css-core/0.5`（draft）

## Purpose（目的）

サイトは決まりを一度だけ書き、部品はその名前を呼ぶだけにします。CSS Coreが渡すのは、仕組みと、書いてよい名前です。あわせて、誰にとっても同じ定義をライブラリとして用意します。見た目は渡しません。

| 層 | 持つもの | 持ち主 |
|---|---|---|
| CSS Core | 仕組みと契約。それに添えるライブラリ | CSS Core |
| base | キーカラー、余白の基準、文字、ボタン、使うトーン | サイト |
| parts | セレクターと、baseの名前 | サイト |

「上質」のようなトーンは、baseが選んで使う材料です。baseそのものではなく、CSS Coreの一部でもありません。外部ライブラリはサイトがつなぐもので、CSS Coreの対象外です。

参照実装はSassで書きます。出力は普通のCSSです。

```scss
// base
$key: core.coloring($fill: $key-color, $text: white);
$button: core.style((coloring: $key, shape: core.$racetrack, space: (inside: .5 1.5)));
// parts
button { @include base.apply(base.$button); }
```

## Contract（契約）

スタイルは、名前と値の組です。使える名前は次がすべてです。それぞれ、右のCSSプロパティに当たります。

| 名前 | 型 | CSS |
|---|---|---|
| `coloring.fill` | 色 | `background-color` |
| `coloring.text` | 色 | `color` |
| `coloring.line` | 色 | `border-color` |
| `text.family` | 任意 | `font-family` |
| `text.size` | 大きさ | `font-size` |
| `text.weight` | 1〜1000、`normal`、`bold` | `font-weight` |
| `text.leading` | 0以上の数 | `line-height` |
| `text.tracking` | 数 | `letter-spacing`（1000分の1em単位） |
| `shape.radius` | 大きさか段 | `border-radius` |
| `shape.ratio` | 0より大きい数 | `aspect-ratio` |
| `shape.line` | 太さか段 | `border-width`と`border-style: solid` |
| `align` | `start`、`center`、`end` | `text-align` |
| `space.outside` | 長さ、%、段、`auto`を1〜4個。負も可 | `margin` |
| `space.inside` | 長さ、%、段を1〜4個。0以上 | `padding` |
| `space.between` | 長さ、%、段を1〜2個。0以上 | `gap` |
| `effect.shadow` | 任意 | `box-shadow` |
| `effect.surface` | 任意 | `background-image` |
| `time.duration` | 0以上の時間か段 | `transition-duration` |
| `time.curve` | `linear`、`ease`、`ease-in`、`ease-out`、`ease-in-out` | `transition-timing-function` |
| `time.delay` | 時間か段 | `transition-delay` |
| `motion.x`、`motion.y` | 長さ、%、段。負も可 | `translate`。2つで1つの移動とし、状態が片方だけを書けば、もう片方は0 |
| `motion.z` | 長さか段。負も可 | `transform: perspective() translateZ()` |
| `motion.perspective` | 太さか段 | `z`を見る距離。これのない`z`はビルドを止める。`z`と`perspective`に別の条件を付け、`perspective`の2つ目の値を省いたときも、片方の条件がもう片方に含まれていても止める |
| `motion.rotate` | 角度 | `rotate` |
| `motion.opacity` | 0〜1 | `opacity` |

- **色**はCSSの色か`currentColor`。**大きさ**は0以上の長さか%。**太さ**は0以上の長さ。長さは、0か、CSSの長さの単位が付いた数。並べるときは空白で区切る。
- **段**は単位のない数で、サイトが一度だけ決めた値の何倍かを表す。余白と動きは`$unit`、角は`$radius`、線は`$line`、かかる時間と遅延は`$time`を数える。0なら、どれも要らない。
- どの型にも、`var()`、`calc()`、`cubic-bezier()`などのCSSの関数を書ける。中身は調べない。`text.tracking`では、関数の結果も1000分の1em単位で数える。
- 語は引用符なしで書く。`inherit`やシステム色など、表にないCSSの値はビルドを止める。
- **状態**：`hover`、`press`、`disabled`には上のすべての名前を書ける。`enter`は要素がどの見た目から現れるかで、`time`以外のすべてを書ける。かかる時間は要素の`time`。`motion`は状態の中だけに書く。
- スタイルを合成するとき、`null`は値やまとまりを取り消す。空になったまとまりも消える。

`coloring`は一緒に使う色の組です。塗る色、その上で読ませる色、囲む線の色を指します。1つの色のことではありません。

### 要件

| ID | 要件 |
|---|---|
| SS-01 | 出力するのは、表のプロパティと、時間を書いたときの`transition-property`だけ。それも、サイトが書いたものに限る |
| SS-02 | 契約にない名前はビルドを止め、使える名前をメッセージで示す |
| SS-03 | 型に合わない値はビルドを止める |
| SS-04 | `$unit`、`$text-size`、`$radius`、`$line`（0より大きい長さ）、`$time`（0より大きい時間）、`$ratio`（0より大きい数）はサイトごとに一度だけ決める。どれも`var()`などのCSSの関数でもよい。段階*n*の文字は`$text-size` × `$ratio`ⁿ。CSS Coreは自分の値を持たず、サイトが与えていない値が必要になればビルドを止める |
| SS-05 | スタイルは値ごとに合成し、後のものが勝つ。塗りがあって文字色がないスタイルを適用したときと、`time`のない`enter`には警告を出す。状態の中は、この点では調べない |
| SS-06 | 状態が重なったら、プロパティごとに、`disabled`が`press`より、`press`が`hover`より強い |
| SS-07 | 無効な要素（`:disabled`または`aria-disabled="true"`）は、ホバーにも押下にも反応しない |
| SS-08 | ホバーは、ポインターがホバーできる環境だけで効く |
| SS-09 | 時間は、色、線の色、影、不透明度、動きと、同じ`apply`の中で状態が書くほかのすべてのプロパティに及ぶ。その要素に別の場所で書いたtransitionは、カスケードでこちらより弱ければ置き換える |
| SS-10 | `prefers-reduced-motion: reduce`では、`motion`は要素を移動も回転もさせない。時間を持つ要素は、カスケードでこちらより弱ければ別の場所に書いた遅延も含めて、遷移を一切しない。色、形、余白、不透明度は、すぐに変わる |
| SS-11 | 色名は、サイト自身の値、選んだ系列、canonicalの順に探して決める（「色名」を参照） |
| SS-12 | フォーカス表示を変えない |
| SS-13 | 単位のない数は、表のとおり、サイトが決めた値のその倍になる |
| SS-14 | `when()`で与えた値は、どの状態でも、条件が成り立てば1つ目、成り立たなければ2つ目になる。どちらも、その名前の型に従う。`@container`か`@media`として出力する |

### Sassの呼び出し口

| 名前 | 結果 |
|---|---|
| `apply(スタイル...)` | ミックスイン。スタイルを合成し、書いた場所のセレクターに出力する |
| `style(スタイル...)` | 合成して検査した1つのスタイル |
| `coloring($fill, $text, $line)` | `coloring`の値。どれも省ける |
| `text($family, $step, $weight, $leading, $tracking)` | `text`の値。大きさは段階で指定する。段階は`when()`でも書ける |
| `step($n)` | 段階*n*の文字の大きさ |
| `chars($n)` | `$text-size`の*n*倍。段階0の全角文字*n*個分の幅 |

### 幅

条件は、要素が置かれた場所の幅か、ページの幅です。

| 条件 | 測るもの |
|---|---|
| `room-below(幅)`、`room-above(幅)`、`room-between(から, まで)` | ミックスイン`room`を付けた、外側の一番近い要素 |
| `below(幅)`、`above(幅)`、`between(から, まで)` | ページ |

`when(条件, 成り立つとき, 成り立たないとき)`は、条件で変わる契約の値です：`space: (inside: when(room-below(20em), .5, 1))`。3つ目を省くと、条件が成り立たないところには何も書きません。1つの値に使うもので、まとまりには使えず、`when`の中にも書けません。複数の条件が同時に成り立つところでも、それぞれの値が自分の条件に従います。

どの条件も、同じ名前のミックスインとして、あらゆる規則に使えます：`@include room-below(20em) { … }`

幅は単位を付けて書きます。0のほかの単位のない数と、1つ目の幅が2つ目より小さくない範囲は、ビルドを止めます。範囲を調べるのは、`20em`と`300px`のように比べられない組でないときだけです。下限は含み、上限は含みません。

| 書き方 | `room-below`などでの意味 | `below`などでの意味 |
|---|---|---|
| `20em` | その場所の全角20文字分。文字の大きさに従う | 利用者がブラウザで決めた文字の大きさの20倍。サイトの文字の大きさは関係しない |
| `chars(20)` | サイトの文字で20文字分。文字の大きさが`var()`なら止まる | サイトの文字で20文字分。文字の大きさが`var()`なら止まる。`$text-size`が`rem`で、サイトが`html`の文字の大きさを変えていると、その分ずれる。CSSはここでの`rem`を、利用者の設定から数えるため |
| `320px`、`$hd-ss` | 固定。文字を大きくしても変わらない | 同じ |

`room`は、グリッドのマスや章のように、自分で幅を持つ要素に付けます。中身で幅が決まる要素に付けると、幅が0につぶれます。指定が効くのは`room`の中にあるもので、`room`を付けた要素そのものには効きません。`room`を付けた要素がどこにもなければ、何も起きません。

### レイヤー

出力はどのカスケードレイヤーにも入らないので、すべてのレイヤーより強くなります。Tailwind CSSの`utilities`のようにレイヤーを使うサイトでは、部品をレイヤーの中に書きます：`@layer components { button { @include base.apply(base.$button); } }`

## Named colors（色名）

伝統色の名前は文化として共有されていますが、同じ名前でも出典によって値が違います。

| 系列 | 値 | 要件 |
|---|---|---|
| `canonical` | 名前を定めている出典から導いた値 | 必須。出典と換算方法を記録する |
| `compatible` | その名前の色としてWebで広く知られている値 | 任意。どこから集めたかを記録する |

`$prefer`でサイト全体の系列を選びます。既定は`canonical`です。compatibleの値がない名前には、canonicalの値を使います。

サイトは`$own`で自分のセットを作れます。共通の色名に重ねる形です。

```scss
// サイトの colors.scss
@forward 'css-core/scss/colors/ja' with (
  $prefer: compatible,
  $own: ('藍色': canonical, '桜色': #fbe4e6, '暖簾の藍': #14536b)
);
```

`$own`では、名前ごとに系列を選ぶ、サイト独自の値を与える、名前を足す、の3つができます。`$藍色`も`color('藍色')`もサイトのセットに従い、足した名前は`color()`で読みます。共通の値は変わりません。`color(名前, 系列)`は`$own`を通らないからです。`source(名前)`で、値が`own`、`compatible`、`canonical`のどれかがわかります。知らない名前や系列、色でない値はビルドを止めます。

## Library（ライブラリ）

このリポジトリは、値と道具も用意しています。これらは契約の外にあります。なくても実装は適合し、サイトは自分のものを使ってもかまいません。

分けたのは、Core Standardの規則があるからです。Coreは値を黙って決めないこと（CS-04）、値を変えても名前が真のままであること（CS-02）、食い違いようがないものは道具とすること（CS-08）を求めています。ここでは、この規則が縛るCoreを契約の範囲と解釈しています。プリセットは値に付けた名前なので、もともとCS-02を満たしません。

**プリセット**：プリセットにできるのは、CSS Coreの外で定義されていて、値を変えると名前が嘘になるものだけです。幅1900pxのフルHDは、フルHDではありません。キーカラーは色相を変えてもキーカラーなので、baseに置きます。CSS Coreが自分の判断で決めた値はありません。

形は`$racetrack`、`$circle`、`$square`。縦横比（幅÷高さ）は`$aspect-sd`、`$aspect-hd`、`$aspect-scope`（12:5）、`$aspect-photo`、`$aspect-silver`（√2）、`$aspect-golden`。画面は長辺（`-ls`）と短辺（`-ss`）で持つので、向きを変えても名前は正しいままです。`$vga`、`$hd`（720p）、`$fhd`（1080p）、`$wqhd`（1440p）、`$uhd-4k`（2160p）、`$dci-4k`があり、`$fhd-ls`のように書きます。これは画面の画素数です。拡大表示している画面では、CSSのピクセル数はこれより少なくなります。画像の大きさや上限には向きますが、どの画面で見ているかの判定には使えません。

**和名**：`scss/colors/ja`に145色を両方の系列で入れています。canonicalの出典はJIS Z 8102です。JISが示すのはsRGBではなくマンセル値なので、canonicalの値は換算値であり、JISが示した値ではありません。出典、換算方法、不確かな値は[`scss/colors/ja.md`](../../scss/colors/ja.md)にあります。

**道具**：自分の見た目を持たず、必要な値は使う側から受け取ります。`center-block`、`center-inside`、`wrapped-image`、`marker`、`edged-text`があります。

**無難**：`presentation/plain`は、何も決めていないサイトのためのPresentationです。数の根拠は[README](../../presentation/plain/README.md)にあります。中の数はすべて、起点の何倍かか、色の混ぜ具合なので、サイトは無難からの差だけを書けます。並べ方と「場」も用意しています。場は、地の色をそこだけ変えた場所で、中の文字、リンク、線、カード、ボタンの色がついてきます。baseとpartsの差し替えできる例であり、CSS Coreの既定値ではありません。

## Print（印刷、構想のみ）

ここに書いたものは実装していません。サイトは1つの色を、画面用と印刷用の2つの形で持ちます。結果はインク、紙、印刷機によって変わるので、自動では換算しません。インク総量の上限もサイトが決めます。ブラウザは画面の色で印刷し、`device-cmyk()`に対応していないので、CMYKでの出力には専用の組版ソフトが必要です。

## Limits（限界）

- `space.between`は、要素が中のものをgrid、flex、段組みで並べていなければ効かない。契約は`display`を持たず、CSS Coreはこれを調べない。
- 1つの要素が持つ時間は1つ。
- `text-align`や画像のように、CSSが途中の値を作れないプロパティは、すぐに変わる。
- `disabled`と`enter`の両方に書いたものは、無効な要素が現れる動きには加わらない。
- ページの幅で分けるときは、`var()`に従わせられない。CSSがメディアクエリの中で読まないため。要素の幅で分けるときは、そこの文字の大きさに従う。
- `press`は押せる要素のためのもの。CSS Coreはこれを検査しない。
- コントラストや、トーンが目的に合うかは判定しない。
- `@starting-style`に対応しないブラウザでは、現れる動きがなく、すぐに表示される。

HTMLで宣言する役と理由（[css-core/0.2](css-core-spec.md)）は引き続き使えますが、任意です。サイトシステムには必要ありません。2つは別の契約です。`css-core/0.5`への適合は`css-core/0.2`への適合を含まず、その逆も含みません。

## Conformance（適合）

`conformance/site.mjs`がSS-01からSS-14を調べます。`SCSS=フォルダ`で、`scss/`の代わりに別のSass実装を調べられます。その実装は、上の呼び出し口をフォルダから、`scss/colors/_names.scss`の関数を`colors/names`から提供します。すべて通れば、その実装は`css-core/0.5`に適合します。ライブラリも、すべて用意されていれば調べます。`conformance/plain.mjs`は「無難」を調べるもので、適合の条件ではありません。
