# CHRONO BLITZ: ARCADE COLLECTION

Browser-only arcade collection (one small HTML file plus a `data/` folder of asset packs): the 1-on-1 2D fighter **OVERDRIVE** and the side-scrolling beat 'em up **NEON UPRISING**. / HTML と `data/` フォルダで動くアーケードコレクション。2D 対戦格闘「OVERDRIVE」と 1 人用ベルトスクロールアクション「NEON UPRISING」。

**▶ Play the demo / デモをプレイ:** https://yuki-m0906.github.io/chrono-blitz/

Current version: **v3.47.0** / 現在のバージョン: **v3.47.0**

> v3.47.0: ステージ 6 に原画 43 枚（`assets/belt/art/prison-v3470/`）を組み込み。enforcer・gunbot・heavybot が看守やロボットの色替えではなく専用の絵になった。床への衝撃（輪・亀裂・砂ぼこり）、プラズマ弾、命中の火花（打撃・斬撃・金属）を絵で描く。区画ごとに人物の手前に柱や残骸が重なり、回転灯・蛍光灯・蒸気・火花が背景で動く。所長のコートが打たれるたびに茶色くなる問題を描き直しで解消。武器の先が届いて見えるのに当たらなかった敵 4 種のリーチを絵に合わせた（enforcer 124、chainbrute 122、heavybot 122、inmate 104。難度が少し上がる）。掴んだ敵の位置を主人公ごとに合わせた。ステージ 6 を最初から所長の撃破まで自動で通す検査を追加。配布パック 29 個、検査 47 本。
>
> v3.46.0: ステージ 6 に原画 49 枚（`assets/belt/art/prison-v3450/` と `prison-v3460/`）を組み込み。所長の第 2 形態に発砲・叩きつけ・倒れ・待機・撃破の専用の絵を入れ、技の途中で銃身が黒に戻らなくなった。所長は撃つ前に銃身が回り始め、手で合図してロボットを呼び、第 2 形態に入るときに吠える（そのあいだ無敵）。看守・囚人 3 種・双子の攻撃は 5 コマになり、敵は全員、被弾 2 種・よろめき・掴まれ・着地の弾み・起き上がり 3 コマの絵を持つ。焦げた倒れは描き直した絵（燻り、消火後の灰）に差し替えた。配布パックは 27 個。検査は 45 本（`verify-*.cjs` 42 本＋`verify-*.mjs` 3 本）。
>
> v3.45.0: ステージ 6 に原画 33 枚（`assets/belt/art/prison-v3440/`）を組み込み。ボス登場のカットインを帯用の絵に、ロボットと所長の射撃をコマ送りに、倒れと叩きつけを立ち姿と同じ縮尺の絵に差し替えた。ロボットは倒されると残骸になり、所長は体力 55% 以下で第 2 形態の姿に替わり、撃破時は 4 コマで倒れる。掃射の火・曳光弾・火花・薬莢、増援の降下ポッド、待機の息づかいを追加。検査は 44 本（`verify-*.cjs` 41 本＋`verify-*.mjs` 3 本）。
>
> v3.44.0: ステージ 6 の見直し。炎上して倒れた敵が別人（双子は水着姿、所長は IRON VOSS）になる不具合、倒れ・吹き飛びで体が小さくなる不具合、倒れた体が浮いて見える点、カットインの横伸び、SENTINEL GUNBOT が 1 発撃つと固まる不具合を修正。所長の掃射は見た目を強化（威力と数は同じ）。検査は 43 本（`verify-*.cjs` 40 本＋`verify-*.mjs` 3 本）。
>
> v3.43.0: ステージ6の7エリアと所長戦第2形態を描き直し、2480 px の各エリアを隔壁と連続した床で接続。

> v3.42.0: ステージ 6 の追加原画 20 枚（`assets/belt/art/prison-v3411/`）を組み込み。倒れ・起き上がり・格闘は原画のコマになり、SHANKER と CHAINBRUTE は専用の絵、歩行は 6 コマで歩いた距離に合わせて送る。所長の叩きつけの絵は 1.2 倍に拡大して使う。検査は 42 本（`verify-*.cjs` 39 本＋`verify-*.mjs` 3 本）で、2026-12-01 に全本合格。横幅 2 倍の背景は未着手。
>
> v3.41.1: ステージ 6 とボーナスステージの監査に基づく修正。物語の順序（締めの文はステージ 6 へ）、ステージ 6 の声（ロボットは機械音、所長は TITAN の声を使わない）、双子の技名と衝撃波、小道具、弾の高さ、エリアの境目のカメラ、所長は掃射中に弱攻撃で止まらない、敵の量（59 体 → 43 体、体力合計はステージ 4 の 1.18 倍）。ボーナスは車の体力 2 倍、CRITICAL は弱点に合う攻撃だけ、SS は CRITICAL 12 回以上、結末は攻撃ボタンの連打で飛ばない。検査は 41 本（`verify-*.cjs` 38 本＋`verify-*.mjs` 3 本）。原画の追加依頼は `assets/belt/art/PRISON-V3411-ART-BRIEF.md`。

> v3.41.0: ステージ 6「BLACKGATE PENITENTIARY」を追加。7 エリア、看守・囚人・ロボット、中ボスは衣装を替えた双子、ボスは所長 WARDEN MALAKOV（ガトリングとロボット召喚）。ステージ 5 をクリアするとステージ 6 へ進む。配布パックは 26 個。

> v3.40.0: ボーナスステージ BREAKER YARD を作り直し。車は左右 12 段階ずつ壊れ、壊した後に持ち主が戻ってくる場面が付いた。

> v3.39.1: v3.39.0 の監査に基づく後始末。ゲームの中身は v3.39.0 と同じ。声のエンジンの基準値（改変検知用）を更新し、重い打撃音が 1 秒を超えても `verify-impact-v360` が動くようにした。検査は 38 本（`verify-*.cjs` 37 本＋`verify-audio-v3390.mjs`）。

> v3.39.0: 効果音と声の作り直し。効果音 45 種を「重く・鋭く・響く」方向に再設計（効果音だけに掛かる残響と 3 段のイコライザー。BGM は変更なし）。雑魚の悲鳴 7 本を長く大げさに（0.76〜1.36 秒、VOICEVOX）。主人公 6 人のダッシュは掛け声のみ、投げの振り切りに掛け声（Kokoro）。耳での確認はまだ。

> v3.38.1: v3.37.0 / v3.38.0 の監査に基づく修正。超必殺のカットイン中は戦闘を止める。ステージ 5 第 2 形態の描画を軽くした（毎フレームの色変換をやめた）。ボスは届かない技の番を飛ばす。溶岩の穴はステージ 3 では出さず、ステージ 5 では緑にした。検査を 37 本に（新しい検査 `verify-climax-v3380`）。
>
> v3.38.0: ステージ 4 の地下鉄の到着・乗車・緊急停止・下車の演出を強化（連結車両、吊り下げ掲示板、ブレーキの火花と蒸気、非常口、廃線に止まったままの車両）。
>
> v3.37.0: 全 5 ボスに第 2 形態（体力 55 % 未満で背景が変わる）、登場と超必殺のカットイン、新しい攻撃を追加。配布パックは 24 個、街の絵は 133 枚。
>
> v3.36.0: 武器を持ったダッシュを 8 コマに（6 人全員。1 枚絵のまま滑っていた）。武器を振る絵が前で切れて後ろから出る不具合を修正（原画の切り出しのずれを読み込み時に直す）。回復・得点アイテムは触れるだけで拾い、武器は上に立って攻撃ボタンで拾うように変更。検査 `tools/verify-weapons-v3360.cjs` を追加、検査 36 本。
>
> v3.35.0: ゲームパッド（Xbox 配置、2 台で対戦の 1P / 2P）とタッチ操作（NEON UPRISING のみ）に対応。武器を持った歩行を 8 コマに（6 人全員）。ステージ 1 の雑魚 9 種類すべてに専用の体を導入（5 体と色違い）。検査 `tools/verify-controllers-v3350.cjs`（63 項目）を追加、検査 35 本。

> v3.34.0: 管理まわりの整理。v3.25〜v3.29 で足した機能（箱 6 種、アイテム 12 種、武器、1UP、コンボ評価、物語）の検査 `tools/verify-features-v3340.cjs`（550 項目）を追加／音量と消音の設定をブラウザに保存／最高得点の保存をクリア・ゲームオーバー・ポーズ時だけに／BGM・効果音の音量つまみに読み上げ用の名前を追加／操作表と数字を現状に合わせて更新／ビルドが読まない旧版エンジンの写しをリポジトリから除外。

> v3.33.0: 読み込みと描画の負荷を見直し。ステージごとの絵はそのステージに入るときに作る（起動直後の canvas 合計 2167 MB → 1236 MB。計算値）／メニューからの開始は絵がそろうまで「準備中」を表示／ステージ 4・5 の色替えした敵はコマ単位で保存して描く（ステージ 4 ホームの 1 フレームが約 3.7 倍速い）／配布パックを 18 → 21 個に分割（最大 31 MB、ビルド時に 45 MB 上限を検査）。起動から操作できるまでの約 10 秒は配布形式に由来し、今回は変わらない。検査 `tools/verify-loading-v3330.cjs` を追加。

> v3.32.0: NEON UPRISING の音の修正。雑魚の悲鳴が同時に 3 声まで重なり、途中で切れなくなった／地下鉄イベント中にポーズしても、再開後に走行音・ブレーキ音・モーター音が戻る。検査 `tools/verify-sound-v3320.cjs` を追加。

> v3.31.0: NEON UPRISING の見た目と演出の調整。物語の説明を 6 秒に延長／ボスの登場場面を Enter・Space で飛ばせる／無線の字幕を画面上部へ移動／2 波目以降の敵が画面の外から歩いて入る／降下キックの炎を体の後ろへ／EX・緊急技・降下キックのゲージを追加／綾女の武器攻撃の大きさを補正、武器の二重表示を解消／主人公の足元の輪と頭上の 1P 表示／セリーヌの固有技をバラ色に。検査 `tools/verify-presentation-v3310.cjs` を追加。

> v3.30.0: NEON UPRISING のバランス調整。蒼焔降下キックに待ち時間（着地後 70F）を付け無敵を短縮／ボスは起き上がりが速くなり、投げ直しができず、IRON SHOGUN の装甲が構え中の打撃を 3 割軽減（赤バールは無視）／武器のダウンは 3 発目だけになり刀の 3 発目を強化／武器の耐久は武器で殴ったときだけ減り、拾い替えた武器は足元に残る／双子は片方を攻め続けるともう片方が助けに入る／綾女の扇は行きと帰りで 2 回当たる／緊急技は体力が足りないと出ない／スライディングで突進と飛び道具をくぐれる／ステージ 4 の車内に回復の木箱を追加。検査 `tools/verify-balance-v3300.cjs` を追加。

> v3.29.1: v3.29.0 の監査で見つかった NEON UPRISING の不具合 7 件を修正（ステージ 4 で左へ戻ると画面外へ出る／上昇技の途中で被弾すると体力 0 のまま固まる／ダッシュ中の K+J 同時押しで緊急技が出る／撃破演出と地下鉄イベント中に火花が止まって残る／降下キックの途中で区画移動すると次のジャンプが異常になる／ボーナス面で固有技の飛び道具が車に当たらない／主人公が倒れたままステージクリアになる）。再発防止の検査 `tools/verify-fixes-v3291.cjs` を追加。遊び心地の調整は含まない。

> v3.29.0: NEON UPRISING の武器アイテム携行グラフィックを全6人×5武器×6状態（待機・歩行3コマ・ダッシュ・ジャンプ＝計180ポーズ）分すべて新規描き起こし（`assets/belt/art/v3290/hold-<id>.png` / 専用パック `data/belt-v3290.js`）。固有武器（刀・氷大剣・双扇・レイピア）を綺麗に除去し、各キャラが鉄パイプ・釘バット・コンバットナイフ・ネオン刀・赤バールを実際に自分の手で握って立ち・歩き・走り・跳ぶ専用描画（`BeltArt.drawWeaponHold()`）を実装。

> v3.28.0: NEON UPRISING の品質をさらに徹底磨き上げ。①一般雑魚敵の英語KOセリフを完全撤廃し、VOICEVOX新規合成の男女別純粋KO絶叫のみへ統一（男：ぎゃあーっ/ぐわぁーっ/うっ/ぐっ、女：きゃあーっ/きゃあっ/あっ、ボス不変）。②新コンテナ4種（破損含む8絵）と新アイテム9種を `props.png` 同等の超精細ペインタリーアートへ刷新。③全6人×5武器（鉄パイプ/釘バット/ナイフ/ネオン刀/バール）＝90ポーズの専用武器攻撃グラフィックを新規描き起こし（専用パック `data/belt-v3280.js`）。④全キャラのジャンプ・ダッシュジャンプ高度を大幅引き上げ、蒼焔降下キックの当てやすさを抜本改善。

> v3.27.0: ベルトスクロールアクション「NEON UPRISING」のゲーム性・爽快感・演出・物語性・地下鉄リアリティを大幅刷新。主人公技に「蒼焔降下キック」（ダッシュ→ジャンプ→攻撃で青い炎を纏い多段ヒット＋青炎燃焼＋大ダメージ＆確定ダウン）・6キャラ固有EX技（`U/V`）・空中急降下スタンプ・ダッシュスライディング・コンボランク（D〜SS）を追加。木箱/ドラム缶を大型化し爆発オイルドラム缶・武器ロッカー・自販機・金庫の6種コンテナと12種アイテム（回復4・得点強化3・武器5）を実装。武器は拾うと自動装備＆専用攻撃（刃物は軽い流血演出＋確定ダウン、被弾でふっとび消失）、掴み投げは左右キー選択＋方向ヒント表示、一般雑魚敵は男女別KO絶叫のみへ統一（ボス不変）、全5章物語ブリーフィング＆無線帯、さらに地下鉄乗車後（Area 1/2）の窓スクロール風景＋運転席フロント3Dトンネルと重厚リアルな地下鉄SE＆連続走行環境音を実装。

> v3.26.0: ベルトスクロールアクション「NEON UPRISING」の全効果音を重厚でずしっと来るアーケードサウンドへ徹底刷新。SEバス専用ウェイトEQ（低域ブースト＋耳障りな高域スパーク抑止）を新設し、軽打撃・強打撃・鉄パイプ金属音・木箱破壊・斬撃・素振り・掴み・叩きつけ着地・緊急回転衝撃波・3段上昇技・炎爆発・車破壊・地下鉄SE・アイテム／UI／演出キューまで全45種のPCMと再生レイヤリングを低重心・高密度に再設計。BGM9曲・英語ボイス・戦闘仕様は v3.25.0 から維持。

> v3.25.0: ベルトスクロールアクション「NEON UPRISING」全5ステージ＋ボーナス BREAKER YARD を4段階ロードマップに沿って総合改修。ボス掴み判定を抜本改善（体格連動の間合い・奥行き補正、待機/歩行/怯み/予備動作前半で掴み可能＋解放後クールダウンで無限ハメ防止）。当たり判定整合（敵地上攻撃Z軸上限、炎ダッシュ背後補正、3段上昇技クールダウン、緊急技の掴み解除無敵修正、双子Y軸/リング予告同期、ボス突進・叩きつけ・酸・尾撃の予告と実判定統一）、6キャラ個性・多段階1UP・ステージ進行とアイテム使い勝手向上、一体シェイク・全レンダラのフラッシュ/無敵統一・Zソート・衝撃波/呼吸/1Pリング追加、地下鉄SE・観客音・巻上機音の音漏れ根絶、全ステージBGM多様化、鉄パイプ金属打撃音・未使用ボイスバリエーション開放・ステージ4ボス専用台詞を一括実装。対戦格闘 OVERDRIVE は完全維持。

> v3.24.0: ステージ3の全5キャラクター（CORAL / AZURE / PEARL / LUKA / MISHA、全17シート）のデザイン品質を統一・修復。v3.22.0 の滑らかなアニメ調をベースに CORAL の真紅タイサイドビキニ＆腰リボン・PEARL のゴールド腰チェーンを破綻なく仕上げ、髪抜け・サングラス崩れ・`pearl-life.png` 歩行コマ破損・`luka-motion` セル19の肌色異常・全シートのマゼンタ抜き残り・歩行脚部輪郭のギザつきを一括解消。戦闘仕様・他ステージは不変。

> v3.23.0: ステージ3の CORAL と PEARL（色替えの SUNSET と ORCHID を含む）の衣装意匠を差し替えた。基本・追加姿勢・歩行のコマ順は従来どおり。AZURE、LUKA、MISHA は変えていない。

> v3.22.0: ステージ 4 の地下鉄イベントを作り直し。電車は速いまま進入して一定の強さで減速し、主人公は扉から乗り込み、電車が発車する。降車は急ブレーキで主人公や小物が前方へ滑る。走行音・警笛・ブレーキ音などの効果音を合成で追加。
>
> v3.21.0: 主人公 6 人の歩行と走行を、新しく描いた専用の 8 コマ＋8 コマへ切り替え（ベルト側。同じ絵を使う色違いの敵も同じ）。歩く速さに足運びを合わせ、足の滑りを抑えた。専用の絵を持つ敵 8 体（海辺の敵、双子、ボス 3 体）の歩行も 8 コマへ切り替えた。

> v3.20.2: ベルト側の歩行を修正。大きさの違う絵が混ざって脚がばたつき、体が伸び縮みしていたのを、揃った 4 コマを自然な速さで回す形に変更（主人公 6 人、同じ絵を使う敵、IRON VOSS）。移動速度と当たり判定は変更なし。

> v3.20.1: ベルト側のキャラクターの動きを点検し、コマごとの体の位置ずれを描画時に補正（海辺の敵の構え・攻撃・被弾で胴体が横へ飛ぶ、セリーヌの歩行が左右に揺れる、タイタンの足元が上下する）。当たり判定・威力・画像は変更なし。古くなっていた検査 8 本と資料を同期。英語音声 142 本を、配布条件のはっきりしたローカル生成（Kokoro-82M、Apache-2.0）へ差し替え。

> 第5面は鉄道高架から時計塔・通信設備・雲の層まで上昇。VESPERに新規36姿勢と専用の叫び声6種を追加し、巻上機の走行音を刷新しました。

> 第5面のボス VESPER MATRIARCH を16姿勢の専用原画に刷新。建物の窓を追い越し、屋上から港の全景が開けるまで、高度に合わせて景色が変化します。巻上機の重い軸音と歯車の響きはSE音量で調整できます。

> 第5面は夕陽を受ける鉄骨の張り出し足場と巻上機を追加し、専用曲「REDLINE RIG」（156 BPM）で上昇。ボーナスのGTは左右それぞれ6段階で壊れます。矢印で車の手前か奥を回り、両側から攻撃してください。

> 第5面に夕景の工事現場の原画と控えめな巻上機音を追加。ゲーム選択右下の「BONUS  BREAKER YARD」から車破壊ボーナスを直接開始できます。

> 車破壊ボーナスの次は第5面 SKYHOOK ASCENT。上昇する建設用リフトで4波の降下部隊と、硫酸・尾払い・突進を使う巨大エイリアンに挑む。

> ステージ4クリア後は車破壊ボーナス「BREAKER YARD」。J / Z で中央のクーペを攻撃。完全破壊で PERFECT、45秒以内は残り時間に応じて加点。

> v3.15.1: 歩幅と後退姿勢を実移動に合わせ、残像・技表中の停止・60Hz再生を修正。海辺の追加衣装色はロード時に準備。

> v3.15.0: ステージ3の追加24姿勢を、待機・歩行・走行・攻撃・被弾・起きのそれぞれの長さで全部出すように組み直した。歩行と待機は胴の中心を揃え、歩き始めから一歩ずつ進む。戦闘の威力と受付は従来どおり。

> v3.14.0: ステージ3の追加姿勢を、同じ役割のまま描き直した。待機と歩行、攻撃、被弾の重心が腰と胸の曲線で読める。衣装の範囲、武器、コマの役割、戦闘の威力と受付は従来どおり。

> v3.13.0: ステージ3の追加姿勢を、歩き・攻撃・被弾・起き上がりの長さと等身に合わせた。絵の描き直しはなし。戦闘の威力と受付は従来どおり。

> v3.12.0: ステージ3のキャラクターに、表情・歩行・攻撃・被弾の追加24姿勢。色替え3体は同じ絵を衣装色だけ変えて使う。戦闘のタイミングは従来どおり。

> v3.11.1: ステージ3の背景・床・人物の座標を統一し、滑らかなカメラ追従と全4区画の歩行・暗転接続を修正。

> v3.11.0: 地下鉄の入線・開扉・乗車を新規制作。ステージ4を9600pxの横スクロールへ拡張し、全区画の接続を移動演出へ統一。背景5枚と運転席を描き直し、地下鉄敵を96配色へ増加。

> v3.10.1: 列車を線路へ配置し入線時の画面揺れを強化。背景接続・運転席縮尺・闘技場の床を修正。英語看板・観客4コマ・歓声と拍手を追加。地下鉄敵の出現時画像処理を撤去し、肌と輪郭を保った衣装色違いへ変更。

> v3.10.0: 海辺の背景継ぎ目を修正。ステージ4 DEADLINE EXPRESS追加。列車到着・乗車・緊急停車、24色違い敵、地下闘技場と甲冑巨漢ボス。

> v3.9.0: 全8曲 BGM を従来のピコピコ音から「生音の演奏」による壮大で荘厳なフルオーケストラ／聖堂音楽へ全面刷新。弦楽合奏・ホルン・トランペット・重金管・SATB聖歌隊・パイプオルガン・グランドピアノ・ハープ・木管・クラシックギター・チューブラーベル・ティンパニ等の生音物理／共鳴モデル（131マルチサンプル）と2.25秒ホールコンボリューション残響を新設し全8曲を再作曲。ゲーム機構・英語音声・グラフィック・SEは v3.8.0 から不変。

> v3.8.0: 全142キャラクター＆ボス音声を英語の演劇的演技ボイスへ全面刷新。棒読みを排し「芝居がかった掛け合い・2段階超必殺・NCC-PSOLA気合/被弾抑揚・Titan/Voss胸部サブ倍音・Furnace Maw怪物多重咆哮・スタジオマスタリング」を構築。ゲーム進行・当たり判定・画像・BGM/SEは v3.7.2 から不変。

> v3.7.2: 総合チェックに基づく整合修正。色違いの敵が初登場する瞬間の引っかかり（約0.1秒）を解消。読み込み総量の数値、技表（上昇技の受付・ステージ3・開始ステージ選択）、冒頭の構成サマリを同期。ステージ選択の検査を追加し、検証は全23本。ゲームの戦闘・進行は v3.7.1 と同じ。

> v3.7.1: ゲーム選択画面右下の小さなボタンから、ベルトアクションの開始ステージを選択可能。ステージ3のキャラクターデザインを微調整済み（機構は同じ）。再開メモは `assets/belt/art/resort-v370/HANDOFF-design.md`。

> v3.7.0: ステージ3「AZURE MIRAGE」を追加。真昼の海辺リゾート5区画、動く水面・ヤシ・旗・カモメ、専用水着女性敵6種50体、武器連携を使う双子ボス「ルカとミーシャ」。ステージ2クリア後Enterで進行。

> v3.6.2: 全6人の上昇技を通常原画の等身へ統一。下→上受付14F。MAWに72追加姿勢・大火炎放射・被弾モーションを追加。

> v3.6.1: 案内ページ・README・技表・冒頭の構成サマリを v3.6 の内容（ステージ2、136音声、3段上昇技）に同期。古い期待値で止まっていた検証6本を修正し、全20本が通過。連打時に打撃音が抜ける問題と、通常打撃の低音が打ち消される問題を修正。ステージ2の曲選択を修正。

> v3.6.0: 残り4人の上昇技の等身を修正。打撃音の鋭さと重低音を強化。ステージ2「INFERNAL WORKS」（廃工場5区画）と巨大怪物FURNACE MAWを追加。ステージ1クリア後Enterで進行。

> v3.5.0: 色違い雑魚敵を9種類へ増加。打撃音の低域と残響を強化。ボス登場の悪役台詞、撃破スローモーションと絶叫、全6人の専用決め台詞を追加。

> v3.4.4: 待機時の不自然な体格変化を撤去。炎上ダウン画像に隣コマが混入する不具合を修正し、KAGURAの上昇技24コマを通常体型へ合わせて再制作。

> v3.4.3: TITAN上昇技の頭身を通常絵に合わせて再制作。炎上方向を修正し、敵名・体力をプレイヤーゲージ下へ固定表示。HUDの枠・目盛り・ダメージ残像を刷新。

> v3.4.2: 3段上昇技の専用画像144姿勢・打撃音3種、炎ダッシュと全身炎上画像・炎音2種、掴み判定拡大、前方投げと巻き込みを追加。詳細はHTML冒頭コメント。

> v3.3.0: 全6人・雑魚敵・IRON VOSSのデザインを全面刷新。顔・髪型・衣装を洗練された現代アニメ調へ更新し、両ゲームの通常/投げ/ダッシュ全27枚648姿勢へ展開。3.2.0の音声・音楽・効果音・ゲーム性を維持。生成基準と引き継ぎは `assets/characters/v33/HANDOFF.md`。

> v3.2.0: キャラクター音声全126本の棒読みをさらに徹底改善（AquesTalkかなアクセント精密制御、`intonation_scale=1.0`＋プラトー打破プロソディ造形、4モーラ以上の無歪みHiFi-GAN化と短気合いNCC-PSOLA適用、キャラ別VOICEVOX演技スタイル最適化）。SE・BGM・セルアニメ画像・ゲーム性はv3.1.0から維持。

> v3.0.0: 全6人・雑魚敵・ボスをセルアニメ調へ刷新。通常・必殺技・投げ・ダッシュの27枚648姿勢を描き直し、キャラクター表示を約15％拡大しました。両ゲームの戦闘仕様と2.8.1の起動時BGM修正を維持しています。詳細な引き継ぎはHTML冒頭コメント、生成資料は `assets/characters/v3/prompts.json`、検証は `node tools/verify-anime.cjs`。

> The game is `ai_studio_code.html` (about 0.7 MB) plus sixteen asset packs in `data/` (about 300 MiB total). Keep them together. Later loads are cached per pack. Keyboard required.
> ゲーム本体は `ai_studio_code.html`（約0.7MB）と `data/` フォルダのアセットパック16本（計約300MiB）のセットです。必ず同じ場所に置いてください。初回読み込みには時間がかかります。キーボードが必要です。
>
> v2.8.1: 起動直後のゲーム選択画面で音楽が鳴らない問題を修正。ブラウザは操作があるまで音を出せないため、最初のクリック / キー押下を「スタート」として受け、そこで音楽を始めます。 / The first click or key press now starts the game select screen and its music.
>
> v2.8.0: NEON UPRISING に前方向2回のダッシュと、走行中 J / Z の強力なダッシュ攻撃を追加。命中するとボスのアーマーも貫通して必ずダウン。6人専用の走行・攻撃・復帰144姿勢を追加し、2.7.0の音声・音楽・効果音と従来素材は保持。
>
> v2.7.0: キャラクター音声（全 6 人・126 クリップ）の棒読みを解消（音節構造に基づくアクセント・抑揚拡大、時変 F0 演技コンター、誤読・平板発声の修正）し、打撃・斬撃・投げ・必殺技などの効果音（SE）を爽快感のある重厚なアーケードサウンドへ刷新。
>
> v2.6.0: NEON UPRISING の当たり判定を遊びやすく調整（攻撃の奥行きと持続を拡大、敵の攻撃は避けやすく）。単一 HTML を分割して読み込みを改善。

v2.5.0: NEON UPRISING の全 5 区画を描き下ろし背景へ刷新。木箱・ドラム缶・拾得品・鉄パイプに専用ドット絵を追加し、IRON VOSS を 72 姿勢のオリジナルボスへ変更。v2.4.0 のゲーム機能と音響は維持しています。

## Games / 収録ゲーム

| | OVERDRIVE | NEON UPRISING |
|---|---|---|
| Genre | 1-on-1 versus fighting | Side-scrolling beat 'em up (1 player) |
| Content | 6 fighters, 4 stages, ARCADE / VS CPU / VS 2P / TRAINING | 5 stages and a bonus round: "BLACK VEIN" (boss IRON VOSS) → "INFERNAL WORKS" (giant monster FURNACE MAW) → "AZURE MIRAGE" (twins LUKA & MISHA) → "DEADLINE EXPRESS" (OSWALD / IRON SHOGUN) → bonus "BREAKER YARD" (wreck a car) → "SKYHOOK ASCENT" (a rising hoist, boss VESPER MATRIARCH). 9 city enemy types, 6 resort types and 96 metro variants. Score and lives carry over |
| Systems | Gatling cancels, command-input bonus, just guard, drive burst, synchronized throws | Final Fight style chain (punch → body blow → uppercut, each stage only after a hit), hold ↓ on the third hit to throw instead, thrown bodies hit other enemies, grabs with follow-up strikes, three-hit rising attack (↓ → ↑), flame dash attack, emergency spin attack, breakables and pickups, lives and 1UP, boss intro lines and slow-motion finish |

## Controls / 操作

| | 1P (OVERDRIVE) | NEON UPRISING |
|---|---|---|
| Move | `W` `A` `S` `D` (or arrows) | `W` `A` `S` `D` (up/down = depth) |
| Dash / Dash attack | Forward twice / Back twice | `→→` / `←←` / `D D` / `A A`, hold the second press to run; `J` / `Z` while running: flame dash attack; `I` while running: slide (passes under charges and projectiles) |
| Light / Heavy | `J` / `K` | `J` / `Z` chain attack (punch → body → upper) and pick up; hold `S` on the 3rd hit to throw (add `A` / `D` to choose the side) |
| Jump / air | — | `K` / `X` / `Space` jump; `J` in the air: jump kick; `S` + `J` in the air: stomp |
| Blue Flame Dive Kick | — | Run, then `K` and `J` (one after the other or together). About 1.2 s before the next one |
| Special / Super | `L` / `U` | `U` / `V` hero EX move (no life cost, short recovery); `S` → `W` (↓ → ↑) three-hit rising attack; `L` / `C` emergency burst (costs 7.5 % life when it hits, needs that much left) |
| Throw / Burst | `I` / `O` | Walk into an enemy to grab: `J` knee (third one finishes), `A` / `D` + `J` or `I` throws to that side, `K` lets go |
| Gamepad (Xbox layout) | D-pad / left stick; `X` light, `A` heavy, `RB` special, `Y` super, `B` throw, `LB` burst; `START` pause; second pad = 2P | D-pad / left stick (flick forward twice to run); `X` attack, `A` jump, `B` grab / slide, `Y` EX move, `RB` emergency burst; `START` pause, `BACK` on the pause screen leaves. Menus: `A` / `START` confirm, `B` back |
| Touch | — | Shown after the screen is touched: pad on the left (push it to the left / right edge to run), attack / jump / grab / EX / burst on the right, pause and command list buttons. Hidden again when a keyboard or gamepad is used |
| Weapons | — | Walk over one to equip it (steel pipe, spiked bat, knife, neon katana, crowbar). The third hit of the chain knocks down; a hit taken knocks the weapon away |
| Skip | — | `Enter` / `Space` skips the stage briefing and, after one second, a boss entrance |
| 2P | Arrows + `N` `M` `,` `.` `/` `;` | — |
| Common | `H` command list, `ESC` pause, `Q` (while paused) back | |
| Start stage | — | Button at the bottom right of the game select screen ("ベルト開始：STAGE n"), then pick a hero |

## Tech / 技術

- HTML5 Canvas 2D, fixed 60 Hz simulation, 1280×720 logical resolution, deterministic rendering (drawing never consumes the combat RNG).
- Web Audio API: 9 original tracks (8 orchestral / cathedral pieces and the stage 5 theme) and all sound effects are synthesized locally from 42 base PCM buffers + 131 multi-sampled acoustic instrument and orchestral percussion buffers with a 2.25s stereo symphony hall convolver; no external audio files.
- 432 shared contemporary anime poses (18 atlases), 72 IRON VOSS poses (3), 144 dash poses (6), a 24-cell rising-attack effect atlas, 96 FURNACE MAW poses (4) with a 12-cell flame, a 24-cell fire atlas, 4 versus backgrounds, 15 street / factory / resort backgrounds, 3 resort enemy atlases, 4 twin-boss atlases (96 poses), a resort decor atlas and an 8-cell prop/item atlas stored as data URIs. Added since: walk / run sheets for the six heroes and eight enemies, subway and arena art, weapon attack and weapon carrying sheets (6 heroes × 5 weapons), containers and items. Since v3.35.0: eight-cell armed walk sheets for the six heroes and five street enemy bodies of their own (20 sheets). Since v3.36.0: eight-cell armed run sheets for the six heroes. In total 24 hero sheets, 4 versus backgrounds and 123 belt-game images, in 23 packs.
- Character voices: 155 clips. 7 Japanese KO screams for ordinary enemies synthesized locally with VOICEVOX (see credits), 142 English lines (22 per fighter including a finishing line; intro / defeat for VOSS and MAW; intro / combo / defeat for each twin) synthesized locally with the open-source Kokoro-82M model and post-processed, plus 6 creature sounds for VESPER synthesized from scratch (see credits).
- No server, no network requests, no installation. Open `ai_studio_code.html` directly (with `data/` beside it).

## Repository layout / 構成

```
ai_studio_code.html     the game code (distributable). Header comment = full spec & changelog (Japanese)
data/                   asset packs generated by the build (sprites, stages, voices, belt art as data URIs)
index.html              GitHub Pages landing page
assets/                 editable sources that get embedded by the build
  sprites/              atlases (PNG), renderer.js, throws.js, prompts
  stages/               backgrounds (PNG), renderer.js
  voices/               WAV clips, engine.js, manifests, CREDITS.md
  audio/                SoundEngine source (engine.js) + README
  belt/                 NEON UPRISING source (engine.js), visual layer (art.js), art/ PNGs + manifest/prompts, README
tools/                  build-sprites.mjs (re-embeds assets), 37 verify-*.cjs (Playwright tests) + verify-audio-v3390.mjs (Chrome only), voice generation scripts
verification/           latest test reports (JSON). Screenshots and audio previews are generated locally by the tests and not committed
backups/                pre-change copies of edited sources for recent versions (two tests read them)
```

Not committed (kept only on the author's machine, see `.gitignore`): test screenshots, old copies of the engines (`engine.v2.7.js` and the like; use the Git history), superseded artwork that the build no longer reads (pixel-art atlases, `anime-v3`), and per-version full HTML backups. Three tests compare against such local files and skip or fail on a fresh clone: `verify-sprites` (v1.6.0 baseline), `verify-voice-update` (older voice sets) and part of `verify-anime`.

Build: `node tools/build-sprites.mjs` re-embeds everything between the `SPRITE_ASSETS` / `AUDIO_ENGINE` / `BELT_ENGINE` markers. Never edit inside the markers by hand.
Tests: `node tools/verify-*.cjs` (needs Playwright and Chrome; see `assets/belt/README.md`) and `node tools/verify-audio-v3390.mjs` (needs only Chrome or Edge).

The detailed design document and the per-version changelog (v1.1 → v3.6) live in the HTML comment at the top of `ai_studio_code.html`.

## Credits / クレジット

Since v3.20.1 the character voices are English lines synthesized on the author's machine with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (model: Apache-2.0; runtime `kokoro-onnx`: MIT) by `tools/generate-english-voices.py`, then pitch-shaped and mastered by the same script. VESPER's six creature sounds are original synthesis (`tools/render-vesper-voices.mjs`).
v3.20.1 以降のキャラクターボイスは、オープンソースの音声合成モデル Kokoro-82M（Apache-2.0）でローカル生成し、同じスクリプトで演出用の加工をした英語の台詞です。VESPER の 6 本は独自合成です。

| Character | Credit |
|---|---|
| Ordinary enemies, KO screams (male) / 雑魚敵の悲鳴（男） | VOICEVOX:玄野武宏, VOICEVOX:麒ヶ島宗麟, VOICEVOX:白上虎太郎 |
| Ordinary enemies, KO screams (female) / 雑魚敵の悲鳴（女） | VOICEVOX:四国めたん, VOICEVOX:中国うさぎ, VOICEVOX:九州そら |
| 神楽 / KAGURA | Kokoro-82M (am_fenrir) |
| ヴォルト / VOLT | Kokoro-82M (am_puck) |
| フレイヤ / FREYA | Kokoro-82M (af_bella) |
| タイタン / TITAN | Kokoro-82M (bm_george) |
| 綾女 / AYAME | Kokoro-82M (af_heart) |
| セリーヌ / CELINE | Kokoro-82M (bf_emma) |
| IRON VOSS | Kokoro-82M (am_michael) |
| FURNACE MAW | Kokoro-82M (am_michael) |
| ルカ / LUKA | Kokoro-82M (af_sarah) |
| ミーシャ / MISHA | Kokoro-82M (bf_isabella) |
| VESPER MATRIARCH | Original synthesized creature vocals |

The seven KO screams of ordinary enemies (`assets/voices/mook_*.wav`, added in v3.28.0) are synthesized locally with [VOICEVOX](https://voicevox.hiroshiba.jp/) Core 0.17.1 by `tools/generate-mook-screams.py`. Per-file speakers, style IDs and the terms that apply ([VOICEVOX](https://voicevox.hiroshiba.jp/term/), [Tohoku Zunko / Zundamon project](https://zunko.jp/con_ongen_kiyaku.html) for 四国めたん・九州そら・中国うさぎ, [VirVox Project](https://www.virvoxproject.com/voicevoxの利用規約) for 玄野武宏・白上虎太郎・麒ヶ島宗麟) are in `assets/voices/CREDITS.md`. If you reuse these clips, keep the `VOICEVOX:<speaker>` credits and follow those terms.
雑魚敵の KO 悲鳴 7 本は VOICEVOX でローカル合成したものです。ファイルごとの話者・規約は `assets/voices/CREDITS.md` にあります。この音声を利用する場合は、同じクレジット表記と各規約に従ってください。

History: v3.8.0–v3.20.0 used voices generated through the Edge read-aloud endpoint; they were replaced because their redistribution terms could not be confirmed. Up to v3.7.2 the voices were VOICEVOX (玄野武宏, 白上虎太郎, 四国めたん, 麒ヶ島宗麟, 中国うさぎ, 九州そら); those clips remain in the git history.

### v3.4.0 Street commands

↓→↑ / S→W within 14 frames of pressing down (holding down longer cancels it; a short overlap is allowed; 6-frame recovery buffer): three-hit rising attack, also from a grab. Grab: J/Z twice, then J/Z to launch or I to throw.
