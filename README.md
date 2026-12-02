# 狐火かぐら — FOXFIRE KAGURA

月の昇らない中秋の夜、ケモ耳の狐の巫女が夜空を駆ける。ブラウザで遊べる 3D の縦スクロール弾幕シューティング。

[![PLAY](https://img.shields.io/badge/%E2%96%B6%20PLAY-tanuu5.github.io%2Ffoxfire--kagura-e8443a?style=for-the-badge)](https://tanuu5.github.io/foxfire-kagura/)
[![Made with Claude Opus 5.5 (MAX)](https://img.shields.io/badge/Made%20with-Claude%20Opus%205.5%20%28MAX%29-D97757?style=for-the-badge)](https://www.anthropic.com/claude)
[![License: MIT (キャラクターを除く)](https://img.shields.io/badge/License-MIT%20%28%E3%82%AD%E3%83%A3%E3%83%A9%E3%82%AF%E3%82%BF%E3%83%BC%E3%82%92%E9%99%A4%E3%81%8F%29-8a6a4a?style=for-the-badge)](./LICENSE)

<p align="center">
  <img src="docs/screenshots/gameplay.webp" width="540" alt="プレイ映像：巨大な満月を背にした月のうさぎのボスが、虹色の弾の輪を何重にも放ち、狐の巫女がその間をすり抜ける">
</p>

<p align="center"><b><a href="https://tanuu5.github.io/foxfire-kagura/">▶ ブラウザで今すぐ遊ぶ</a></b>（インストール不要。キーボード・ゲームパッド・スマホのタッチ操作に対応）</p>

**Claude Code × Claude Opus 5.5（MAX）** で作りました。

稲荷の見習い巫女「いなほ」を操り、敵の弾幕をよけながら撃ち返して、3 つのステージの奥で待つボスたちに挑む縦スクロール弾幕シューティングです。
主人公・ボス・道中の妖怪は 3D のモデルで、千本鳥居の参道、灯籠の流れる竹林の川、雲海に浮かぶ月の社を 3D の背景の中で飛んでいきます。ボスとの会話は 3D の立ち絵で、スペルカードを宣言するとカットインが入ります。
本編のほかに、Claude Code のマスコット「Clawd」と弾幕ごっこをするおまけステージ「夜空のターミナル」もあります（タイトルの「おまけ」から）。
キャラクター・背景・弾・音楽・効果音は、画像や音声のファイルを使わず、すべてコードで生成しています。
日本語と英語に対応しています（ブラウザの言語に合わせて始まり、設定の「言語」で切り替えられます）。English follows below.

## スクリーンショット

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/title.jpg" alt="タイトル画面。月のない星空の下、稲荷の大鳥居の前に神楽鈴を持った狐の巫女が立つ"><br><sub>タイトル画面。月のない星空の下、稲荷の参道に神楽鈴を持ったいなほが立ちます。</sub></td>
    <td width="50%"><img src="docs/screenshots/stage1.jpg" alt="ステージ 1。夕暮れの千本鳥居の上で、倒した妖怪が「P」と「点」の字の入った白いふちのアイテムを落とし、橙色の弾が降ってくる"><br><sub>ステージ 1「夕暮れの千本鳥居」。倒した妖怪は、白いふちのアイテム（「P」の油揚げ・「点」の金平糖）を落とします。</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dialogue.jpg" alt="ボスとの会話。狐の巫女と豆狸の少女が 3D の立ち絵で向かい合う"><br><sub>ボスとの会話は 3D の立ち絵。話している側だけ明るくなり、口が動き、表情が変わります。</sub></td>
    <td><img src="docs/screenshots/cutin.jpg" alt="スペルカードの宣言。月のうさぎのボスが両手を広げて画面を横切る"><br><sub>スペルカードの宣言。ボスが大きく画面を横切り、背景に魔法陣が回ります。</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/stage1-boss.jpg" alt="山頂の境内で、豆狸のボスが拍子に合わせて弾の輪を広げる"><br><sub>ぽこ（豆狸）の腹鼓「ぽんぽこ囃子」。山頂の境内で、拍子に合わせて弾の輪が広がります。</sub></td>
    <td><img src="docs/screenshots/stage2-boss.jpg" alt="滝の淵の上で、猫又のボスが肉球の形の弾を落としていく"><br><sub>すず（猫又）の猫符「キャットウォーク」。滝の淵の上を、肉球の足あとが降ってきます。</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/stage3-boss.jpg" alt="雲海の上、巨大な満月の前で、星の弾が川のように斜めに流れる"><br><sub>つくよ（月のうさぎ）の星符「天の川の渡し」。満月を背に、流れる星の川を渡ります。</sub></td>
    <td><img src="docs/screenshots/ending.jpg" alt="エンディング。昇った満月の前に、狐・狸・猫又・うさぎの 4 人が並ぶ"><br><sub>月が昇ると、4 人そろってお月見。</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/extra-dialogue.jpg" alt="おまけステージの会話。光る格子の夜空で、狐の巫女と、四角いオレンジ色のカニ Clawd が向かい合う"><br><sub>おまけ「夜空のターミナル」。Claude Code のマスコット Clawd が、ターミナルからやってきます。</sub></td>
    <td><img src="docs/screenshots/extra-diff.jpg" alt="横一列に並んだ赤い弾と緑の弾の行が降りてきて、狐の巫女が行のすき間を抜ける"><br><sub>Clawd の差分「消える赤、増える緑」。赤い行は途中で消え、すき間の違う緑の行に入れ替わります。</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/color-assist-off.jpg" alt="色覚サポートがオフの画面。満月の前で、光る三日月の弾が黄色くにじんで見える"><br><sub>色覚サポート：オフ（ふだんの見た目）。</sub></td>
    <td><img src="docs/screenshots/color-assist-on.jpg" alt="色覚サポートがオンの画面。同じ場面で、三日月の弾に暗いふちが付き、背景が暗くなって弾がくっきり見える"><br><sub>色覚サポート：オン（設定）。同じ場面で、弾を見分けやすい色にして暗いふちを付け、背景を暗くします。</sub></td>
  </tr>
</table>

画像と動画は、すべて実際の画面です。

## 遊び方

| 操作 | キーボード | ゲームパッド | タッチ（スマホ） |
| --- | --- | --- | --- |
| 移動 | 矢印キー / WASD | 左スティック・十字キー | 画面のどこでもドラッグ（指の動いたぶんだけ動く） |
| ショット | Z（押している間） | A / × | 自動 |
| 低速移動 | Shift | RB・RT・X（R1・R2・□） | 「低速」ボタン（押すたびに切り替え） |
| ボム | X | B / ○ | 「ボム」ボタン |
| 会話を進める | Z | A / × | 画面をタップ |
| 会話を早送り | Ctrl | Y / △ | — |
| 一時停止 | Esc / P | Start / Options | 右上の Ⅱ |
| メニュー | 矢印キーで選ぶ・Z / Enter で決定・X でもどる | 十字キーで選ぶ・A で決定・B でもどる | タップ |

- 当たり判定は、自機の真ん中の小さな点だけです。低速移動にすると見えます。
- 弾のすれすれをかすめる（グレイズ）と点数が入り、点アイテム（「点」の金平糖）の価値も上がります。
- 「P」の油揚げを集めるとパワーアップ。まわりの狐火が増え、ショットが強くなります。白いふちのあるものはアイテムで、触れても平気です。画面の上のほうへ行くと、アイテムが全部集まります。
- ボムは画面の弾を消して、しばらく無敵になります。弾に当たった直後でも、すぐボムを押せば助かります（決死）。
- ボスのスペルカードを、被弾もボムもなしで倒すとボーナス。取得の記録は、タイトルの「記録」で見られます。
- 難易度は 4 つ（やさしい・ふつう・むずかしい・鬼）。一度たどり着いたステージは「ステージ練習」で練習できます。
- ゲームの中で一度流れた曲は、タイトルの「楽曲視聴」でいつでも聴けます（難易度は問いません）。
- タイトルの「おまけ」から、Clawd と戦うおまけステージ「夜空のターミナル」を遊べます。パワー最大から始まり、記録は残りません。
- 設定で、音量・画質・言語・ボタン表示・オートショット・色覚サポート・全画面を変えられます。色覚サポートをオンにすると、弾を見分けやすい色にして暗いふちを付け、フィールドの背景を暗くします。

## 制作について

企画・ディレクション：**たぬ**　／　開発：**Claude Code（Claude Opus 5.5・推論レベル MAX）**

弾幕の仕組み、ステージと 3 人のボスの弾幕、主人公とボスの 3D モデル、会話やエンディングは Claude Code が作りました。3D の背景、BGM、道中の妖怪のモデルは、Claude Code が起動したサブエージェント（同じ Claude Opus 5.5）にそれぞれ任せて並行で作り、Claude Code が組み込んでいます。
キャラクターは Three.js の図形と数式で組み立て、髪・しっぽ・袖・袴の揺れはシェーダーの中で曲げています。表情は canvas に描いた顔のテクスチャを描き直して変えています。
確かめるときは、画面のない Chrome（実際の GPU）でゲームを 1 コマずつ進めて撮り、弾を先読みしてよけるテスト用の自動プレイで各ステージ・各難易度を通して、理不尽な弾の配置がないかを見ました。

おまけステージ「夜空のターミナル」は公開のあとに足したもので、Claude Code（Claude Opus 5.5・推論レベル XHIGH）が作りました。Clawd の 3D モデル（箱だけで組んだドット絵のカニ）・弾幕・会話は Claude Code が、背景（ドットの満月と光の格子の夜空）と曲（三味線・琴・篠笛に 8bit の音を混ぜた「八ビットの月見蟹」）はサブエージェントが担当しています。

v1.2.0 の色覚サポート・アイテムの見直し・不具合の修正も、Claude Code（Claude Opus 5.5・推論レベル MAX）が作りました。色覚サポートの弾の色は、色覚の型ごとの見え方を計算して選んでいます。

v1.3.0 のキャラクターの見た目の作り直しも、Claude Code（Claude Opus 5.5・推論レベル MAX）が作りました。別の 3D キャラクターづくりで固めた描き方（素材ごとの陰の色、葉の形の髪のつや、塗りの色に寄せた輪郭線）を取り入れ、顔の下半分を詰めて少し細くしています。Clawd は、公式の絵をできるだけ集めて寸法を推し量った非公式の描き起こしに合わせて、脚を 4 本にし、細身にしました。前の見た目は、URL に `?look=1` を付けると見られます。

## 更新履歴

- **2026-12-02**：会話のあいだに自機を立ち絵に重ねると、立ち絵にめり込んで見えたのを直した。重なったら自機は立ち絵の後ろに隠れる（v1.3.1）
- **2026-12-02**：キャラクターの見た目を新しくした（陰の色・髪のつや・輪郭線・顔の形。Clawd は脚を 4 本にして細身に）。前の見た目は `?look=1` で見られる（v1.3.0）

- **2026-10-26**：設定に「色覚サポート」を追加。アイテムを白いふちに「P」「点」の字にして、弾と見分けやすくした。撃破したボスに会話中に触れるとやられる不具合と、「やりなおす」で同じステージを始め直すとボス戦の背景のまま始まる不具合を修正（v1.2.0）
- **2026-10-10**：おまけステージ「夜空のターミナル」（Clawd 戦）を追加（v1.1.0）
- **2026-10-10**：公開。タイトルに「楽曲視聴」を追加

## 開発

```bash
npm install
npm run dev      # http://127.0.0.1:5191
npm run build    # dist/ に書き出す（相対パスなので、どこに置いても動く）
```

- URL パラメータ：`?quality=high`（画質を固定）、`?lang=en`（英語）、`?mute`（音なし）、`?dev`（公開版で開発用のフック `window.__dev` を使う）
- 開発サーバーでは `window.__dev` が使えます。例：`__dev.goto('play', { stage: 2, at: 'boss', phase: 1 })` でステージ 2 のボスの 2 つ目のフェーズから始める（おまけは `stage: 'ex'`）、`__dev.preview('stage3')` で背景だけを見る。
- `dev/viewer.html` はモデルの確認台（`?m=inaho` `poko` `suzu` `tsukuyo` `enemies`）、`dev/audio.html` は曲と効果音の試聴台です。

| フォルダ | 中身 |
| --- | --- |
| `src/game/` | 弾幕の仕組み（弾・レーザー・自機・敵・ボス・アイテム）、ステージとボスの台本（おまけは `stages/extra.js`・`bosses/clawd.js`）、会話・エンディング |
| `src/chara/` | 主人公・ボス（ケモ耳の女の子の共通の作り）、道中の妖怪、おまけの Clawd の 3D モデル |
| `src/world/` | タイトルと 3 ステージ、おまけの 3D の背景 |
| `src/audio/` | Web Audio で合成する楽器・曲・効果音 |
| `src/ui/` `src/core/` | 画面・HUD・タッチ操作、入力・描画・保存・多言語 |

## GitHub Pages で公開する

`main` に push すると、GitHub Actions がビルドして GitHub Pages に公開します（`.github/workflows/deploy.yml`）。初回だけ、リポジトリの Settings → Pages → Source を「GitHub Actions」にします。

## クレジット・ライセンス

- コード：MIT License（[LICENSE](LICENSE)）© 2026 たぬ
- **キャラクターは MIT License の対象外です。** 4 人のキャラクター（いなほ・ぽこ・すず・つくよ）のデザイン、そのモデルを組み立てるコードとデータ（`src/chara/GirlModel.js`・`specs.js`・`face.js`）、キャラクターが写っている画像・動画は、複製・改変・再配布やほかの作品での利用を許諾していません（詳しくは [LICENSE](LICENSE) の例外）。
- **Clawd も MIT License の対象外です。** おまけステージに登場する Clawd は、Anthropic の Claude Code のマスコットです。このゲームは Anthropic とは関係のない非公式のファン作品で、Clawd のデザイン、そのモデルを組み立てるコード（`src/chara/ClawdModel.js`・`clawdActors.js`）、Clawd が写っている画像について、このリポジトリは何の権利も許諾しません（詳しくは [LICENSE](LICENSE) の例外）。
- 3D 描画：[three.js](https://threejs.org/)（MIT License）
- フォント：[Shippori Mincho B1](https://fonts.google.com/specimen/Shippori+Mincho+B1)、[Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic)（SIL Open Font License。Google Fonts からページで読み込みます）
- スペルカードやグレイズなどの仕組みは、弾幕シューティングの定番にならったものです。キャラクター（おまけの Clawd を除く）・ステージ・弾幕・楽曲は、すべてこの作品のためのオリジナルです。
- MIT License の対象はこのリポジトリのコードと文章です。「Claude」「Clawd」の名前や商標の使用を許諾するものではありません。

---

## English

**▶ Play in your browser: https://tanuu5.github.io/foxfire-kagura/**

A 3D vertical-scrolling bullet-hell shooter you can play in your browser. On the night of the harvest moon, the moon refuses to rise — and Inaho, an apprentice fox shrine maiden, takes to the sky. Made with **Claude Code × Claude Opus 5.5 (MAX)**. The game follows your browser's language (English or Japanese); you can also switch it under Settings → Language, or open the page with `?lang=en`.

- Three stages and three bosses — a tanuki, a two-tailed nekomata and a moon-rabbit princess — with 14 spell cards and four difficulty levels
- 3D characters and yokai, flying over a thousand torii gates at dusk, a bamboo grove with floating lanterns, and a moon shrine above the sea of clouds
- Boss conversations with large 3D portraits, and spell card cut-ins
- Everything — characters, backgrounds, bullets, music and sound effects — is generated in code; no image or audio files
- Keyboard, gamepad and touch (drag anywhere to move, auto fire) are supported
- Items wear white borders and "P" / "点" marks so they never pass for bullets, and a Color vision assist setting gives bullets easier-to-tell colors and dark outlines and dims the background
- A Music Room on the title screen plays every song you have heard in the game
- An extra stage, "Terminal in the Night Sky", where you face Clawd, the Claude Code mascot (choose Extra on the title screen)

Controls: arrow keys move · `Z` shoot · `Shift` focus (slow, shows your hitbox) · `X` bomb · `Esc` pause.

Code is released under the MIT License, except for the four characters (Inaho, Poko, Suzu and Tsukuyo) — their designs, the code that builds their models and the images that show them are not licensed for reuse — and except for Clawd, the mascot of Anthropic's Claude Code, which appears here as an unofficial fan work not affiliated with or endorsed by Anthropic; this repository grants no rights to Clawd (see [LICENSE](LICENSE)). Built with three.js (MIT).
