# NEON UPRISING — Stage 1〜8 ＋ Bonus / v4.2.1

## v4.2.1 GRAVE TIDE の猶予と検査の修正

- 最終形態の吸収は、緑の刻印が出てから 36 フレーム後に判定する（v4.2.0 は 20）。刻印 1 / 45、判定 37 / 81、技の長さは 93 のまま。時刻は `requiem.js` の `revenantTick`、予告は `sunrise-film.js`、無敵の終わりは `last-act.js`。変えるときは 3 か所と検査 2 本（`verify-eclipse-art-v400`、`verify-eclipse-v400`）をそろえる。
- `verify-eclipse-v400.cjs` の自動操作は、最終戦の第 1〜4 段階で「危険地図」を使う（予告された攻撃の時刻・場所・高さを計算し、歩くか跳ぶかを決める）。第 5 段階とほかの区画は旧方式。経緯は HTML 冒頭の [BOT-447]。
- 音声の検査 3 本は `assets/voices/sunrise/` と `requiem/` の 36 本も数える。`verify-fixes-v401.cjs` は sun- / rq- の絵をすべて外して、結末の全区間、戦闘、変身、幕間 8 場面を描く。

## v4.2.0 REQUIEM / TWO KNOCKS

- 08 ECLIPSE CITADEL の通常プレイで自動発動。歴代6人の発狂モードは開幕から追撃があり、残り体力70％以下で覚醒する。超発狂モードは中央動力炉で3組の専用連携。2人の予告線を見て攻撃を誘い、同士討ちを狙える。片方が倒れると相方が加速する。
- 首領の残り10％の猛攻をしのぎ、HPを1まで削るとゾンビ化する。屋上での最終形態は1260 HP。三連跳躍の照準は毎回更新される。吸収は命中時のみ92 HP回復する。通常の最終面クリアは13 K.O.のまま。
- ルカとミーシャの回想、非常扉、点検口、主人公別の結末、スタッフロール、二人の再会へ続く。Enter、Space、J、Z で台詞や場面を一つずつ送れる。二人が生きて要塞地下に残るところまで。エクストラステージは未収録。
- 主な追加は `requiem.js` の連携・変身技・画像準備・台詞進行。最終章の物語は `FirstLight.timeline()` で管理。最終形態は画面上の第IV段階、内部 phase=5（4は第III段階の残り10％）。デバッグでは一撃決着のため変身を省略。
- 絵12枚と生成指示は `art/requiem/`、音声17本は `../voices/requiem/`。配布時は HTML と `data/` 全42本が必要。追加は requiem-cast.js、requiem-story.js、requiem-dialogue.js。ビルドと検査は下の保守用メモを参照。

## v4.1.1 開発用の動作確認

- ベルト側のキャラクター選択画面で右上の版番号をクリック、または F2。再度同じ操作で解除。ゲーム選択へ戻ると自動でOFF。スコアは通常の最高記録に保存されない。
- 無敵、時間切れなし、主人公の攻撃で敵を一撃撃破。緊急技（L / C）は消費ゼロの全画面攻撃。車の両側を壊すルールは維持。
- 最終ボスの段階変化は省略し、撃破から決着演出に入る。過熱、屋上、残り10％、ゾンビ化の検査はOFFで行う。
- `node tools/verify-debug-v411.cjs` でデバッグの通しと通常モードへの復帰を確認。詳細は HTML 冒頭の [DEBUG-435] 以降。

## v4.1.0 THE LAST PARADE / LAST HEARTBEAT

ゲーム選択の右下で 08 ECLIPSE CITADEL を選択し、NEON UPRISING で出撃。通常進行ではステージ7着陸後に引き継ぐ。敗北時の再挑戦は最終面の最初から。

- 歴代ボス6戦のあと、中央動力炉で VOSS＋DRAKE、SHOGUN＋MALAKOV、MAW＋VESPER の複製体を迎え撃つ。最大体力は再戦相手の30％。複製体の攻撃が相方に命中すると CROSS FIRE で500点。動力炉を抜けた先に最終決戦がある。
- ルカとミーシャは支配装置で操られている。各940 HPを削り切ると一時的に戦闘不能。過熱時に再起動し、屋上で切り離される。クリア条件はアイゼンヴァルトの撃破。最終面単独での加算は13 K.O.。
- 最終ボスは3150 HP。三位一体 → 1574で過熱 → 850で崩落・屋上 → 315で最終猛攻。大ダメージでも節目は飛ばさない。中央の光柱や機械腕には奥行き移動、地上の衝撃波にはジャンプが有効。
- 戦闘前の演出は Enter または Space で短縮。決着後の救出、脱出、主人公別の夜明け、スタッフロール、髪飾りの各場面は Enter、Space、J、Z で次へ。最後にもう一度押すとゲーム選択へ。

### 保守用メモ

- ベルト側は `engine.js`、`eclipse.js`、`last-act.js`、`sunrise-art.js`、`sunrise-film.js`。BGM は `../audio/eclipse.js`。演出、戦闘、入力は60 Hz。進行順は `eclipse.route` で判別する。旧ID `krauss` はアイゼンヴァルトの内部キーとして残した。
- 追加絵23枚は `art/sunrise/`、画像生成時の指示は同じ場所の `prompts.json`。音声19本は `../voices/sunrise/`。詳細な作業履歴と検査方法は `ai_studio_code.html` 冒頭の [LAST-427] 以降。
- プロジェクト直下で `node tools/build-sprites.mjs`。新規パックは `data/sunrise-{cast,citadel,story,dialogue}.js`。他の35本も引き続き必要。
- 確認は `node tools/verify-eclipse-v400.cjs`（6人通し）、`node tools/verify-eclipse-art-v400.cjs`（戦闘・絵・分岐）、`node tools/verify-sunrise-audio-v410.cjs`（音声・楽曲）。過去版の節は当時の仕様。

## v4.0.1 ECLIPSE CITADEL の小修正

- 説明画面・ボス紹介・エンディングは、絵が読み込めていなくても暗い地に文字だけで進む（`eclipse.js` の `card()` と `ending()`）。
- 第 1〜6 戦で、最後の残機で倒れた後にボスが倒れた場合は主人公が起き上がる（`engine.js` の update、`reviveForClear`）。残機がある場合の復帰は従来どおり。
- ボス撃破後の GO は `eclipse.js` の 1 つだけ。残り時間の輪は 000 で空。ステージ 7 のボス紹介の見出しは「BOSS / CB-707」。クラウスの断末魔はポーズ解除で鳴り直さない。エンディングの案内は「ENTER / SPACE」。
- 検査は `tools/verify-fixes-v401.cjs`。旧版（v4.0.0）の HTML を引数に渡すと 7 件すべてを不合格として検出する。

## v4.0.0 日蝕要塞 ECLIPSE CITADEL

ステージ7の着陸後に決定するか、ゲーム選択画面右下「ベルト開始」から STAGE 8 を選ぶ。最初の6戦は1戦120秒。倒したら回復し、右端へ進む。赤い予兆は上下に避け、床の衝撃波はジャンプ。足元が金色に光る間はボスの反撃に備える。最後の240秒はクラウス、ルカ、ミーシャを順不同で全員倒す。敗北後の再挑戦は第1戦から。

- `engine.js` のステージ番号は7。共通の攻撃・被弾・投げ・残機・フィニッシュ処理に `eclipse.js` の7区画、ボスの行動、回復、危険範囲、専用HUD、夜明けの結末を接続した。
- `EclipseStage.roster` は再戦6体とクラウスの体格・体力・技順、`arts` と `awaken` は技名と覚醒技。最終戦の双子は各216px。描画は `krauss.js` と `eclipse-twins.js`。原画と制作記録は `art/eclipse/`、登録は `art/manifest.json`、専用3曲と効果音は `../audio/eclipse.js`。
- ルートで `node tools/build-sprites.mjs` を実行する。配布物は `ai_studio_code.html` と `data/` の全35パック。案内ページは `index.html`。HTML冒頭の [FINAL-416] 以降に個別仕様を記載した。
- Chrome と Playwright で `node tools/verify-eclipse-v400.cjs` を実行すると、通常入力で6人の通しを確認できる。`node tools/verify-eclipse-art-v400.cjs` は検査用の状態を設定し、全7区画の攻撃、覚醒と最後の3人の撃破順6通りを確認する。画面を残す場合は順に `ECLIPSE_SHOTS` と `ECLIPSE_ART_SHOTS`、ブラウザの場所は `CHROME_BIN` で指定する。

## v3.51.2 ルカとミーシャの表示サイズ

3・6・7面で共通の基準身長を196pxから216pxへ拡大。足元を固定し、影・炎・機内の攻撃軌跡を体格に合わせた。`twinHeight` が現在の表示高で、`twinDetailScale` の分母の196は旧作画の計測基準。戦闘に使う倍率と間合いは変更していない。検証手順は下記と同じ。

## v3.51.1 ルカとミーシャの衣装別の縮尺

ステージ3・6・7で二人の基準身長を196pxに統一。身長は `art.js` の `BeltArt.twinHeight`、原画の切り出しと支点は `twinCels`、歩行は `twinWalkMarks`、機内の跳び蹴りと吹き飛びは `flight-bosses.js` の `drawTwin` を参照。投げの間合いにも使う `actor.scale` はそのままにして、原画ごとの立ち姿の寸法を `twinScale` に渡す。

新規原画と作画時の指示は [art/twins-v3511](art/twins-v3511/) に保存。リポジトリのルートで `node tools/build-sprites.mjs` を実行後、`node tools/verify-twins-v3511.cjs` で再検査できる。画像の出力先は環境変数 `TWINS_SHOTS` で指定する。v3.51.0 の音響更新の記録は本体冒頭の [VOICE-407] ～ [BUILD-410] を参照。

## v3.50.0 全ステージの接地と演出

変更履歴は `../../ai_studio_code.html` 冒頭の [AUDIT-400] ～ [AUDIT-406] を参照。表内のファイルはこのディレクトリを基準に記載。

| 編集対象 | 参照先 |
| --- | --- |
| 章の紹介、ボス登場、勝利、対戦の超必殺、決着時のカメラ | `cinema.js` の `StreetCinema`。対戦の呼び出し元は本体の `Game.drawSuperCutin` |
| カットイン原画、生成時の指示 | `art/cinema-v3500/` のJPEG 7枚と `prompts.json`。画像IDは `art/manifest.json` の `v3500-` で始まる項目 |
| 街と工場の継ぎ目、リゾートの水面、車窓と列車の扉、刑務所の前景 | `art.js`。乗車位置、シーンの切り替えと足元の影は `engine.js` |
| 車体と退場、リフトと落雷、荷物・機体と飛行 | `breaker-yard.js`、`skyhook.js`、`flight.js` |
| 対戦と共通の動作、投げと対戦背景 | `../sprites/renderer.js`、`../sprites/throws.js`、`../stages/renderer.js` |

### 素材の差し替えと検査

原画を変更するときは、`StreetCinema.cast`、`rivals`、`subway` の順でシート名・行番号・行数・目線の座標・左右反転・表示位置を確認する。座標は各行の左上基準。海辺の双子には二人の顔が一緒に収まる `mirage.jpg` を使用する。ステージ6と7はそれぞれの既存の専用画を使用する。

ルートで `node tools/build-sprites.mjs` を実行する。今回は既存の `data/boss-climax.js` に画像を追加した。配布は本体と同じ版の `data/` 全体を揃える。

ChromeとPlaywrightがある環境で下記を実行する。検査中はゲームを自動操作する。ゲームの進行検査と描画検査は目的が異なる。

- `node tools/verify-cinema-v3500.cjs` で導入、超必殺、9組のボス、地下鉄、決着と波の画面被覆を確認。任意の `CINEMA_SHOTS` に画像を保存できる。
- `node tools/verify-belt-art.cjs` で埋め込み元との同期、`node tools/verify-motion-v3480.cjs` で共通人物とステージ1〜6の進行を確認。後者は主要な動作を短時間で検査するため、体力維持と敵への直接ダメージを使用する。
- `node tools/verify-flight-v3490.cjs` と `node tools/verify-breaker-yard.cjs` で主人公6人のステージ7と車破壊の進行を確認する。

## v3.49.0 MIDNIGHT EXPRESS

ステージ6から続行するか、ゲーム選択画面右下の「ベルト開始」からステージ7を選択する。空港前から搭乗橋までが6区画、機内の普通客室から操縦室までが6区画。全26戦で75人を倒す。第9区画の中ボスはCAに扮したルカとミーシャ。第12区画のドレイク機長を倒すと、選んだ主人公が操縦を引き継ぐ。着陸は自動で進み、到着後にクリアが確定する。

| 担当 | 編集するファイル |
| --- | --- |
| 進行、敵、アイテム、次の戦闘が始まる位置 | `engine.js` の `FLIGHT_AREAS`、`FLIGHT_ENEMIES`、`FLIGHT_LOOT`、`StreetGame` |
| 背景、空港設備、雲、搭乗と離着陸、機内の環境音 | `flight.js` と `art/flight-v3490/` |
| 一般敵6種、各4配色・16コマ | `flight-crew.js` と `art/flight-v3490/crew-*.png` |
| 双子と機長、各30コマと登場カット | `flight-bosses.js` と `art/flight-v3490/boss-*.png` |
| BGMと音声 | `../audio/engine.js` の曲9〜11、`../voices/manifest.json` と `../voices/CREDITS.md` |

画像の登録は `art/manifest.json`。プロジェクト直下で `node tools/build-sprites.mjs` を実行し、本体と `data/` を同時に更新する。Chrome と Playwright のある環境では `node tools/verify-flight-v3490.cjs` で主人公6人の開始から着陸までを検査できる。任意の環境変数 `CHROME_BIN` でブラウザの場所、`FLIGHT_SHOTS` で画面の保存先を指定できる。

## v3.48.0 登場人物の動きと接地

主人公6人の着地と掴み・膝蹴りは `../sprites/design-v33/landing.png` と `../sprites/design-v33/clinch.png` を参照。各シートは320×256の6列×4行で、左から神楽、ヴォルト、フレイヤ、タイタン、綾女、セリーヌ。各列を上から再生する。対戦と共通の接地補正と投げの補間は `../sprites/renderer.js` と `../sprites/throws.js` にある。

`engine.js` で着地、掴み、上昇技、敵の降下、決着時のスロー中の移動を更新する。敵の姿勢と装備の位置は `art.js`、ステージ5のボスは `skyhook.js` を参照。詳細な修正記録は `../../ai_studio_code.html` 冒頭の [ANIM-383]〜[DOC-389] にある。

ルートで `node tools/build-sprites.mjs` を実行した後、ChromeとPlaywrightがある環境で `node tools/verify-motion-v3480.cjs` を実行する。環境変数 `MOTION_SHOTS` に出力先を設定すれば、連続画像と各ボスの攻撃画面を保存できる。ステージ検査は体力と時間を補い、検査用のダメージで進行させる。

## v3.43.0 ステージ6の背景

7エリアの幅は各2480 px。背景8枚は `art/prison-v3430/` にあり、左右96 pxの塗り足しを含む2672×641 pxのJPEG。隔壁中央で絵をつなぎ、床の奥端は y=440。第2形態は同じ指令室の破損差分を重ねる。

## v3.40.0〜v3.42.0 ボーナスの作り直し、ステージ 6、監査に基づく修正、追加原画

詳細は `ai_studio_code.html` 冒頭の [BONUS-307]〜[DOC-335]。

- ステージ 6 は `stageIndex 5`。敵は `PRISON_ENEMIES`、エリアは `PRISON_AREAS`（現行は7エリア × 2480 px）。基本の人物原画は `assets/belt/art/prison-v3410/`。
- v3.44.0: 倒れシートの縮尺の補正は `BeltArt.prisonDownScale`、倒れた体の下げ幅は `BeltArt.prisonLieDrop`、カットインの切り出し位置は `BeltArt.prisonCutInFocus`。炎上中も監獄の敵は自分の絵のまま（`drawBurn` は監獄の敵では何もしない）。`attack` を持たない `ATK_H`（ロボットの射撃）は `enemyAI` が 34 フレームで終える。`street.prisonTracers` は見た目だけの曳光で当たらない（[STAGE6-340]〜[BOSS-345]）。
- v3.47.0: `prison-v3470/` の 43 枚を追加（`design-*.png` 3 枚は使わない）。enforcer・gunbot・heavybot は `BeltArt.prisonOwnBody` に入り、どのシートも体の名前で探す（`melee-gunbot`、`shoot-gunbot`、`wreck-heavybot` など。無ければ看守／ロボットの絵に戻る）。効果は `fx-slam`（`shockwaves` の `fx: true` と `addPrisonSlam()`）、`fx-plasma`、`fx-hit`（`drawHitSpark()`）でステージ 6 だけ。手前の絵は `BeltArt.drawPrisonFore()`、小物は `BeltArt.prisonAmbient`（区画ごとの位置）。敵のリーチは `STREET.prisonReach`、掴みの位置は `STREET.prisonGrabHero`。パックは `prison-variants` と `prison-scenery` を追加。
- v3.46.0: `prison-v3450/` の 4 枚と `prison-v3460/` の 37 枚を追加（焦げた倒れ 8 枚は `prison-v3460/` に差し替え）。シート名は `fire-`/`melee-`/`down-`/`idle-`/`defeat-`/`hit-`/`getup-`/`aim-`/`summon-warden-p2`、`aim-warden`、`summon-warden`、`enrage-warden`、`attack-*`（5 コマ）、`hit-*`（4 コマ）、`getup-*`（4 コマ）。どれも無ければ前の版の絵に戻る。第 2 形態用のシートは `prisonCell()` の `sk(name)` が選ぶ。双子の攻撃コマは `BeltArt.prisonTwinCell`、掴まれコマの描く位置は `BeltArt.prisonGrabBack`、被弾コマの交互は `actor.hitVariant`（`hurt()` が反転）、形態移行は状態 `ENRAGE`（36 フレーム、無敵）。新しいパック `prison-moves`。
- v3.45.0: `prison-v3440/` の 33 枚を追加。シート名は `shoot-robot`、`fire-warden`、`burn-*`、`wreck-robot`、`defeat-warden`、`warden-p2`、`walk-warden-p2`、`idle-*`、`fx-gatling`、`fx-droppod`（manifest の ID は `prison-sheet-` を前に付ける）。どれも無ければ前の版の絵に戻る。第 2 形態の判定は `BeltArt.prisonP2`、待機の息づかいは `BeltArt.prisonBreathes`。残骸と撃破のコマ送りは `actor.wreckSeq` / `actor.defeatSeq`（`kill()` が立てる）。`street.prisonImpacts`、`prisonCasings`、`prisonPods` は見た目だけ（[STAGE6-348]〜[STAGE6-357]）。
- 人物は `BeltArt.prisonCell(actor)` が状態からシートとコマを決め、`drawPrisonSheet()` が描く（384 × 384、床 y = 358）。基本 6 コマは `prison-v3410/sheet-*.png`、倒れ 3 コマ `down-*`、格闘 3 コマ `melee-*`、歩行 6 コマ `walk-*`、SHANKER / CHAINBRUTE の専用シートは `prison-v3411/`（[STAGE6-331]〜[STAGE6-333]）。歩幅は `BeltArt.prisonStride`、所長の叩きつけの拡大率は `BeltArt.prisonMeleeScale`。新しいシートが無いと v3.41.1 の代用に戻る。
- 色違い（HEAVYBOT・GUNBOT）は `BeltArt.prisonVariant()` がシートごとに 1 回だけ作る。毎フレームの `hue-rotate` は使わない。
- 弾・予告線・薬莢の位置は `STREET.prisonMuzzle`。絵の銃口を変えたら、ここも合わせる。
- 小道具は `STREET.prisonProps`、双子の技名は `STREET.prisonTwinCalls`。大波はステージ 6 だけ `drawPrisonShockwave()` で描く（判定は海の波と同じ）。
- エリアに入ると `areaPan` までカメラが自動で進み、着いてから敵が出る（ステージ 6 だけ）。
- ステージ 7 の着陸後は `STREET.epilogue` で日蝕要塞へつなぎ、ステージ 8 の `EclipseStage.ending()` で物語を締めくくる。ステージ 5 のクリアは `STREET.interlude`、ステージ 6 は `STREET.manifestLead`。
- ボーナス（`assets/belt/breaker-yard.js`）: 車の体力 2160。CRITICAL は弱点に合う攻撃だけ（▲ はジャンプ攻撃、◆ は地上のダッシュ攻撃か必殺技）。SS は CRITICAL 12 回以上、S は 5 回以上。結末は Enter / Space でいつでも、J / Z は持ち主の叫びの後で飛ばせる。
- 検査は `tools/verify-*.cjs` 53 本と `tools/verify-*.mjs` 3 本の計 56 本（v4.1.1）。双子の身長と接地は `tools/verify-twins-v3511.cjs`、カットインは `tools/verify-cinema-v3500.cjs`。ステージ 6 の通しは `tools/verify-stage6-run-v3470.cjs`、人物の動きは `tools/verify-motion-v3480.cjs`、ステージ 7 の通しは `tools/verify-flight-v3490.cjs`。1 本ずつ流す（全部で約 25〜30 分。読み込みに 13〜23 秒かかり、並列だと各検査の制限 30 秒を超える）。

## v3.39.0〜v3.39.1 効果音と声の作り直し、検査の整合

詳細は `ai_studio_code.html` 冒頭の [VOICE-301]〜[DOC-306]。

- 投げの掛け声: `updateGrab()` が振り切りの 8 フレーム前（`g.t === g.duration - 8`）に `throw_release` を 1 回鳴らす（`g.releaseSpoken`）。
- 雑魚の悲鳴: 7 本とも 0.76〜1.36 秒。`assets/voices/engine.js` の `cryRules.level` は 0.94（同時 3 声まで）。
- 効果音: `assets/audio/engine.js`。残響（`seReverb` / `seWet`）は `seGain` の後ろにあり、効果音の音量とミュートに従う。
- `assets/voices/engine.js` を変えたら、`assets/characters/v33/baseline-hashes.json` と `verification/v27-source-hashes.json` の SHA-256 も更新する（`verify-anime` / `verify-dash` が見る）。
- 検査は 38 本: `tools/verify-*.cjs` 37 本と `tools/verify-audio-v3390.mjs`（Playwright 不要）。

## v3.37.0〜v3.38.1 ボスの第 2 形態と超必殺、地下鉄の演出強化、監査の修正

詳細は `ai_studio_code.html` 冒頭の [BOSS-289]〜[DOC-300]。

- 絵: `art/boss-v3370/`（第 2 形態の背景 5 枚、効果 6 コマ、カットイン 5 帯）、`art/metro-v3380/`（車両 2 行、掲示板など 4 コマ、カットイン 3 帯）。パック `boss-climax` を追加して 24 個、街の絵は 133 枚。
- 第 2 形態: 体力 55 % 未満で `triggerBossPhase2()`。48 フレーム止まり、背景が `bossPhaseBlend` で切り替わる。
- 新攻撃: `bossHazards`（meteor / geyser / lightning / crescent / tsunami / quake）と `bossBeams`。処理は `updateBossClimax()`、描画は `drawBossClimaxFloor()` / `drawBossClimaxForeground()`。
- 技の順番は固定。届かない技は `nextBossPlan()` が飛ばす（`bossPlanReaches()`、`STREET.bossPlanReach`）。
- 超必殺のカットインは `triggerBossSuper()`。出ている間（`STREET.bossSuperFreeze` = 36 フレーム）は戦闘が止まる。
- ステージ 5 第 2 形態の遠景は `Skyhook.stormImages()` が 1 回だけ色を変えて作る。毎フレームの canvas フィルターは使わない（v3.37.0 は 5 倍重かった）。
- 穴: ステージ 3 では出さない。ステージ 5 は `BeltArt.acidCrater()`（緑）。
- 検査: `tools/verify-climax-v3380.cjs`（124 項目）。全体で 37 本。

## v3.36.0 武器を持った走り 8 コマ、武器攻撃の絵の修復、アイテムの拾い方

詳細は `ai_studio_code.html` 冒頭の [ART-285]〜[TEST-288]。

- 武器走り: `assets/belt/art/v3360/holdrun-<名前>.png`（8 列 × 5 行、320 px。列 = 素手の走りコマ 12〜19）。`BeltArt.weaponRunSheets`、描画は `drawArmedCell`（武器歩行と共通）。
- 武器攻撃: 原画 `v3280/wp-<名前>.png` は枠からはみ出た分が隣のコマに入っている。`BeltArt.prepareWeaponSheet()` が読み込み時に戻し、1 コマ 448 × 384 px のシートを作る（`weaponCellW`、動かした一覧は `weaponRepairs`）。原画は変更しない。
- アイテム: 武器以外は触れて拾う（`autoCollect`）、武器は上で攻撃ボタン（`pickup('weapon')`、前方に敵がいれば攻撃が優先 = `enemyInReach`）。
- 原画の依頼書: `assets/belt/art/ARMED-RUN-ART-BRIEF.md`。

## v3.35.0 ゲームパッド・タッチ操作、武器歩行 8 コマ、雑魚の専用の体（5 体）

詳細は `ai_studio_code.html` 冒頭の [INPUT-280]〜[TEST-284]。

- 入力: `Controllers`（HTML の直書き部）がゲームパッドとタッチを keydown / keyup に変換する。エンジン側は変更なし。
- 武器歩行: `assets/belt/art/v3350/holdwalk-<名前>.png`（8 列 × 5 行、320 px）。6 人ぶんあり。`BeltArt.weaponWalkSheets` に無い主人公は従来の 3 コマに戻る。
- 雑魚の体: `assets/sprites/mooks-v3350/<体>*.png`（主人公と同じ 6 × 4 形式、一部のコマだけ）。`STREET.enemies[kind].mook` で指定、`mookHue` で主色だけ変える（`StreetPalettes.mook`）。5 体ぶんあり（punk-m / punk-f / knife-m / knife-f / brute-m）。絵が無いときは従来の主人公の色違いに戻る。
- 原画の依頼書: `assets/belt/art/ARMED-WALK-ART-BRIEF.md`、`assets/sprites/STREET-ENEMY-ART-BRIEF.md`。
- パックは 23 個（`belt-v3350`、`street-mooks` を追加）。v3.37.0 で `boss-climax` が加わり 24 個。

## v3.34.0 管理まわり

詳細は `ai_studio_code.html` 冒頭の [TEST-274]〜[DOC-279]。

- 検査 `tools/verify-features-v3340.cjs`: 箱・アイテム・武器・投げの向き・1UP・コンボ評価・物語、最高得点の保存、音量の記憶。
- 最高得点は `NeonUprising.saveBest()` で保存（クリア・ゲームオーバー・ポーズ・退出・ウィンドウが裏に回ったとき）。
- 音量と消音は `AudioPrefs`（HTML の直書き部）が `chrono_blitz_audio` に保存。
- 旧版の写し（`engine.v2.7.js` など）は Git の管理から外した。手元のファイルはそのまま。

## v3.33.0 読み込みと描画の負荷

詳細と実測値は `ai_studio_code.html` 冒頭の [PERF-268]〜[TEST-273]、検査は `tools/verify-loading-v3330.cjs`。

- `StreetPrep`: ステージごとの絵（雑魚の色違い、ステージ 3 の色違い）を開始前に作り、使わない分を捨てる。メニューは `Game.prepareStreet()`、`startStreet()` は `ensure()` で保険。
- `FighterSprites.metroCell()`: ステージ 4・5 の色替えした敵のコマを保存して描く（per-frame の filter を廃止）。
- 主人公の影（`sheet.ghost`）は初めて描くときに作る。
- パックは 21 個。`tools/build-sprites.mjs` が未割り当て・二重割り当て・45 MB 超過でビルドを止める。

## v3.32.0 音の修正

詳細は `ai_studio_code.html` 冒頭の [SE-264]・[SE-265]、検査は `tools/verify-sound-v3320.cjs`。

- 雑魚の悲鳴は `fighterVoice.playCry()`（同時 3 声、切らない、同じファイルを続けない、0.05 秒ずつずらす）。
- ポーズからの再開時に `resumeMetroSound()` が地下鉄イベントの長い音を鳴らし直す。
- 未対応: 雑魚の悲鳴 7 本の話者と出典（作成した担当へ質問中）。

## v3.31.0 見た目と演出

詳細は `ai_studio_code.html` 冒頭の [VIS-254]〜[VIS-262]、検査は `tools/verify-presentation-v3310.cjs`。

- 説明 360F（`STREET.introFrames`）、ボス登場は 60F 後に Enter / Space で終了（`STREET.bossIntroSkip`）。
- 無線の字幕は y 208〜236。
- 2 波目以降の敵は画面外から入る（`actor.entering`。入っている間は AI も壁も無効）。
- 降下キックの炎は `drawDiveFlame()`（体より先に描く）。セリーヌの固有技は `drawRoseRush()`。
- ゲージは `hudGauges()`。主人公の目印は `drawPlayerRing()` / `drawPlayerTag()`（`render()` には足さない）。
- 綾女の武器攻撃は 1.12 倍（`BeltArt.weaponAttackScale`）。武器用の絵が無い姿勢に武器を重ねない。

## v3.30.0 バランス調整

詳細は `ai_studio_code.html` 冒頭の [BAL-245]〜[BAL-252]、検査は `tools/verify-balance-v3300.cjs`。調整値は `STREET.dive` / `STREET.bossGrabImmune` / `STREET.twinRescue` / `STREET.slideLow` / `STREET.weapons`。

- 蒼焔降下キック: 着地後 70F の待ち時間、無敵は開始 12F、相手の無敵を消さない、構え中のボスは吹き飛ばない。
- ボス: 起き上がり後 12F で行動、投げ無効 110F、IRON SHOGUN は構え中の打撃を 3 割軽減（赤バールは無視）。
- 武器: ダウンは 3 発目だけ、刀の 3 発目 +84、耐久は武器の打撃でのみ減る、拾い替えた武器は足元に残る。
- 双子: 相方が 2 秒攻められると単独で攻撃（RESCUE）。
- 綾女の固有技: 行き 25・帰り 50。
- 緊急技は体力が消費分より多いときだけ。スライディングは突進・輪・酸をくぐる。
- ステージ 4 の車内に回復の木箱 2 つ。ステージ 5 は波ごとに残り時間を最低 90 秒へ。

## v3.29.1 監査で見つかった不具合 7 件の修正

遊び心地は変えていない。詳細は `ai_studio_code.html` 冒頭の [FIX-237]〜[FIX-243]、検査は `tools/verify-fixes-v3291.cjs`。

- ステージ 4: 左の壁がカメラに付いてくる（左へ戻っても画面外へ出ない）。
- 上昇技は被弾で中断する（`cancelRising()`）。
- ダッシュ中の K+J 同時押しは蒼焔降下キック（`diveBuffer`、高さ 110 で自動開始）。立ち状態の同時押しは緊急技のまま。
- 火花・衝撃波・血痕は `ageImpactEffects()` で進める。世界を描き続ける更新経路は必ずこれを呼ぶ。
- 区画移動イベントの開始時に空中技の旗をすべて消す。主人公が倒れている間は始めない。
- ボーナス面でも固有技の飛び道具が進み、飛び道具の位置で車に当たる。
- クリア時に主人公が倒れていれば起き上がらせる（`reviveForClear()`、残機は最低 1）。

## v3.29.0 全6人×5武器×6状態（180ポーズ）専用武器携行グラフィック新設

- `v3290/hold-<id>.png`（6人×6列×5行＝180ポーズ、320×320セル）を新規作成し、専用アセットパック `data/belt-v3290.js` に収録。
- 各キャラのデフォルト固有武器（刀・氷大剣・双扇・レイピア）を綺麗に除去したうえで、鉄パイプ・釘バット・コンバットナイフ・ネオン刀・赤バールを待機／歩行／ダッシュ／ジャンプの全非攻撃状態で自らの手で握って携行する専用グラフィックを `BeltArt.drawWeaponHold()` で描画（`heroNudge` 足元揃え＆ダッシュ残像対応、浮遊オーバーレイ撤廃）。詳細は HTML 冒頭の [ART-236]。

## v3.28.0 純粋KO絶叫・超精細コンテナ＆アイテム・6人×5武器専用攻撃絵・高ジャンプ化

- 一般雑魚敵のKO音声を専用VOICEVOX純粋絶叫（男 `mook_m`：ぎゃあーっ/ぐわぁーっ/うっ/ぐっ、女 `mook_f`：きゃあーっ/きゃあっ/あっ）のみへ統一（ボス・主人公不変）。
- `v3280/containers.png`（4×2）・`v3280/items.png`（3×3）を超精細ペインタリーアートで描き起こし、`v3280/wp-<id>.png`（6人×5武器×3フレーム＝90ポーズ）を `BeltArt.drawWeaponAttack()` 経由で再生（`data/belt-v3280.js`）。
- 全キャラの通常ジャンプ（`vz=15.6`）・ダッシュジャンプ（`vz=16.8`）を高高度化し、蒼焔降下キックの降下角・当たり判定を最適化。詳細は HTML 冒頭の [VOICE-233]〜[JUMP-235]。

## v3.27.0 ゲーム性・爽快感・武器・物語・地下鉄リアリティ大幅刷新

主人公技の大幅拡張（ダッシュ→ジャンプ＋攻撃の**蒼焔降下キック**＝青炎多段ヒット＋青炎燃焼＋確定ダウン、6人固有EX技 `U/V`、空中急降下スタンプ、ダッシュスライディング、コンボランク D〜SS）、大型6種コンテナ（爆発オイルドラム缶・武器ロッカー・自販機・金庫含む）と12種アイテム、武器自動装備＆専用攻撃（刃物の軽い流血演出＋確定ダウン、被弾時の武器飛散消失）、掴み左右投げ選択＋ヒント表示、一般敵の男女別KO絶叫限定化（ボス不変）、全5章物語ブリーフィング＆無線インターセプト帯、そしてステージ4地下鉄乗車後の全窓スクロール風景＆運転席フロント3Dトンネル＋重厚リアルな `MetroSound`＆連続走行環境音 `MetroAmbience` を実装。詳細は HTML 冒頭の [ACTION-229]〜[STORY-METRO-232]。

## v3.26.0 全効果音の重厚化リデザイン

NEON UPRISING の全効果音（軽打撃・強打撃・鉄パイプ・斬撃・素振り・掴み・叩きつけ着地・木箱/ドラム缶破壊・緊急技・3段上昇技・炎ダッシュ/火炎放射・車破壊・地下鉄イベント・アイテム/UI/演出キュー）を重厚でずしっと響く低重心サウンドへ全面刷新。SEバス専用ウェイトEQ（`seBodyEQ` / `seWarmEQ` / `seAirEQ`）と2層低域スタック（胸部スラム＋32/41Hz地震サブ層）により、位相差キャンセルやクリップなしで重みと迫力を両立。詳細は HTML 冒頭の [SE-228]。

## v3.25.0 総合4段階改修・ボス掴み判定強化

全5ステージ＋ボーナス BREAKER YARD を対象に、当たり判定・ボス掴み・ゲーム性・バランス・アニメーション・グラフィック・演出・SE・BGM・ボイスを総合改修。特にボス掴み判定は体格（`scale` / `alien`）に応じた間合い・奥行き補正と予備動作前半の受付を導入しつつ、解放後の `bossGrabImmune` によりバランスよく快適に掴める設計へ刷新。音漏れ（`MetroSound` / `MetroCrowd` / `Skyhook.motor`）の根絶、全ステージBGM多様化、一体シェイク・全レンダラのフラッシュ/無敵統一・Zソート、6キャラ個性・多段階1UP・スマート拾得・パイプ保持ドロップ・BreakerYard UI整備まで一括実装。詳細は HTML 冒頭の [COMBAT-224]〜[AUDIO-227]。

## v3.24.0 ステージ3キャラクターデザイン修復・品質統一

ステージ3の全5体（CORAL / AZURE / PEARL / LUKA / MISHA、全17シート）を v3.22.0 の滑らかなアニメ画質ベースへ統一。CORAL の真紅タイサイドビキニ＆腰リボンと PEARL のゴールド腰チェーンを破綻なく仕上げ、v3.23.0 の髪抜け・サングラス崩れ・`pearl-life.png` セル7〜9歩行破損・`luka-motion` セル19肌色異常・マゼンタ抜き残り・歩行シート脚部ギザつきを一括修正。詳細は HTML 冒頭の [ART-222] [TEST-223] と `art/resort-v370/HANDOFF-design.md`。

## v3.22.0 地下鉄イベント

ステージ 4 の入線・乗車・発車と急停車・降車は `NeonUprising.beginMetroEvent` / `updateMetroEvent` / `drawMetroTrain` / `metroShake` / `metroStep`、効果音は同じ `engine.js` の `MetroSound`。各拍のフレーム番号はイベント開始時に決まる。詳細は HTML 冒頭の [EVENT-220] [SE-221]。

## v3.21.0 歩行・走行シート

キャラクターは 4 枚目のシート `assets/sprites/design-v33/<id>-locomotion.png`（コマ 0〜7 歩行、12〜19 走行）を任意で持てる。6 人ぶんそろっている。あれば `BeltArt.heroWalkCell` が歩行 8 コマ（共有描画のコマ番号 72〜79）を、`BeltArt.drawDash` がダッシュ走行に 84〜91 を使う。無ければ下の v3.20.2 の 4 コマのまま。速さは `BeltArt.strideHold`（6）と `runHold`（5）で、接地した足が地面の上で動かないように絵の足運びに合わせてある。詳細は HTML 冒頭の [ANIM-217]。

## v3.20.2 歩行

共有の歩行 8 コマのうち、補間シートの 4 コマは大きさと位相が合っていなかった。ベルト側は基本シートの 4 コマ（2〜5）だけを `BeltArt.walkCell` で選び、1 コマ `BeltArt.walkHold`（8）フレーム分出す。`StreetActor.walkCell` を持つ相手にだけ共有描画が使う。詳細は HTML 冒頭の [ANIM-216]。

## v3.20.1 動きの補正

絵のコマごとに体の位置が違い、動作の切り替わりで体が飛んでいた。原画は変えず、描く位置をコマごとに補正する。`art.js` の `cellAnchors`（骨盤帯の横位置と外接矩形を 1 回だけ測る）、`resortNudge`（海辺の敵。全状態で骨盤を待機に合わせる）、`heroNudge`（主人公と同じ絵の敵。待機・歩行・走行だけ骨盤と足裏を合わせる）。共有描画は `poseNudge` を持つ相手にだけ適用するので、対戦格闘は変わらない。当たり判定は絵の位置を使わない。詳細は HTML 冒頭の [ANIM-211]。

## v3.10.0〜v3.20.0 の要点

- ステージ 4 DEADLINE EXPRESS（`METRO_AREAS` / `METRO_ENEMIES`、区画移動は `metroEvent`、観客の音は `MetroCrowd`）。
- ステージ 3 は区画幅を原画と同じ 1432px にし、区画移動を歩行＋暗転へ（`resort` イベント）。追加 24 姿勢は `beach-*-life`。
- ボーナス BREAKER YARD は `breaker-yard.js`、ステージ 5 SKYHOOK ASCENT と VESPER MATRIARCH は `skyhook.js`。
- 開始ステージの選択肢は `STREET_STARTS`（5 面＋ `'bonus'`）。
- 各版の詳細は HTML 冒頭の該当項。

## v3.9.0 生演奏オーケストラ・聖堂音楽BGM全面刷新

全8曲の BGM を「生音の演奏」による壮大で荘厳な交響楽団・パイプオルガン・聖歌隊サウンドへ全面刷新（`assets/audio/engine.js`）。`STREET.version` のみ `3.9.0` へ更新し、ベルトアクションの進行・当たり判定・敵AI・画像・英語音声・既存42種 SE は v3.8.0 のまま不変。

## v3.8.0 英語・演劇的キャラクター＆ボス音声刷新

主人公6名・ボス2体・双子2体の全142クリップを英語の芝居がかった演技ボイスへ全面刷新（`assets/voices/english-config.json` / `tools/generate-english-voices.py`）。ベルトアクションの進行・当たり判定・敵AI・画像・SE/BGMは v3.7.2 のまま不変。

## v3.7.2 整合修正

色違いの海辺の敵（SUNSET / LAGOON / ORCHID）の色替えアトラスを、初回描画時ではなく読み込み中に作る（`engine.js` の `RESORT_ENEMIES` 直後で `BeltArt.ready` に連結）。初登場時に約 0.1 秒止まる問題の解消。`verify-belt-art` は海辺の背景を透過検査から除外、`verify-stage-select-v371` を新設。詳細は HTML 冒頭の [BUILD-149]〜[DOC-152]。

## v3.7.1 開始ステージの選択

ゲーム選択画面右下の「ベルト開始：STAGE n」。`Game.prototype.streetStageButton / streetStageOption / updateStreetStageMenu / drawStreetStageMenu`、状態は `game.streetStartStage / streetStageMenu / streetStageCursor`。選んだステージを残機 3・スコア 0 で開始する。

## v3.7.0 ステージ3 AZURE MIRAGE

`RESORT_AREAS`（5 区画・13 波）と `RESORT_ENEMIES`（海辺の 6 種＋双子ルカ / ミーシャ）。双子は `coordinateTwins`（3 種の連携を循環）と `twinAI`（単独技）、リングは `twinVolley`。専用画像は `art/resort-v370/`（読み込み規約は同フォルダの `HANDOFF-design.md`）。背景アニメは `BeltArt.drawResortStreet`、人物は `drawResortActor`。

## v3.6.2 上昇技の等身・入力・MAW

上昇技の人体は通常原画（`BeltArt.drawRisingBody`）、エフェクトは `art/actions-v362/rise-fx.png` の別レイヤー。`STREET.risingInput` は window 14 / buffer 6。FURNACE MAW に 72 姿勢と火炎放射 `BREATH` を追加。

## v3.6.1 整合修正

`ensureBGM()`（HTML 直書き）が街モードの曲を 5 番に決め打ちしていたのを `STREET_STAGES[].music` 参照へ修正。技表と HUD 下段に 3 段上昇技・掴み追撃・ステージ進行を追記。検証スクリプト 6 本を現行素材に合わせて更新（詳細は HTML 冒頭 [FIX-128]〜[DOC-130]）。ステージ 2 の説明は末尾「v3.6.0 — INFERNAL WORKS」。

## v3.5.0 敵9種・重厚打撃・ボス演出

`STREET.enemies` に色違い6種を追加。各敵の `role` は既存3種の戦闘・ドロップ仕様を継承します。第2区画以降の編成を更新。`beginFinale` / `updateFinale` は致命打後の1/4速落下、絶叫、6人別の決め台詞、クリアを管理します。音声の再生速度は変えず、実音声長に合わせて字幕と待ち時間を設定。ポーズで時計を停止し、再開時に該当台詞を再生します。新音声の生成指示と計測値は `../voices/cinematic-v350/report.json`。検証は `tools/verify-boss-v350.cjs` / `tools/verify-weight-v350.cjs`。

## v3.4.4 待機姿勢・炎上ダウン・KAGURA

共有レンダラーとボスのIDLEを基準コマへ固定し、体格が違う絵の循環による鼓動を撤去。`prepareAtlas`の`fx-fire`だけ元の256pxセルを厳密に切り出し、ダウン後半に上段の人物が混入する問題を解消。KAGURA上昇技は `art/actions-v344/kagura.png` に再制作。検証は `tools/verify-idle-fire-v344.cjs`、旧版の混入再現と修正版の比較結果は `verification/idle-fire-v344/`。

## v3.4.3 体型・炎上方向・固定HUD

TITAN上昇技は `art/actions-v343/titan.png`（通常絵を基準に再制作）。`burnDirection`で炎上絵を攻撃方向に反転します。敵の頭上ゲージは廃止し、プレイヤーの下に最後に命中/掴みを行った敵名・HPを表示。`trackHudTarget` / `trackHudHit` / `hudEnemy` が対象とダメージ残像を管理し、`drawHealth` / `hudPanel` / `drawHUD` が描画します。検証は `tools/verify-hud-v343.cjs`、画面とレポートは `verification/hud-v343/`。

## v3.4.2 上昇技・炎ダッシュ・前方投げ

専用画像は `art/actions-v342/`、生成ツールは built-in image_gen。上昇技6枚144姿勢と炎24コマを追加。専用SEは `../audio/engine.js` の `synthArcadeAction` で生成。掴み範囲・前方投げの仕様と復元方法はHTML冒頭を参照。`node tools/verify-actions-v342.cjs` で全6人の技・左右投げ・専用音を検証し、`verification/actions-v342/` に結果とプレビューを出力します。

## v3.3.0 全キャラクターデザイン刷新

新しいデザイン基準から全6人・色替え雑魚・VOSSの通常/補間/投げ/ダッシュ全姿勢を描き直しました。採用画像は `../sprites/design-v33/` と `art/design-v33/`。基準絵・生成プロンプト・3.2.0の比較基準は `../characters/v33/`。表示倍率・判定・戦闘処理・背景・音響は3.2.0を維持しています。

## v3.2.0 キャラクター音声棒読みさらなる徹底解消（音韻アクセント・無歪みプロソディ・演技スタイル最適化）

- キャラクター音声126本をVOICEVOXにて完全新規再生成。棒読みを徹底解消し、格闘ゲームに相応しい鋭い気合・演技プロソディ・F0ダイナミクス・24kHzスタジオマスタリングを適用。
- 打撃効果音（軽打撃・強打撃・ダッシュ攻撃・斬撃・破壊・掴み・着地）を多段FMウィップクラック＋骨砕きグロウル＋地響きサブベース＋多重ヒットスパーク倍音へ徹底刷新。
- セルアニメ調グラフィック、当たり判定、ダッシュ仕様、戦闘ロジック、背景は100%維持。

## v3.0.0 セルアニメ調キャラクター

全員の通常/投げ/ダッシュとVOSS全姿勢を描き直し、雑魚敵の色変えにも反映。新画像は共通 `../sprites/anime-v3/` と街専用 `art/anime-v3/`。`FighterSprites.prepareAtlas` が256px元画像を縮小せず384pxセル/64px余白へ転写し、`scaleFor` で旧表示の1.15倍に描画します。敵HPバーと攻撃予告の高さのみ調整し、戦闘処理は2.8.1のままです。背景・物体・音声・音響は変更していません。

生成資料は `../characters/v3/prompts.json`。旧画像/コードを保存し、復元方法と更新詳細をHTML冒頭に記載。`node tools/verify-anime.cjs` で全648姿勢と2.8.1ゲームロジックの一致を検証できます。以下は各旧版の履歴です。

`ai_studio_code.html`の起動メニューから選ぶ、1人用ベルトスクロールアクション。
既存の対戦ゲームは「OVERDRIVE」として同じメニューから起動する。

## v2.8.1 起動時のスタート待ち

- 起動直後の HUB は `game.awaitStart = true`。最初のクリック / キー押下（Escape・修飾キー以外）は選択や決定に使わず、スタートとして消費する。
  ブラウザは操作があるまで音を出せないため、この操作で HUB の BGM が始まる。`openHub()` で戻ったときは再表示しない。
- 待ち画面の描画は `stageTick` だけを参照し、状態・乱数・音声に触れない。検証は `node tools/verify-start.cjs`。

## v2.8.0 ダッシュとダッシュ攻撃

- `→→` / `←←` / `D D` / `A A` を14F以内に入力し、2回目を保持して走る。解除・逆入力・ゲートで停止し、ジャンプ/投げで通常操作へ戻る。長押しリピートでは発動しない。
- 走行中 `J` / `Z` で専用攻撃。素手114〜128ダメージ（通常の強攻撃の約1.65倍）、発生8F・持続8〜19F・全体38F。ボスの突進/床叩きアーマーを貫通し、有効命中は必ず吹き飛び→ダウン。無敵中など元から攻撃できない対象の条件は維持。
- 調整値は `STREET.dash`、操作は `readDashTap()` / `playerInput()`、技は `dashAttack()`。`STREET_DASH` / `DASH_ATTACK` は街のプレイヤー専用。走行中の自動掴みとアイテム拾いより攻撃を優先。新技は無敵なし・被弾中断あり・通常チェーンへの予約なし。
- 描画は `BeltArt.prepareDash()` / `dashFrame()` / `drawDash()`。`art/dash-<キャラ>.png` の6枚・144姿勢を built-in image_gen で制作。生成指示は `art/prompts-v2.8-dash.json`。0〜7走行、8〜11予備動作、12〜17攻撃、18〜23復帰。神楽/フレイヤのコマ13・14は斬撃先端の切り出し補正あり。
- `data/belt-dash.js`（約18.6MB）を追加し、既存10パックと音響/音声エンジンは SHA-256 一致。基準は `verification/v27-source-hashes.json`。既存の `dash` / `heavy1` ボイスと強攻撃SEを使用。
- `node tools/verify-dash.cjs` で実キー入力・全6人・ボス・停止/中断・パイプ・回復・描画純粋性を検査。`verification/dash-report.json` と `dash-six-heroes.png` / `dash-<キャラ>.png` を保存する。

## 編集とビルド

- `assets/belt/engine.js`: ステージ、敵、プレイヤー、物体、進行、描画、追加シーン。
- `assets/belt/art.js`: 街専用の背景・物体・ボス描画。`art/manifest.json` は画像一覧と縁石位置。
- `assets/sprites/renderer.js`: 共通432姿勢の描画。新モードだけ衣装用パレットを指定。
- `assets/sprites/throws.js`: 共通の投げの姿勢・位置補間 `ThrowMotion.sample(u)`。
- `ai_studio_code.html`: 既存ゲーム本体、入力のESC/Q分岐、共通ヘルプと音量UI。
- `tools/build-sprites.mjs`: 画像・音声を既存領域へ、新モードをBELT_ENGINE領域へ埋め込む。

`node tools/build-sprites.mjs`を実行して配布用HTMLを更新する。埋め込み領域を直接編集しない。
共通キャラ18枚・対戦背景4枚・v2.7のWAV126本に、街専用PNG15枚（背景5・ボス3・物体1・ダッシュ6）を使用。
配布はHTMLと`data/`の11パックをセットにする。今回の変更前は`ai_studio_code.v2.7.0.backup.html`、旧街コードは`engine.v2.7.js`、旧描画は`art.v2.7.js`。既存10パックは変更なし。

## 操作

| 操作 | 入力 |
|---|---|
| 左右・奥行き移動 | WASD / 矢印 |
| ダッシュ | 前方向を素早く2回（→→ / ←← / D D / A A）、2回目を保持。離すと停止 |
| ダッシュ攻撃 | ダッシュ中 J / Z。強打で確定ダウン。ボスのアーマーも貫通 |
| 連続攻撃（パンチ→ボディ→アッパー）、地面のアイテムを拾う | J / Z。前の一撃が当たった時だけ次段へ |
| チェーン投げ | ↓（S）を入れたまま3発目。吹き飛ばさず自動で投げる |
| ジャンプ、空中で攻撃 | K / X / Space、その後 J / Z |
| 掴む | 敵へ正面から歩いて接近 |
| 掴み追撃 | J、最大3回 |
| 投げる | 掴み中の方向＋J、または近距離I |
| 掴みを解く | 掴み中K |
| 緊急全周攻撃 | L / C、または攻撃＋ジャンプ |
| ポーズ、ゲーム選択へ | ESC、ポーズ中Q |
| 操作説明 | H（進行停止） |

ジャンプと奥行きを分け、攻撃判定は床面の奥行き差と高さを検査する。
緊急攻撃は敵への命中時だけ最大HPの7.5%を消費し、HP1は残す。被弾中の脱出にも使える。
掴み保持中は第三者の攻撃で解除される。投げ動作中は保護される。
投げられた敵は他の敵を巻き込める（チェーン投げも同じ）。ジャンプ攻撃とアッパーはダウンを奪う。

## ステージと難易度

ステージ1「BLACK VEIN」。幅6,200、床面y=440〜626、5区画、9ウェーブ。

1. NEON ROW / ネオン街（2ウェーブ、6体）
2. DEAD END ARCADE / 廃ゲームセンター前（2ウェーブ、7体）
3. UNDERPASS / 高架下（2ウェーブ、7体）
4. BLACK MARKET / 闇市倉庫（2ウェーブ、8体）
5. THE IRON GATE / 鉄門（ボス＋2体、ボス激昂時に2体追加）

通常進行は計33体。全滅でGO表示、右に進むと次の区画。カメラと戻れる左端は後戻りしない。
初期残機3、20,000点で一度だけ1UP。区画ごと150秒。死亡後は同じ戦闘へ復帰、最終残機でゲームオーバー。
ボスと残敵を倒すとステージ1クリア。クリア画面で Enter を押すとステージ2（INFERNAL WORKS、v3.6.0）へ進む。

- RAZOR: 素早く回り込む。HP122。
- SHIV: 間合いが長い。HP106。
- BRICK: 遅いが体力と攻撃力が高い。HP232。
- IRON VOSS: HP1500。赤い予告の後に突進／全周の叩きつけ。HP45%未満で加速し、増援は一度だけ。

敵は最大2体が同時攻撃を準備し、他は位置を変える。ボスの攻撃は予告後に方向・床の軸を固定。
上下の回避、ジャンプ、攻撃後の隙への反撃が有効。ボスの攻撃中は通常攻撃で怯まないがダメージは入る。
木箱と缶を壊すと食料（最大HP36%回復）／現金（1200点）／鉄パイプ（8命中分）が出現する。

## 共有と分離

StreetActorはFighterを継承し、CHARACTERS、Fighter.drawBody、FighterSpritesのアトラス、
ThrowMotion.sample、StageArtの電脳都市画像、SoundEngine、FighterVoiceBankを使う。
対戦用のFighter.updateは呼ばない。奥行き、複数の敵、残機、区画のルールはNeonUprisingに保持する。
`x`はワールド横位置、`y`は床の奥行き、`z`は床からの高さ。見かけの足元は`y-z`。
深度順で描画し、影は床へ残す。描画は戦闘を進めない。雨・煙はtickに基づき乱数を消費しない。
敵の衣装パレットは実行時キャッシュで作成し、元の画像や共通シートは変更しない。肌色と無彩色は保持する。

HUB / STREET_SELECT / STREETを追加。既存TITLE / SELECT / BATTLE / RESULTの処理へは旧関数で委譲する。
窓のフォーカスを失うと新モードを一時停止し、入力を解除。ポーズ、ヘルプ、メニューでボイスを停止する。

## 検証

NodeからPlaywrightとChromeを使う（このPCのNODE_PATHはC:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules）。

```powershell
node tools/verify-belt.cjs
node tools/verify-dash.cjs
node tools/verify-belt-art.cjs
node tools/verify-sprites.cjs
node tools/verify-throws.cjs
node tools/verify-voice-update.cjs
```

`verification/belt-report.json`は奥行き・ジャンプ・攻撃・投げ・物体・アイテム・ゲート・残機・ボス・メニューを検査し、
全6人がキーボード入力のみの自動プレイでクリアした結果を記録する。通しプレイではHPや敵を直接変更しない。
個別の仕様検査は条件を作って確認する。人間による難易度の実プレイ評価とは区別すること。
既存対戦の2,880F比較、72組の投げ、全画像・音声復号は従来のテストで確認する。
画面記録はverification/arcade-hub.png、street-select.png、street-stage1.png、street-boss.png、street-clear.png。

## v2.2.0 の変更

- `hurt()`: アーマー中のボスは向きを変えない（突進中に背後から叩かれても予告どおりの方向へ進む）。
- `updateActor()`: `a.vy = z > 0 ? -vz : 0` を写し、共通描画のジャンプ上昇／下降姿勢を街モードでも使う。
- STREET_SELECT / HUB の人数は `CHARACTERS.length` 基準。カード矩形は `Game.prototype.streetCard(i)`。
- blur ハンドラは対戦（BATTLE）もポーズする。
- `StreetPalettes` の着色 canvas は `willReadFrequently: true`。
- `CanvasRenderingContext2D.filter` に対応しない環境（古い Safari など）では色相回転が効かず、敵は元の衣装色で表示される。動作には影響しない。
- 書式は Prettier（printWidth 120 / singleQuote / trailingComma none / CRLF）。編集後も同じ設定で整形してから `node tools/build-sprites.mjs`。

## v2.3.0 の変更

- `attack()`: ファイナルファイト方式。段階は `chainHit`（直前の段が命中）かつ `comboTTL` 内でのみ進む。1 段目 ATK_L、2 段目 ATK_C_L（ボディブロー）、3 段目 ATK_H（アッパー、`upper: true`）。空振りはパンチに戻る。
- `swing()`: 敵・破壊物への命中で `a.chainHit = true`。アッパーは `hurt(..., 'upper')` で vz 11 / knockX 5 と高く短く飛ぶ。ボスのアーマーは 'upper' も打撃扱い。
- チェーン投げ: 3 段目に入る瞬間に S / ↓ が押されていて正面 `reach` 以内に `grabbable()` の敵がいれば `beginGrab()` → `throwHeld(facing)` を即実行。投げた敵の体が他の敵に当たる処理は既存の `throwFlight` と共通。鉄パイプ所持中は投げに変化しない。
- `STREET.version`（現在 '3.0.0'）を HUB / STREET_SELECT の右上と HUD 右下に表示。バージョンを上げるときはここと HTML ヘッダー・index.html・README.md を揃える。

## v2.3.1 の変更

- `playerInput()`: チェーンが生きている間（`chain > 0 && chainHit && comboTTL > 0`）は上下入力を移動に使わない。↓を押しっぱなしにしても敵のレーンから外れず、3 発目が確実に投げになる。
- `grabbable(range, depth = 22)`: 奥行き引数を追加。チェーン投げは `grabbable(reach, 29)`（打撃と同じ奥行き）で敵を探す。
- `tools/verify-chain.cjs` にキー入力だけの再現（S 押しっぱなし＋J を 9 / 20 / 30F 間隔）を追加。

## v2.4.0 の変更

- `STREET.version` を `'2.4.0'` に更新（BGM 全 8 曲・全効果音・全 6 キャラ 126 ボイスの全面刷新に伴うバージョン更新。詳細は `assets/audio/README.md`、`assets/voices/PERFORMANCE.md`、および `ai_studio_code.html` 冒頭コメントを参照）。ベルトスクロールの挙動・仕様変更はなし。

## v2.5.0 の変更（グラフィックのみ）

- `art/` の PNG 9 枚は built-in image_gen で制作。背景は 5 区画それぞれ専用、物体は 4×2 の 8 コマ、ボスは 6×4 の 3 シート・72 姿勢。制作指示は `prompts-v2.5.json` と `prompts-v2.5-extra.json`。
- `BeltArt.prepareBoard()` は manifest の horizon で縁石を床 y=440 に合わせる。1464px 幅の背景を区画左端−96 に置き、192px の重なりで次区画をフェード合成。雨・蒸気・反射は tick から描画し、乱数や更新処理は使わない。
- 箱・缶は HP 24 未満で損傷コマ。拾得品の浮遊とラベルは維持し、パイプ所持時にも専用画像を表示。破壊・回復・得点・耐久・当たり判定は変更なし。
- IRON VOSS は赤黒い装甲コートと油圧ガントレットの独自デザイン。`kind === 'boss'` の描画だけ差し替え。内部の Titan 参照は声と既存ゲーム仕様の維持に使用。HP・AI・攻撃範囲・増援・予告は旧版のまま。
- `BeltArt.bossFrame()` は共通姿勢番号を使い、待機時の歩きコマを除外し、床叩きの接地を既存の SLAM 20F（ダメージと音）へ同期。アトラスは共通の 160px キャッシュ・16px 余白・微小断片除去を再利用。倒れコマの左端だけ切り出し範囲を補正。
- `art.js` は描画素材を読めなければ旧背景・旧物体・旧ボスに戻す。HTML 埋込なので外部通信なし。
- `verify-belt-art.cjs` はユーザーの v2.4.0 バックアップと非描画メソッド・定数・対戦コード・共通画像/声・音響埋込の一致を確認。画面は `verification/art-v25-*`、レポートは `verification/belt-art-report.json`。

## v2.6.0 の変更（当たり判定・配布形態）

- 当たり判定の数値は `STREET.hit` に集約。調整はこの表だけを触る。方針は「プレイヤーの攻撃は当てやすく、敵の攻撃は見て避けられる」。
- プレイヤー打撃: 奥行き 38px、背面 30px、地上は 4 フレーム持続、ジャンプ攻撃は 12 フレーム持続（`atk.active`〜`atk.until`）。持続中でも同じ相手には 1 回（敵は `atk.hit`、破壊物は `atk.props`）。
- レーン補助: 怯んだ敵（HIT_STAND）をプレイヤーの奥行きへ `laneAssist`（0.5）だけ引き寄せ、チェーンの 2・3 発目が外れにくい。
- 敵パンチは 1 フレーム判定のまま奥行き 22px（AI の開始条件と同じ）。ボス突進 30px、床叩き 150×70px。
- 投げた体の巻き込み 74×42px、アイテム拾得 62×38px、I キー投げの奥行き 34px、↓＋3 発目の投げ 38px。
- 配布は `ai_studio_code.html`＋`data/*.js`（10 本）。`node tools/build-sprites.mjs` が両方を生成する。`BELT_ART_SOURCES` は `CB_ASSETS.beltArt` を指す。
- `tools/verify-hit.cjs` が判定 24 項目と分割配布の整合を検査。`verify-belt-art.cjs` の v2.4.0 比較からは、今回変更した 7 メソッドと `STREET.hit` を除外している。

## v2.7.0 の変更（キャラクター音声の棒読み解消・効果音刷新）

- `STREET.version` を `'2.7.0'` に更新。ゲームロジック・当たり判定・物理・AI・スプライト・背景・BGM 譜面は v2.6.0 から一切変更なし。
- キャラクター音声（全 6 人・126 クリップ）の棒読み解消（`assets/voices/voicevox-config.json`、`tools/generate-voicevox.py`、`data/voices.js`）：長母音・二重母音・撥音を統合した音節単位のアクセント制御、複合必殺技の後半クライマックスリフト、時変エルミート補間による音節内 F0 演技コンター（立ち上がりしゃくり・気合の語尾フォール・被弾トレモロ）、誤読（`はあっ！`→`ハアッ！` 等）と疑問文イントネーション誤適用の修正。
- 効果音（SE）の爽快感強化（`assets/audio/engine.js`）：`synthImpact`（`punch / heavy / slash / metal / wood`）、`synthWhoosh`、`synthCatch`、`synthLanding`、`synthEnergy`、`synthReverse` に高速 FM トランジェント・ヒットスパーク倍音・2 段ショックウェーブ・金属分散チャープを導入し、`playHit / playGrapple / playSuper / playBreak` のステレオ・レイヤリングを強化。

## v3.6.0 — INFERNAL WORKS

ステージ1クリア後Enterで廃工場のステージ2へ。5区画と専用巨大ボスFURNACE MAWを追加。残機・スコア・キャラを継承し体力を回復。敗北時は当該ステージを再挑戦。

設定: engine.jsのSTREET_STAGES / FACTORY_AREAS。画像: art/factory-v360 と art/actions-v360。ボス音声: VOICEVOX:麒ヶ島宗麟。再構築: `node tools/build-sprites.mjs`。詳細引継ぎはHTML冒頭コメント。
