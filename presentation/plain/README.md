# 無難

サイトが何も決めていないときの見た目です。読めて、押せて、どのサイトにも似ている状態を目指しています。CSS Coreの契約の外にあり、使わなくても、差し替えてもかまいません。

```scss
@use 'css-core/presentation/plain';                                       // 無難のまま
@use 'css-core/presentation/plain' as plain with ($space: 1.5, $key: #595857);   // 無難からの差だけを書く
```

HTMLの要素にそのまま効きます。クラスは要りません。並べるものには`plain.cards`、目立たせないボタンには`plain.$button-quiet`を使います。サイトのpartsは、どれだけ短いセレクターでも、無難より強くなります。

## 起点

ほかの数は、すべてこの9つの何倍か、または色の混ぜ具合で書いています。書くのは「無難の何倍か」で、色は色そのものです。

| 名前 | 無難の値 | 動かすと |
|---|---|---|
| `$text` | 1rem（ブラウザの設定に従う。多くは16px） | 文字と、すべての長さ |
| `$step` | 見出し1段で1.25倍 | 見出しの段差。0なら全部同じ大きさ、2なら1段で2段分 |
| `$lead` | 1.7 | 行間と、行を単位にした余白 |
| `$space` | 本文1行 | 余白 |
| `$round` | 文字の1/4 | 角の丸み |
| `$time` | 0.2秒 | 動きの時間。押したときは、その半分 |
| `$ink`、`$ground`、`$key` | `#1a1a1a`、白、藍色`#165e83` | 文字、地、キーカラー |

Sassで決めた起点は、CSSの変数`--plain-text`、`--plain-space`などとして出ます。ブラウザの中で変えても、全体がついてきます。

## 根拠のある値

| 値 | 根拠 |
|---|---|
| 本文16px、行間1.7、小さい文字も14px以上 | [デジタル庁デザインシステムのタイポグラフィ](https://design.digital.go.jp/dads/foundations/typography/) |
| 1行は40字まで、行間1.5以上、両端をそろえない | [WCAG 2.2 達成基準1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation)（AAA） |
| 文字のコントラスト4.5以上 | [WCAG 2.2 達成基準1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) |
| 入力欄の枠のコントラスト3以上 | [WCAG 2.2 達成基準1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast) |
| ボタンと入力欄の高さ44px以上 | [WCAG 2.2 達成基準2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)（AAA） |
| 案内のリンクなどの高さ24px以上 | [WCAG 2.2 達成基準2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) |

`conformance/plain.mjs`が、見本ページでこれらを調べます。起点を変えたサイトで保たれるとは限りません。とくに色を変えたら、コントラストを確かめてください。

## 慣習か判断による値

次の値には、広く使われているという以上の根拠がありません。「最適」だとは言えないので、好みで変えてください。

- 見出しの段差1.25、太字の見出し
- 余白の量（続くものの間は1行、見出しの後は半行、章の前は2行）
- 角の丸み、線の太さ（文字の1/16）、動きの時間
- 下線のある色つきのリンク、塗ったボタン、上に名前と案内、下に補足という並び
- キーカラーの藍色

## 限界

- 段落の間は1行空けます。WCAG 1.4.8は、行間の1.5倍以上の段落間隔も求めています。
- 暗い配色は用意していません。
- `pow()`と`color-mix()`に対応したブラウザが必要です。
