# CSS Core

サイトの決まりを`base`に一度だけ書き、`parts`からは名前で呼ぶだけにするための仕組みです。CSS Coreが持つのは、仕組みと、書いてよい名前（契約）です。レーストラック形やフルHDのように誰にとっても同じ定義と、和名は、契約の外のライブラリとして添えています。キーカラーや「上質」などの見た目は持ちません。

```scss
// base.scss   サイトの決まり
@forward 'css-core/scss' with ($unit: 1em);
@use 'css-core/scss' as core;

$key: core.coloring($fill: #14536b, $text: white);
$button: core.style((
  coloring: $key,
  shape: core.$racetrack,
  space: (inside: .5 1.5),
  hover: (coloring: (fill: #0c3a4c)),
));
```

```scss
// parts.scss   名前を呼ぶだけ
@use 'base';
button { @include base.apply(base.$button); }
```

契約にない名前や型の違う値を書くと、使える名前を示してビルドが止まります。単位のない数は、サイトが決めた基準（余白なら`$unit`）の何倍かを表します。基準を決めずに使うと止まります。出力は普通のCSSです。

使うときは、サイトのフォルダに`css-core`という名前で置きます。

```sh
git clone https://github.com/Period-Labs/CSS-Core css-core
npm install sass
npx sass -I . parts.scss parts.css
```

### 無難から始める

CSS Coreは見た目を決めないので、それだけでは文章が並ぶだけです。まだ何も決めていないサイトのために、「無難」というPresentationを添えています（[値の根拠](presentation/plain/README.md)）。サイトは、無難からの差だけを書きます。

```scss
// site.scss   無難の何倍かで書く。何も書かなければ無難のまま
@use 'css-core/presentation/plain' as plain with (
  $space: 1.5,      // 余白を1.5倍
  $lead: 1.18,      // 行間を1.18倍
  $key: #595857,    // キーカラー
);
```

[見本ページ](examples/plain/index.html)は、同じHTMLのまま[無難](examples/plain/plain.scss)と[上質](examples/plain/refined.scss)を切り替えられます。

地の色が違う「場」と、並べ方も用意しています。クラスは付けず、サイトのセレクターに渡します。

```scss
main { @include plain.bands; }                            // 節を画面の端まで広げる
section { @include plain.band; }
.night { @include plain.field(#16262c, #f3ecd2); }        // 地と文字。リンクもボタンもついてくる
.rooms ul { @include plain.cards(15, 1); }                // 1枚15字以上で、入るだけ横に
```

性格の違う3つの例があります。[静かな宿](examples/inn/)、[詰まった受付台帳](examples/desk/)、[にぎやかな夜市](examples/fair/)で、内容は架空です。

### 画面の幅

幅で変わる値は、値の中に書けます。`base`に書いておけば、`parts`は名前を呼ぶだけで済みます。

```scss
@use 'css-core/scss' as core with ($unit: 1em);

$card: core.style((
  space: (inside: core.when(core.room-below(20em), .5, 1)),   // 置かれた場所が20文字分より狭ければ.5、そうでなければ1
));
.side { @include core.room; }                                 // この場所の幅を測る
.side .card { @include core.apply($card); }
@include core.room-below(20em) { .card img { display: none; } }   // 値でなく規則を変えるとき
@include core.below(640px) { nav { display: none; } }             // ページ全体の幅で分けるとき
```

画面の大きさは、`core.$fhd-ls`（長辺1920px）、`core.$fhd-ss`（短辺1080px）のように名前で使えます。

### 和名

145色を、JISからの換算値（`canonical`）と、Webで見慣れた値（`compatible`）の2系列で持っています（[出典](scss/colors/ja.md)）。サイトは自分のセットを重ねられます。

```scss
// colors.scss   このサイトの色名
@forward 'css-core/scss/colors/ja' with (
  $prefer: compatible,
  $own: (
    '藍色': canonical,      // この色だけ系列を変える
    '桜色': #fbe4e6,        // サイト独自の値にする
    '暖簾の藍': #14536b,    // 名前を足す
  )
);
```

`@use 'colors' as 色名;`で読み込み、`色名.$藍色`や`色名.color('暖簾の藍')`で使います。

- [仕様（英語・正本）](docs/css-core-site-spec.md) / [日本語訳](translations/ja-JP/css-core-site-spec.md)
- [この形にした理由と、退けた案](translations/ja-JP/2027-01-02-css-core-site-system-decision.md)、[「無難」についての決定](translations/ja-JP/2027-01-02-css-core-plain-decision.md)、[場と並べ方についての決定](translations/ja-JP/2027-01-02-css-core-fields-decision.md)
- [見本サイト](examples/site/)：[トーン「上質」](examples/site/tones/_refined.scss)、[色名](examples/site/_colors.scss)、[base](examples/site/_base.scss)、[parts](examples/site/parts.scss)

```sh
npm install --no-save sass playwright && npx playwright install chromium
npx sass --no-source-map examples/site/parts.scss examples/site/parts.css
node conformance/site.mjs     # 適合テスト（サイトシステム）
node conformance/plain.mjs    # 「無難」の検査
```

## 任意：HTMLで役と理由を宣言する

要素がデザインの中でどういう位置にあるかに名前を与え、どこでも同じように振る舞わせるCoreです。見た目も、役の選び方も決めません。「なぜこの見た目、この動きなのか」という理由を要素に宣言し、6つの入力（形状、余白、色、文字、効果、動き）の値に結びつけます。

| 役 | 位置 | HTML |
|---|---|---|
| key | 通常の流れの中（基本トーン） | 何も書かない |
| primary key | その中で第一 | `data-key="primary"` |
| secondary key | その中で従 | `data-key="secondary"` |
| strike | 流れから外れ、注意を引く | `data-strike` |

```html
<div class="panel">                  <!-- 普段の画面：削除は従 -->
  <button data-key="primary">保存</button>
  <button data-key="secondary">削除</button>
</div>
<div class="panel" data-reason="caution">          <!-- 注意を要する場面：ここでは削除が第一 -->
  <p data-strike>削除すると元に戻せません。</p>
  <button data-key="primary">削除する</button>
  <button data-key="secondary">キャンセル</button>
</div>
```

`caution`はCSS Coreの語彙ではなく、[利用ベース層の例](examples/base.css)です。理由は、このようにCoreの外で、その理由が決める値だけを渡して定義します。

レイヤーは次の順に強くなります。自分のレイヤーを先に読み込むページでは、最初にこの宣言を書いてください。

```css
@layer reset, base, components, css-core, utilities;
```

- [仕様（英語・正本）](docs/css-core-spec.md) / [日本語訳](translations/ja-JP/css-core-spec.md)
- [役を3つにした理由と、退けた案](translations/ja-JP/2026-12-25-css-core-roles-decision.md)
- [要素が理由を宣言することにした経緯と、退けた案](translations/ja-JP/2027-01-01-css-core-reasons-decision.md)
- [理由を付け外しできる例](examples/reasons.html) / [その理由と値](presentation/example.css)
- [2ブランドの例](examples/two-brands.html)

```sh
node conformance/run.mjs    # 適合テスト（役）
node conformance/layers.mjs    # 適合テスト（層、理由、動き）
node conformance/reasons.mjs examples/reasons.html --click '[data-seat="0"]'    # 値のない理由の検出
BROWSER=firefox node conformance/run.mjs    # firefox、webkitでも実行できる
node conformance/run.mjs --brand examples/base.css,examples/brand-sea.css --scope 'class="sea"' --reason caution    # ブランド検査
```

状態：Draft。[Core Standard](https://github.com/Period-Labs/Core-Standard)に従います。ライセンスは[MIT](LICENSE)です。
