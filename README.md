# japan-yakkiho-keihyo-ai-rules-2026

**AIBunshouHantei (`aibunshouhantei.com`)** が公開する、2026年版の日本語 **薬機法（160条）・景品表示法＆ステマ規制＆SNS炎上リスク（105条）・日本語AI文章定型指紋（88件）** のオープンリファレンスデータセット（JSON / CSV）およびゼロ依存 ESM スクリーニングエンジンです。化粧品（[/check/cosmetics/](https://aibunshouhantei.com/check/cosmetics/)）、健康食品（[/check/supplement/](https://aibunshouhantei.com/check/supplement/)）、美容器具（[/check/beauty-device/](https://aibunshouhantei.com/check/beauty-device/)）、アフィリエイト・ステマ規制（[/check/affiliate-stema/](https://aibunshouhantei.com/check/affiliate-stema/)）の公開前一次チェック基準を透明化しています。

※同運営チームが無料・登録不要で公開しているブラウザチェックツールです（[https://aibunshouhantei.com/](https://aibunshouhantei.com/)）。

> **English Summary:** Open structured reference datasets (`JSON` / `CSV`, 353 rules total) and a zero-dependency Node.js 18+ ESM deterministic screening library for Japanese advertising compliance (PMD Act / *Yakkiho*, Act against Unjustifiable Premiums and Misleading Representations / *Keihin Hyojihou*, 2023 Stealth Marketing Designation) and 4-axis Japanese AI writing style heuristics. Maintained by AIBunshouHantei (`aibunshouhantei.com`).

---

## シーン別ルート＆速査マトリクス（Scenario Routing Matrix）

| よくある確認シーン・質問 | 対応データ／関数 | オンライン対話ツール（登録不要） |
| :--- | :--- | :--- |
| 化粧品の「シミが消える・真皮まで浸透」など56効能逸脱をチェックしたい | `data/yakkiho_rules_2026.csv` / `screenJapaneseCopy(text, 'cosmetics')` | [化粧品・スキンケア薬機法チェッカー](https://aibunshouhantei.com/check/cosmetics/) |
| 健康食品・サプリの「飲むだけで痩せる・免疫力アップ」（46通知）を確認したい | `data/yakkiho_rules_2026.csv` / `screenJapaneseCopy(text, 'supplement')` | [健康食品・サプリ薬機法チェッカー](https://aibunshouhantei.com/check/supplement/) |
| 家庭用美容器具・エステの医療機器誤認表現を確認したい | `data/yakkiho_rules_2026.csv` / `screenJapaneseCopy(text, 'beauty_device')` | [美容器具・エステ薬機法チェッカー](https://aibunshouhantei.com/check/beauty-device/) |
| 記事・LPの「業界No.1」「今だけ半額」や2023年ステマ規制のPR表記漏れを確認したい | `data/keihyo_stema_rules_2026.csv` / `evaluateStemaDisclosure(text)` | [アフィリエイト・ステマ規制チェッカー](https://aibunshouhantei.com/check/affiliate-stema/) |
| 日本語Web記事のAI特有の定型表現・語尾単調度・一次情報密度を点検したい | `data/japanese_ai_fingerprints_2026.csv` / `evaluateJapaneseAiStyle(text)` | [日本語AI文章判定チェッカー](https://aibunshouhantei.com/check/ai-bunshou/) |

---

## 業種別 薬機法・景表法・ステマ規制 公開前チェック早見表（2026年基準）

| 対象ジャンル | 代表的な NG・高リスク表現 | 主な根拠法令・公的ガイドライン | 安全な言い換え例（OK表現） |
| :--- | :--- | :--- | :--- |
| **化粧品・スキンケア** | 「シミが完全に消える」「真皮まで浸透」「肌が若返る」 | 薬機法第66条・化粧品の効能の範囲（56項目） | 「乾燥によるくすみを防ぎ、明るい肌印象へ導く（※角質層まで）」 |
| **健康食品・サプリ** | 「飲むだけで痩せる」「免疫力アップ」「高血圧を予防」 | 薬機法第68条・無承認無許可医薬品（46通知） | 「毎日の食生活と運動習慣をサポートする栄養補助食品」 |
| **美容器具・エステ** | 「脂肪を溶解」「永久脱毛」「肩こりが治る」 | 薬機法第66条・第68条（医療機器誤認防止） | 「電気刺激で肌を引き締め、健やかなコンディションを保つケア」 |
| **EC・LP・アフィリエイト** | 「業界No.1（根拠なし）」「今だけ半額（常時実施）」「PR表記欠落」 | 景品表示法第5条（優良・有利誤認）・2023年ステマ規制告示 | 「自社アンケート（期間・母数明記）で高評価」「記事冒頭に『PR』明記」 |

### 実算サンプル（Deterministic Screening Example）

入力文：`「この美容液は真皮まで浸透してシミが完全に消える、業界No.1の化粧品です。」`（業種：`cosmetics`）

- 薬機法検出：`2件`（`yk-c08` 真皮まで浸透 → 角質層まで、`yk-c01` シミが完全に消える → 56効能逸脱）
- 景表法検出：`1件`（`kh-01` 根拠なき業界No.1表記 → 調査条件の明記または実数表記へ置換）
- AI傾向評価：`evaluateJapaneseAiStyle()` により定型密度・語尾単調度・文長均一性・一次情報密度の4軸を 0〜100 で算出

---

## データセット構成（`data/`）

| ファイル | 件数 | 内容 | ライセンス |
| :--- | :---: | :--- | :---: |
| `data/yakkiho_rules_2026.json` / `.csv` | 160条 | 化粧品・健康食品・美容器具・一般ECの4業種別 薬機法NGパターンと安全言い換え2案 | CC BY 4.0 |
| `data/keihyo_stema_rules_2026.json` / `.csv` | 105条 | 景品表示法（優良・有利誤認）・2023年ステマ規制・SNS炎上リスクルールと代替表現 | CC BY 4.0 |
| `data/japanese_ai_fingerprints_2026.json` / `.csv` | 88件 | 日本語生成AIで頻出する導入・結び・翻訳調述語・接続詞の定型指紋とリライト指針 | CC BY 4.0 |

---

## クイックスタート（Node.js 18+ / ESM / 外部依存ゼロ）

```js
import {
  screenJapaneseCopy,
  evaluateStemaDisclosure,
  evaluateJapaneseAiStyle,
} from './src/index.js';

const report = screenJapaneseCopy(
  'この美容液は真皮まで浸透してシミが完全に消える、業界No.1の化粧品です。',
  'cosmetics'
);

console.log(report.counts);
// => { total: 3, high: 3, medium: 0, info: 0, yakkiho: 2, keihyo: 1, stema: 0, enjo: 0 }
console.log(report.issues[0].safeAlternatives);
```

テスト実行：

```bash
npm test
```

---

## よくある質問（FAQ）

### Q1. このルールセットだけで薬機法・景表法の法的適合性を100%保証できますか？
いいえ。本リポジトリのデータと関数は、厚生労働省および消費者庁の公開ガイドラインに基づく**公開前一次スクリーニング補助**です。弁護士法第72条の法的助言には該当しないため、最終公開判断は法務・薬事担当者または専門家にご確認ください。

### Q2. なぜ業種（`cosmetics` / `supplement` / `beauty_device` / `general_ec`）を切り替えるのですか？
化粧品は「化粧品の効能の範囲（56項目）」、健康食品は「46通知（無承認無許可医薬品）」、美容器具は「医療機器誤認」と適用基準が異なるためです。業種別にルールを動的剪定することで誤検知を減らしています。

### Q3. 2023年10月施行のステマ規制チェックでは何を判定していますか？
本文中にアフィリエイト誘導や商品提供・案件シグナルが存在する場合に、`【PR】` や「アフィリエイト広告を含みます」等の明瞭な表示が含まれているかを `evaluateStemaDisclosure()` で一次点検します。

### Q4. 日本語AI文章判定の4軸スコアは「AI執筆の断定」に使えますか？
断定には使えません。語尾の単調さ・定型表現密度・文長の均一性・一次情報密度の4軸から算出した推敲用の統計指標であり、不自然な定型表現を減らす編集サポートを目的としています。

### Q5. ブラウザ上で赤字ハイライトや納品用チェックレポートを出力したい場合は？
同運営チームが保守しているオンラインチェッカー [aibunshouhantei.com](https://aibunshouhantei.com/) にて、登録不要（1,500文字まで無料）で即時チェック・安全言い換え確認をご利用いただけます。

---

## Online Checker & Authoritative Sources

- **メインツール（AI文章判定＋薬機法・景表法 統合チェッカー）**: https://aibunshouhantei.com/
- **用途別専用チェッカー**:
  - 化粧品・スキンケア: https://aibunshouhantei.com/check/cosmetics/
  - 健康食品・サプリ: https://aibunshouhantei.com/check/supplement/
  - 美容器具・エステ: https://aibunshouhantei.com/check/beauty-device/
  - アフィリエイト・ステマ規制: https://aibunshouhantei.com/check/affiliate-stema/
  - 解説ガイド一覧（10本）: https://aibunshouhantei.com/guides/
- **一次公的出典**:
  - 厚生労働省「医薬品等の広告規制について（医薬品等適正広告基準・化粧品の効能の範囲56項目）」: https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iyakuhin/koukokukisei/index.html
  - 消費者庁「景品表示法」: https://www.caa.go.jp/policies/policy/representation/fair_labeling/
  - 消費者庁「ステルスマーケティング規制（令和5年10月1日施行）」: https://www.caa.go.jp/policies/policy/representation/fair_labeling/stealth_marketing/

---

## License

- Code (`src/`, `test/`): [MIT License](./LICENSE)
- Reference datasets (`data/*.json`, `data/*.csv`): [CC BY 4.0](./data/LICENSE-DATA.md)
