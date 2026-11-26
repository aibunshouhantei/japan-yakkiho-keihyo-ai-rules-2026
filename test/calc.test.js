import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DATASET_METADATA,
  evaluateJapaneseAiStyle,
  evaluateStemaDisclosure,
  screenJapaneseCopy,
} from '../src/index.js';

test('dataset metadata and counts match 2026 open reference datasets', () => {
  assert.equal(DATASET_METADATA.jurisdiction, 'JP');
  assert.equal(DATASET_METADATA.ruleCounts.yakkiho, 160);
  assert.equal(DATASET_METADATA.ruleCounts.keihyoStemaEnjo, 105);
  assert.equal(DATASET_METADATA.ruleCounts.aiFingerprints, 88);
  assert.equal(DATASET_METADATA.ruleCounts.total, 353);
});

test('cosmetics Yakkiho screening catches 56-claims violations and suggests safe alternatives', () => {
  const sample = 'この美容液は真皮まで浸透してシミが完全に消える、業界No.1の化粧品です。';
  const res = screenJapaneseCopy(sample, 'cosmetics');
  assert.equal(res.industry, 'cosmetics');
  assert.ok(res.counts.yakkiho >= 2, 'should detect at least 2 cosmetics Yakkiho issues');
  assert.ok(res.counts.keihyo >= 1, 'should detect unsupported No.1 claim');
  assert.ok(res.issues[0].safeAlternatives.length >= 1, 'should include safe rewrite suggestions');
});

test('industry pruning prevents supplement-only rules from firing in cosmetics mode', () => {
  const sample = '飲むだけで痩せるサプリメントで免疫力アップ。';
  const supRes = screenJapaneseCopy(sample, 'supplement');
  const cosRes = screenJapaneseCopy(sample, 'cosmetics');
  assert.ok(supRes.counts.yakkiho >= 2, 'supplement mode should detect 46-notice issues');
  assert.ok(cosRes.counts.yakkiho < supRes.counts.yakkiho, 'cosmetics mode should prune supplement-only rules');
});

test('2023 Stealth Marketing disclosure check distinguishes missing vs present PR tag', () => {
  const missing = evaluateStemaDisclosure('企業からご提供いただきました。公式サイトはこちら！');
  assert.equal(missing.hasCommercialSignal, true);
  assert.equal(missing.stemaOk, false);

  const present = evaluateStemaDisclosure('【PR】企業から商品提供を受けてレビューしています。公式サイトはこちら！');
  assert.equal(present.hasCommercialSignal, true);
  assert.equal(present.stemaOk, true);
});

test('Japanese 4-axis AI writing style detector scores boilerplate higher than grounded first-hand prose', () => {
  const aiBoilerplate =
    '現代社会において、多角的な視点から包括的な改善を行うことが非常に重要です。' +
    '本記事ではその方法について徹底解説します。さらに、シームレスな体験を実現することができます。' +
    'このように、日々の生活をより豊かにすることが可能です。いかがでしたでしょうか。参考になれば幸いです。';
  const humanGrounded =
    '先週、新宿のドラッグストアで3,280円の化粧水を買って5日間試してみた。' +
    '冬場の乾燥したオフィス（湿度32%）だと昼過ぎに頬が少しつっぱる。' +
    'ただ、洗顔後30秒以内に2プッシュ重ねると夕方のカサつきはだいぶ落ち着いた。';

  const aiEval = evaluateJapaneseAiStyle(aiBoilerplate);
  const humanEval = evaluateJapaneseAiStyle(humanGrounded);
  assert.ok(aiEval.aiScore > humanEval.aiScore + 25, `expected AI score (${aiEval.aiScore}) >> human score (${humanEval.aiScore})`);
  assert.ok(aiEval.matchedTemplates.length >= 5);
});

test('CSV datasets are valid UTF-8 and match JSON record counts', () => {
  const pairs = [
    ['../data/yakkiho_rules_2026.json', '../data/yakkiho_rules_2026.csv', 'total_rules'],
    ['../data/keihyo_stema_rules_2026.json', '../data/keihyo_stema_rules_2026.csv', 'total_rules'],
    ['../data/japanese_ai_fingerprints_2026.json', '../data/japanese_ai_fingerprints_2026.csv', 'total_patterns'],
  ];
  for (const [jRel, cRel, key] of pairs) {
    const j = JSON.parse(readFileSync(new URL(jRel, import.meta.url), 'utf8'));
    const csvLines = readFileSync(new URL(cRel, import.meta.url), 'utf8')
      .trim()
      .split(/\r?\n/);
    assert.equal(csvLines.length - 1, j[key], `CSV row count should match ${jRel}`);
  }
});
