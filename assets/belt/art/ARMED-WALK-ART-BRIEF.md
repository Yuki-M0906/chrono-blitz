# 武器を持った歩行の原画 作画依頼書（画像生成担当向け）

作成 2026-11-21 / 対象バージョン v3.35.0 以降 / 依頼元: コード担当（Claude Code）

この文書だけで作業できるように書いてあります。コード・`manifest.json`・`data/`・HTML には触らないでください。必要なのは下記の画像 6 枚だけです。組み込みはコード担当が行います。

---

## 1. 何を解決するための絵か

ベルトスクロール側（NEON UPRISING）で、拾った武器を持って歩くときの絵が 3 コマしかありません。

| # | いまの問題 | この依頼で直すこと |
|---|---|---|
| 1 | 素手の歩行は 8 コマで滑らかなのに、武器を拾った瞬間に 3 コマのかくかくした歩きになる | 武器を持った歩行も 8 コマの連続した循環にする |
| 2 | 3 コマでは足運びと進む距離が合わず、足が滑って見える | 素手の歩行と同じ足運び（同じ歩幅、同じ接地）で描く |

いまの絵は `assets/belt/art/v3290/hold-<名前>.png`（6 列 × 5 行、列 1〜3 が歩行の 3 コマ）です。**このファイルは変更しないでください。** 待機・走り・ジャンプのコマは今後も使います。

---

## 2. 納品物

キャラクター 6 人ぶん、各 1 枚。

| ファイル | キャラクター | 足運びの基準にする既存画像（素手の歩行 8 コマ） | 武器の握り方の基準にする既存画像 |
|---|---|---|---|
| `assets/belt/art/v3350/holdwalk-kagura.png` | 神楽 KAGURA | `assets/sprites/design-v33/kagura-locomotion.png` のコマ 0〜7 | `assets/belt/art/v3290/hold-kagura.png` の列 0（待機） |
| `assets/belt/art/v3350/holdwalk-volt.png` | ヴォルト VOLT | `volt-locomotion.png` のコマ 0〜7 | `hold-volt.png` の列 0 |
| `assets/belt/art/v3350/holdwalk-freya.png` | フレイヤ FREYA | `freya-locomotion.png` のコマ 0〜7 | `hold-freya.png` の列 0 |
| `assets/belt/art/v3350/holdwalk-titan.png` | タイタン TITAN | `titan-locomotion.png` のコマ 0〜7 | `hold-titan.png` の列 0 |
| `assets/belt/art/v3350/holdwalk-ayame.png` | 綾女 AYAME | `ayame-locomotion.png` のコマ 0〜7 | `hold-ayame.png` の列 0 |
| `assets/belt/art/v3350/holdwalk-celine.png` | セリーヌ CELINE | `celine-locomotion.png` のコマ 0〜7 | `hold-celine.png` の列 0 |

新しいフォルダ `assets/belt/art/v3350/` を作って置いてください。既存のファイルは 1 つも上書きしません。

**考え方: 「素手の歩行 8 コマ（納品済み・合格済み）の体と足を、そのまま使う。違うのは手に持つ物だけ」です。** 足運び・体の大きさ・頭の高さ・腰の位置を新しく考える必要はありません。素手の歩行のコマと並べて、武器と腕以外が重なる絵を目指してください。

---

## 3. シートの仕様（厳守）

- 画像サイズ **2560 × 1600 px**、PNG、**背景は完全な透過**（アルファ 0）。床・影・集中線・砂ぼこり・残像は描かない。
- **8 列 × 5 行、1 コマ 320 × 320 px**。
- **列 = 歩行のコマ 0〜7**（左から右へ）。素手の歩行シートのコマ 0〜7 と同じ順番、同じ姿勢。
- **行 = 武器**（上から下へ。既存の `hold-<名前>.png` と同じ順番）。

| 行 | 武器 | 見た目（既存の `hold-<名前>.png` と `assets/belt/art/v3280/` の絵に合わせる） |
|---|---|---|
| 0 | 鉄パイプ STEEL PIPE | 灰色の金属管。片手で握り、先を斜め下か肩の高さに構える |
| 1 | 釘バット SPIKED BAT | 木のバットに釘。片手、または肩に担ぐ |
| 2 | コンバットナイフ COMBAT KNIFE | 短い刃。逆手か順手で体の前に構える |
| 3 | ネオン刀 NEON KATANA | 水色に光る刀。片手で下段か脇に構える |
| 4 | 赤バール HEAVY CROWBAR | 赤い金属のバール。片手で下げて持つ |

- 全コマ**右向き**（左向きはゲームが反転して作ります）。
- 1 コマに人物は 1 人。**人物・髪・布・武器のすべてを、そのコマの 320 × 320 の内側に収め、四辺から 6px 以上あける。** 隣のコマにはみ出さない。武器は体（手）とつながった形で描く。

### 位置の基準（全 40 コマ共通。コマの左上を (0, 0) とする）

素手の歩行シート（1 コマ 256 × 256）の絵を、**右へ 32px、下へ 30px ずらした位置**に置きます。大きさは変えません（拡大・縮小しない）。

- **床の線は y = 280**。地面に着いている足の裏を y = 280 に置く（許容 ±1px）。
- **骨盤（腰）の中心は x = 160**（許容 ±3px）。上半身が傾いても腰は動かさない。その場で足踏みしている状態を描く。
- **体の大きさは素手の歩行シートと同じ。** 頭頂の位置（y）は下表のとおり。

| キャラクター | 歩行中の頭頂の位置（y） | 8 コマの中での差 |
|---|---|---|
| 神楽 | 39〜43 | 4px 以内 |
| ヴォルト | 46〜50 | 4px 以内 |
| フレイヤ | 42〜46 | 4px 以内 |
| タイタン | 36〜40 | 4px 以内 |
| 綾女 | 37〜41 | 4px 以内 |
| セリーヌ | 39〜43 | 4px 以内 |

（頭頂は「髪を含む体の最上端」です。肩に担いだ武器や振り上げた武器は、この高さの計算に入れません。武器が頭より上に出るのはかまいません。）

---

## 4. 動きの内容

### 足と体（素手の歩行と同じ）

素手の歩行シートのコマ 0〜7 と同じです。念のため要点を書きます。

| コマ | 脚 | 体の高さ |
|---|---|---|
| 0 | 右足が前でかかと着地、左足が後ろでつま先立ち（いちばん開く） | 最も低い |
| 1 | 右足に体重が乗る。左足が地面を離れる | やや低い |
| 2 | 右足 1 本で立つ。左足が横を通過 | 最も高い |
| 3 | 左足が前へ振り出される | やや高い |
| 4〜7 | 0〜3 の左右を入れ替えた同じ動き | 同上 |

- どのコマも、少なくとも片足が y = 280 に着いている。
- 歩幅と、接地した足が 1 コマで後ろへ動く量は、素手の歩行と同じ（下表。コマ 0 と 4 で測る）。

| キャラクター | 歩幅（前足のかかと〜後ろ足のつま先） | つま先〜つま先 | 接地した足が 1 コマで後ろへ動く量 |
|---|---|---|---|
| 神楽 | 78 px | 116 px | 29 px |
| ヴォルト | 95 px | 140 px | 35 px |
| フレイヤ | 69 px | 104 px | 26 px |
| タイタン | 55 px | 96 px | 24 px |
| 綾女 | 88 px | 132 px | 33 px |
| セリーヌ | 77 px | 116 px | 29 px |

許容は歩幅 ±6px、つま先〜つま先 ±10px、1 コマの量 ±8px（4 回の量がばらつかないこと）。素手の歩行シートの足をそのまま使えば、自動的に満たします。

### 手と武器（ここが新しく描く部分）

- **キャラクター本来の武器は描かない。** 神楽の刀、フレイヤの氷の大剣、綾女の扇、セリーヌのレイピアは持たせません（鞘や背中の飾りが待機の絵にある場合は、既存の `hold-<名前>.png` の列 0 に合わせる）。素手の歩行シートには本来の武器が描かれているので、**その武器を消して、拾った武器に持ち替えた絵**にしてください。
- **武器の握り方は、既存の `hold-<名前>.png` の列 0（待機）の同じ行に合わせる。** 持つ手（右手か左手か）、握る位置、武器の向きを 8 コマを通して変えない。歩きながら構えを解かない。
- 武器を持つ腕は、歩きに合わせてごく小さく揺れる程度（武器の先端の位置が、8 コマの中で上下左右とも 12px 以内）。大きく振り回さない。
- 武器を持たない腕は、脚と逆に小さく振る（素手の歩行と同じ）。
- 武器の大きさ・色・形は、同じ行の 8 コマで同じ。**行が違えば武器だけが違い、体と足は同じ**になるのが理想です（同じキャラクターの 5 行を重ねたとき、足の位置がそろう）。
- 髪・マフラー・マント・帯・コートの裾は、素手の歩行と同じ揺れ方。コマ 7 からコマ 0 へ自然につながること。

---

## 5. キャラクターごとの注意

- **神楽**: 本来の刀を持たせない。行 3 のネオン刀は水色に光る別の刀なので、神楽の刀（鋼色）と見分けがつく色にする。
- **ヴォルト**: もともと素手なので、素手の歩行の絵に武器を足す形になる。握る手は `hold-volt.png` に合わせる。
- **フレイヤ**: 氷の大剣を持たせない。マントの裾が足裏を隠さないようにする。`hold-freya.png` の歩行は武器を肩に担いでいるので、担ぎ方をそれに合わせる。
- **タイタン**: 金色の大きな籠手はそのまま。籠手の手で武器を握る。歩幅は小さく、重い歩き。
- **綾女**: 扇を持たせない。**武器攻撃の絵（`v3280/wp-ayame.png`）は体が約 1 割小さく描かれていました。今回は必ず素手の歩行シートと同じ大きさで描いてください。**
- **セリーヌ**: レイピアを持たせない。コートの裾は脚の動きに合わせて揺らすが、足裏を隠さない。

全員共通: 表情は待機と同じ。光は左上から。輪郭線の太さと塗りの段数は既存シートに合わせる。

---

## 6. 生成のしかた（推奨手順）

1. 素手の歩行シート（`<名前>-locomotion.png`）のコマ 0〜7 と、`hold-<名前>.png` の列 0 の該当する行を、参照画像として読み込む。
2. **1 つの武器につき 8 コマを 1 回の生成で横一列に描く。** 1 コマずつ別々に生成しない（大きさと顔がそろわなくなる）。
3. 5 つの武器を同じ要領で描く。2 行目以降は、1 行目の結果も参照に入れて体の大きさと足の位置をそろえる。
4. 透過にし、各コマを 3 章の基準（床 y = 280、腰 x = 160）に合わせて配置し、2560 × 1600 の 1 枚にまとめる。
5. 7 章の検査を自分で行い、外れたコマは描き直すか位置を直す。1 人ぶんの検査を済ませてから次の人へ進む。

### 生成プロンプトのひな形（英語。`{…}` を置き換える）

```
Sprite sheet for a 2D side-scrolling beat 'em up, clean cel-shaded anime style, exactly matching the attached reference character
({character}: {one-line design summary}). Same face, hair, outfit, colours, body proportions, line weight and shading as the reference.

Eight consecutive frames of ONE continuous walk cycle, facing right, single row, identical scale. The legs, feet, hips, torso and head
are EXACTLY as in the attached eight walk frames (same poses in the same order): 1 right heel strikes ahead, 2 weight onto the right
foot, 3 standing on the right leg while the left knee passes, 4 left leg swinging forward, 5 left heel strikes ahead, 6 weight onto
the left foot, 7 standing on the left leg while the right knee passes, 8 right leg swinging forward. Frame 8 leads back into frame 1.

The ONLY difference from the walk reference: the character does NOT carry {own weapon}; instead the character grips {pickup weapon:
a grey steel pipe / a wooden bat studded with nails / a short combat knife / a glowing cyan katana / a red steel crowbar} in the
{right/left} hand, held exactly as in the attached standing reference, guard kept up. The weapon keeps the same size, grip and angle
in all eight frames and moves only slightly with the step. The free arm swings a little, opposite to the legs.

Walking IN PLACE: hips at the same horizontal position in every frame, the supporting foot always on the same ground line.
Full body and the whole weapon in every frame with clear empty space around them, nothing cropped, frames not touching each other.
Plain flat background for clean cut-out, no ground, no shadow, no speed lines, no dust, no text, no frame borders.
```

---

## 7. 納品前の検査（数値。全部満たすこと）

各ファイルについて確認してください。

1. 画像は 2560 × 1600、RGBA。背景に半透明のもやが残っていない。
2. 40 コマのそれぞれで、不透明な画素が四辺の 6px 以内に無い。
3. 各コマの不透明な画素は 1 つのつながった塊になっている（離れた破片が無い。武器が手から離れていない）。
4. 全コマで、絵の最下端が y = 279〜281。
5. 腰の高さ（体の高さの 48〜66% の帯）で不透明画素の横位置の中央値を取ると、全コマで x = 157〜163。武器が帯にかかって値がずれる場合は、武器を除いた体で測る。
6. 頭頂（武器を除く体の最上端）が 3 章の表の範囲に入り、同じ行の 8 コマの差が 4px 以内。
7. コマ 0 と 4 の歩幅、つま先〜つま先が 4 章の表の値（許容内）。接地している足のつま先が 1 コマで左へ動く量が、4 回とも表の値 ±8px。
8. 0 と 4、1 と 5、2 と 6、3 と 7 で、足の開きの差が 8px 以内、頭頂の高さの差が 2px 以内。
9. 同じ行の 8 コマで、武器の長さの差が 4px 以内、武器の先端の位置の動きが上下左右とも 12px 以内。
10. **素手の歩行シートの同じコマと重ねたとき（右へ 32px、下へ 30px ずらして）、足・脚・胴・頭がほぼ重なる。** 体の高さの差が 3px 以内。
11. 同じキャラクターの 5 行で、同じ列の足の位置（最下端の左右の端）の差が 6px 以内。
12. 0→1→…→7→0 を 1 コマ 6 フレーム（タイタンは 7 フレーム）で連続再生して、脚の前後が入れ替わる順番が正しく、武器ががたつかない。
13. `hold-<名前>.png` の列 0（待機）と並べて、同じ人物が同じ武器を同じ持ち方で持っているように見える。

検査の結果（各コマの最下端・頭頂・腰の x、歩幅、前足と後ろ足のつま先の x、武器の長さと先端の位置）を `assets/belt/art/v3350/holdwalk-report-<名前>.json` に、使ったプロンプトを `assets/belt/art/v3350/holdwalk-prompts-<名前>.json` に保存して、一緒に置いてください。

---

## 8. やらないこと

- コード、`manifest.json`、`data/` フォルダ、HTML には触らない。ビルドもしない。
- 既存の画像（`hold-<名前>.png`、`wp-<名前>.png`、`<名前>-locomotion.png` など）を描き直したり上書きしたりしない。
- 新しい衣装・配色・表情を足さない。武器の種類や形を変えない。
- 走り・ジャンプ・攻撃・掴み・投げ・固有技の絵は今回の対象外（武器を持った走りは既存の 1 コマをそのまま使います）。

## 9. 参考: 納品後の予定と容量

- 6 枚で 20〜25MB の見込みです。新しい配布パック（`belt-v3350`）に入れます。1 枚が 8MB を超える場合は知らせてください。
- 組み込み後は、既存の `hold-<名前>.png` の列 1〜3（歩行の 3 コマ）を使わなくなります。待機・走り・ジャンプの列は使い続けます。
- 既存の歩行 3 コマの実測（原画 px。床の線 y = 280、腰 x = 159〜172 でコマごとにばらつき、頭頂は 44〜57）は、今回の基準より体が約 2〜4% 小さく描かれています。**今回は素手の歩行シートの大きさに合わせてください。** 待機（列 0）との大きさの差は、コード側で吸収します。
