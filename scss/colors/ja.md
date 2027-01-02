# 和名の出典

`ja.csv`は、JIS Z 8102:2001「物体色の色名」の慣用色名のうち、和色名145色です。147色のうち金色と銀色は、マンセル値がないため入れていません。

どちらの系列の値も、JISが定めたRGB値ではありません。

| 列 | 中身 | 出典 |
|---|---|---|
| `munsell` | JISが示すマンセル値 | JIS Z 8102:2001。規格の本文ではなく、公開された一覧から取り、もう1つの一覧と全件を照合した：[一覧（CC0）](https://github.com/carrabre/traditional-japanese-colors-jis-cc0)、[照合した一覧](https://colors.japanesewithanime.com/japanese-colors/jis-colors) |
| `canonical` | `munsell`をsRGBに換算した値 | `tools/munsell.py`。マンセル表色系の測色データ（[colour-science](https://www.colour-science.org/)）でC光源のxyYにし、BradfordでD65に合わせてsRGBにする |
| `compatible` | その名前でWebに広まっている値 | [原色大辞典「日本の伝統色」](https://www.colordic.org/w)。同じ値を持つ[wanoiro-react](https://github.com/tris5572/wanoiro-react)と[なでしこ3用の色定数（CC0）](https://github.com/snowdrops89/nako3_plugin_TraditionalColor)から集め、一部を原色大辞典と照合した |
| `compatible_name` | 出典での名前が違うときの名前 | 同上 |

## 注意が要る値

- **JISの本文で確かめていない2色**：2つの一覧が食い違った。煤竹色は、ほかの一覧と合う9.5YR 3.5/1.5とした。黒茶は2.5YR 2/1.5と5YR 2/1.5に割れ、2.5YRとした。
- **sRGBで表せない13色**：珊瑚色、蜜柑色、山吹色、向日葵色、鬱金色、黄色、蒲公英色、黄緑、深緑、青緑、浅葱色、納戸色、青。`canonical`は、sRGBの範囲に切り詰めた値。
- **読みが違う色**：`compatible`の紅色（べにいろ）は、出典では紅（くれない）。
- **同じ字の2色**：菖蒲色は「しょうぶいろ」と「あやめいろ」があるので、`しょうぶ色`、`あやめ色`とした。

誤りを見つけたら、`ja.csv`を直して次を実行してください。

```sh
python3 tools/munsell.py scss/colors/ja.csv --write
node tools/build-names.mjs scss/colors/ja.csv scss/colors/_ja.scss
```
