---
pdm_translation: "0.1"
translation_of: css-core-site-spec
locale: ja-JP
canonical_file: docs/css-core-site-spec.md
canonical_updated_at: 2027-01-02
---

# CSS Coreサイトシステム仕様

正本は英語版（`docs/css-core-site-spec.md`）です。

契約バージョン：`css-core/0.3`（draft）

## Purpose（目的）

サイトは決まりを一度だけ書き、部品はその名前を呼ぶだけにします。CSS Coreが渡すのは、仕組み、書いてよい名前、誰にとっても同じ定義です。見た目は渡しません。

| 層 | 持つもの | 持ち主 |
|---|---|---|
| CSS Core | 仕組み、契約、プリセット、道具 | CSS Core |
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

スタイルは、名前と値の組です。使える名前は次がすべてです。

| 名前 | 値 |
|---|---|
| `coloring` | `fill`、`text`、`line` |
| `text` | `family`、`size`、`weight`、`leading`、`tracking`（1000分の1em単位） |
| `shape` | `radius`、`ratio`、`line`（線の太さ） |
| `align` | `start`、`center`、`end` |
| `space` | `outside`、`inside`。それぞれ1〜4個の値。単位のない数は`$unit`の何倍かを表す |
| `effect` | `shadow`、`surface` |
| `time` | `duration`、`curve`、`delay` |
| `hover`、`press`、`disabled` | 上のすべてと`motion` |
| `enter` | 要素がどの見た目、どの`motion`から現れるか。かかる時間は要素の`time` |
| `motion`（状態の中だけ） | `x`、`y`、`z`、`perspective`、`rotate`、`opacity` |

`coloring`は一緒に使う色の組です。塗る色、その上で読ませる色、囲む線の色を指します。1つの色のことではありません。

| ID | 要件 |
|---|---|
| SS-01 | サイトが書いていないものは出力しない |
| SS-02 | 契約にない名前はビルドを止め、使える名前をメッセージで示す |
| SS-03 | 型の違う値はビルドを止める。`var()`、`calc()`などの関数は調べずにCSSへ渡す |
| SS-04 | `$unit`、`$text-size`、`$ratio`はサイトごとに一度だけ決める。段階*n*の文字は`$text-size` × `$ratio`ⁿ |
| SS-05 | スタイルは値ごとに合成し、後のものが勝つ。`coloring()`はどの色も省ける。塗りがあって文字色がないスタイルには警告を出す |
| SS-06 | プリセットは、名前が示すとおりの値を持つ |
| SS-07 | 無効な要素（`:disabled`または`aria-disabled="true"`）は、ホバーにも押下にも反応しない |
| SS-08 | ホバーは、ポインターがホバーできる環境だけで効く |
| SS-09 | `prefers-reduced-motion: reduce`では、移動も遷移時間もない。色と不透明度は変わる |
| SS-10 | フォーカス表示を変えない |
| SS-11 | 色名は、サイト自身の値、選んだ系列、canonicalの順に探して決める（「色名」を参照） |

## Presets（プリセット）

プリセットにできるのは、値を変えると名前が嘘になるものだけです。幅1900pxのフルHDは、フルHDではありません。キーカラーは色相を変えてもキーカラーなので、baseに置きます。

形は`$racetrack`、`$circle`、`$square`。縦横比（幅÷高さ）は`$aspect-sd`、`$aspect-hd`、`$aspect-scope`（12:5）、`$aspect-photo`、`$aspect-silver`（√2）、`$aspect-golden`。画面幅は`$screen-vga`、`$screen-hd`、`$screen-full-hd`、`$screen-wqhd`、`$screen-uhd-4k`、`$screen-dci-4k`です。

## Tools（道具）

道具は自分の見た目を持たず、必要な値は使う側から受け取ります。`below`、`above`、`between`（幅で分ける。下限は含み、上限は含まない）、`center-block`、`center-inside`、`wrapped-image`、`marker`、`edged-text`があります。

## Named colors（色名）

伝統色の名前は文化として共有されていますが、同じ名前でも出典によって値が違います。プリセットの基準は満たさないので、別の基準を設けます。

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

和名では、canonicalの出典をJIS Z 8102とします。JISが示すのはsRGBではなくマンセル値なので、canonicalの値は換算値であり、JISが示した値ではありません。`scss/colors/ja`に145色を両方の系列で入れています。出典、換算方法、不確かな値は[`scss/colors/ja.md`](../../scss/colors/ja.md)にあります。

## Print（印刷、構想のみ）

ここに書いたものは実装していません。サイトは1つの色を、画面用と印刷用の2つの形で持ちます。結果はインク、紙、印刷機によって変わるので、自動では換算しません。インク総量の上限もサイトが決めます。ブラウザは画面の色で印刷し、`device-cmyk()`に対応していないので、CMYKでの出力には専用の組版ソフトが必要です。

## Limits（限界）

- 1つの要素が持つ時間は1つ。`time`は、同じ要素に別の場所で書いたtransitionを置き換える。
- `press`は押せる要素のためのもの。CSS Coreはこれを検査しない。
- コントラストや、トーンが目的に合うかは判定しない。
- `@starting-style`に対応しないブラウザでは、現れる動きがなく、すぐに表示される。

HTMLで宣言する役と理由（[css-core/0.2](css-core-spec.md)）は引き続き使えますが、任意です。サイトシステムには必要ありません。

## Conformance（適合）

`conformance/site.mjs`がSS-01からSS-11を調べます。`SCSS=フォルダ`で、`scss/`の代わりに別のSass実装を調べられます。すべて通れば、その実装は`css-core/0.3`に適合します。
