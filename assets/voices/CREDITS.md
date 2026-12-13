# 音声クレジットと生成環境 / v4.2.0

## ステージ8 REQUIEM / TWO KNOCKS（v4.2.0）

`requiem/rq-*.wav` は英語17本。Kokoro-82M と kokoro-onnx を使用し、既存190本を維持して合計207本になりました。
`tools/generate-requiem-voices.py` に台本、速度、話者、残響の設定があります。

- 変身後の ERNST VON EISENWALD は am_michael と bm_george を混合した声で変身、吸収、最期の3本。
- LUKA は af_sarah で6本、MISHA は bf_isabella で8本。非常扉で主人公を送り出す声と再会後の笑い声は旧版の録音を再使用。
- 劇中で二人が壁を叩く音は `assets/belt/sunrise-film.js` で合成。BGM は `assets/audio/eclipse.js` に Dead Pulse と Two Knocks を追加。

## ステージ8 ECLIPSE CITADEL（v4.1.0）

`sunrise/sun-*.wav` に最終章の英語音声を19本追加。音声パック全体で190本。既存171本の音源は変更していません。
`tools/generate-sunrise-voices.py` に英語台本、話者、速度、機械声と残響の設定を記載。Kokoro-82M と kokoro-onnx を使用し、ローカルで生成しました。

- ERNST VON EISENWALD は am_michael と bm_george を混合した声（0.6 : 0.4）。登場3本、連携技、過熱、残り10％、最期の計7本。
- LUKA は af_sarah、MISHA は bf_isabella。各3本で登場、救出、笑い声。
- 6人の主人公は KAGURA が am_fenrir、VOLT が am_puck、FREYA が af_bella、TITAN が bm_george、AYAME が af_heart、CELINE が bf_emma。エンディング各1本。

## 旧版の音声（v3.51.0）

v3.51.0 で全 171 本の音声（主人公 6 名・各面ボス・双子・雑魚敵 KO 悲鳴・車持ち主・監獄所長・CB-707 機長／CA／空港放送・VESPER 生物声）について、声道フォルマント伸縮や人工ビブラート・過大歪みを排除した「自然な人間発声＆透明なスタジオ整音」へ全面再合成しました（使用モデル・話者クレジットは従来どおり維持）。

## ステージ7 MIDNIGHT EXPRESS（v3.49.0）

CB-707便の英語音声11本は Kokoro-82M（Apache-2.0）でローカル生成。各役の台詞は `manifest.json` の `profiles` に収録。

| 役 | 使用した声 | ファイル |
| --- | --- | --- |
| ルカ | af_sarah | `ca_luka-intro.wav` |
| ミーシャ | bf_isabella | `ca_misha-intro.wav` |
| ドレイク機長 | am_fenrir 63% ＋ bm_george 37% | `drake-*.wav` 6本 |
| 館内放送・管制 | af_heart | `aster-*.wav` 3本 |

プロジェクト直下で `tools/english-voice-runtime/Scripts/python.exe -B tools/generate-flight-voices.py` を実行し、続いて `node tools/build-sprites.mjs` で組み込む。ステージ6と同じローカルモデルと整音処理を使い、機長と放送にはそれぞれ専用の声質調整を行う。

## 雑魚敵の KO 悲鳴 7 本（VOICEVOX、v3.28.0 で追加、v3.32.0 で出典を記載、v3.39.0 でカリカチュアライズ再生成、v3.51.0 で誇張を外して自然な発声に再生成。話者とスタイルは同じ。下表の「内容」は台詞の表記で、合成時の読みは `tools/generate-mook-screams.py` にある）

| ファイル | 内容 | クレジット | スタイル（ID） |
|---|---|---|---|
| `mook_m-ko0.wav` | ぎゃあああああっ！ | VOICEVOX:玄野武宏 | ツンギレ (40) |
| `mook_m-ko1.wav` | ぐわああああっ！ | VOICEVOX:麒ヶ島宗麟 | ノーマル (53) |
| `mook_m-ko2.wav` | うぎゃああっ！ | VOICEVOX:白上虎太郎 | おこ (34) |
| `mook_m-ko3.wav` | ぐはあああっ！ | VOICEVOX:玄野武宏 | ツンギレ (40) |
| `mook_f-ko0.wav` | きゃあああああっ！ | VOICEVOX:四国めたん | ツンツン (6) |
| `mook_f-ko1.wav` | ひゃあああっ！ | VOICEVOX:中国うさぎ | おどろき (62) |
| `mook_f-ko2.wav` | きゃああっ！ | VOICEVOX:九州そら | ツンツン (18) |

- 生成: `tools/generate-mook-screams.py`（VOICEVOX Core 0.17.1、手元の `tools/voicevox-runtime/` で CPU 合成。条件と後処理はスクリプト冒頭）。
- 話者とスタイル ID は、音声モデル（`0 / 2 / 3 / 9 / 10 / 12.vvm`）の中の話者情報と照合済み。
- 規約（2026-11-21 に各公式ページで確認）:
  - VOICEVOX ソフトウェア: https://voicevox.hiroshiba.jp/term/ （VOICEVOX を利用したことが分かるクレジット表記が必要。商用・非商用とも可）
  - 四国めたん・九州そら・中国うさぎ: 東北ずん子・ずんだもんプロジェクト 音源利用規約 https://zunko.jp/con_ongen_kiyaku.html
  - 玄野武宏・白上虎太郎・麒ヶ島宗麟: VirVox Project「VOICEVOXの利用規約」 https://www.virvoxproject.com/voicevoxの利用規約
  - 6 話者とも、VOICEVOX 公式の各話者ページに「『VOICEVOX:話者名』とクレジットを記載すれば、商用・非商用で利用可能」とある。
- **この 7 本を使う方へ**: 同じクレジット表記（`VOICEVOX:話者名`）と、上の各規約に従ってください。VOICEVOX の規約は、
  作成した音声の利用を他者に許す場合に同じ条件を守らせることを求めています。VirVox Project の規約は、出力音声を音声素材として
  配布する場合に同じ表記を利用者へ義務づけること、および出力音声を機械学習の元データにしないことを定めています。
- 規約に明文が無い点: ゲームに組み込んだ音声を公開リポジトリに置くことが「音声素材としての配布」に当たるか、アクションゲームの
  やられ声が「公序良俗」や「キャラクターのイメージを著しく損なう」利用に当たるかは、どのページにも書かれていない。
  本作では、流血や性的な表現を伴わない短い悲鳴であり、話者名やキャラクターの絵を作中の人物として使っていないことから、
  禁止事項には当たらないと判断した（判断は作者による）。

---

# 音声クレジットと生成環境 / v3.20.1

v3.20.1 で、英語のキャラクター音声 142 本を Kokoro-82M（Apache-2.0 のオープンソース音声合成モデル。実行ライブラリ kokoro-onnx は MIT）によるローカル生成へ差し替えました。台本・溜めの分割・ピッチ演出・マスタリングは v3.8.0 と同じです。VESPER MATRIARCH の 6 本は独自合成です。

| ゲームの人物 | 音声クレジット (`manifest.json` `credit`) |
|---|---|
| 神楽 (KAGURA) | Kokoro-82M (am_fenrir) |
| ヴォルト (VOLT) | Kokoro-82M (am_puck) |
| フレイヤ (FREYA) | Kokoro-82M (af_bella) |
| タイタン (TITAN) | Kokoro-82M (bm_george) |
| 綾女 (AYAME) | Kokoro-82M (af_heart) |
| セリーヌ (CELINE) | Kokoro-82M (bf_emma) |
| IRON VOSS | Kokoro-82M (am_michael) |
| FURNACE MAW | Kokoro-82M (am_michael) |
| ルカ (LUKA) | Kokoro-82M (af_sarah) |
| ミーシャ (MISHA) | Kokoro-82M (bf_isabella) |
| BREAKER YARD 車の持ち主 (yard_owner) | Kokoro-82M (am_puck) — `tools/generate-yard-owner-voice.py` (v3.40.0) |
| WARDEN MALAKOV (Stage 6 所長ボス) | Kokoro-82M (bm_george) — `tools/generate-stage6-voices.py` (v3.41.0) |
| VESPER MATRIARCH | Original synthesized creature vocals |

- 再生成: `tools/generate-english-voices.py --install`（既定エンジン kokoro。手順はスクリプト冒頭と HTML 冒頭の [VOICE-214]）
- 台本と配役: `assets/voices/english-config.json`（声は各配役の `kokoroVoice`）
- ライセンスの確認内容と、明文の無い点（声ごとのデータ、生成音声の再配布）は HTML 冒頭の [VOICE-214] に記録。
- 配布元: https://huggingface.co/hexgrad/Kokoro-82M

---

以下は v3.8.0〜v3.20.0 当時の記録です（Microsoft Edge のニューラル音声を edge-tts で生成。再配布条件を確認できなかったため差し替え済み）。

# 音声クレジットと生成環境 / v3.8.0

CHRONO BLITZ: ARCADE COLLECTION v3.8.0 のキャラクター音声は、棒読みを根絶し演劇的表現を前面に押し出すため、全面的に英語演技音声（全142クリップ）へ作り直しました。Microsoft Edge Neural Voices をベースに、2段階ドラマティック構成・NCC-PSOLA ピッチ造形・胸部サブ倍音・モンスター多重咆哮・24kHz 4バンドスタジオマスタリングを施しています。完成後の配布 HTML＋`data/` パックは WAV データを内包しており、完全オフラインで再生できます。

| ゲームの人物 | 音声クレジット (`manifest.json` `credit`) | 役柄・演出方針 |
|---|---|---|
| 神楽 (KAGURA) | Microsoft Edge Neural (en-US-AndrewMultilingualNeural) | 熱血剣士・2段階溜め超必殺 |
| ヴォルト (VOLT) | Microsoft Edge Neural (en-US-GuyNeural) | 挑発的スピードスター・ハイテンション |
| フレイヤ (FREYA) | Microsoft Edge Neural (en-US-AriaNeural) | 高潔な氷の戦乙女・凛とした威厳 |
| タイタン (TITAN) | Microsoft Edge Neural (en-US-ChristopherNeural) | 重厚巨漢戦士・低域+胸腔サブ倍音 |
| 綾女 (AYAME) | Microsoft Edge Neural (en-US-AnaNeural) | 妖艶かつ敏捷なくノ一・笑い声混じりの挑発 |
| セリーヌ (CELINE) | Microsoft Edge Neural (fr-FR-VivienneMultilingualNeural) | 誇り高いフランス語圏貴族剣士 |
| IRON VOSS | Microsoft Edge Neural (en-US-BrianMultilingualNeural) | 犯罪都市の支配者・低音+重厚サブレイヤー |
| FURNACE MAW | Microsoft Edge Neural (en-US-BrianMultilingualNeural + Furnace Monster FX) | 溶鉱炉の怪物・二重オクターブ低域咆哮+反響 |
| ルカ (LUKA) | Microsoft Edge Neural (en-US-AvaNeural) | リゾートの双子姉・攻撃的リード |
| ミーシャ (MISHA) | Microsoft Edge Neural (en-GB-SoniaNeural) | リゾートの双子妹・英国調シャープな追撃 |

- 再生成スクリプト: `tools/generate-english-voices.py`
- 台本・配役・溜めセグメント設定: `assets/voices/english-config.json`
- 旧日本語版設定 `assets/voices/voicevox-config.json` は `verify-anime.cjs` の整合チェック保護のため保持しています。
