# CSS Core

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
npm install playwright && npx playwright install chromium
node conformance/run.mjs    # 適合テスト（役）
node conformance/layers.mjs    # 適合テスト（層、理由、動き）
node conformance/reasons.mjs examples/reasons.html --click '[data-seat="0"]'    # 値のない理由の検出
BROWSER=firefox node conformance/run.mjs    # firefox、webkitでも実行できる
node conformance/run.mjs --brand examples/base.css,examples/brand-sea.css --scope 'class="sea"' --reason caution    # ブランド検査
```

状態：Draft。[Core Standard](https://github.com/Period-Labs/Core-Standard)に従います。ライセンスは[MIT](LICENSE)です。
