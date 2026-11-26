/**
 * Zero-dependency ESM screening engine for Japanese Yakkiho (薬機法),
 * Keihin Hyojihou / Stealth Marketing (景品表示法・ステマ規制), and
 * 4-axis Japanese AI writing style heuristics (2026 reference rules).
 *
 * Notice: Deterministic public-guideline screening aid only; not legal advice.
 * Interactive web tool maintained by the same team: https://aibunshouhantei.com/
 */

import { readFileSync } from 'node:fs';

const YAKKIHO_DATA = JSON.parse(
  readFileSync(new URL('../data/yakkiho_rules_2026.json', import.meta.url), 'utf8')
);
const KEIHYO_DATA = JSON.parse(
  readFileSync(new URL('../data/keihyo_stema_rules_2026.json', import.meta.url), 'utf8')
);
const AI_DATA = JSON.parse(
  readFileSync(new URL('../data/japanese_ai_fingerprints_2026.json', import.meta.url), 'utf8')
);

const VALID_INDUSTRIES = new Set(['cosmetics', 'supplement', 'beauty_device', 'general_ec']);
const SEVERITY_RANK = { high: 3, medium: 2, info: 1 };

const STEMA_DISCLOSURE_RE =
  /(?:【\s*(?:PR|広告|プロモーション|タイアップ)\s*】|\[(?:PR|広告)\]|アフィリエイト広告を含み|プロモーションを含み|広告を含み|商品提供を受け|企業からの提供|sponsored|advertisement)/i;
const COMMERCIAL_SIGNAL_RE =
  /(?:アフィリエイト|公式サイトはこちら|最安購入|クーポンコード|紹介コード|提供(?:でいただき|を受け)|ギフティング|案件|今すぐ申し込む|おすすめランキング)/i;

function compileRules(rawRules) {
  return rawRules.map((r) => ({
    ...r,
    regex: new RegExp(r.pattern_source, r.pattern_flags || 'g'),
  }));
}

const COMPILED_YAKKIHO = compileRules(YAKKIHO_DATA.rules);
const COMPILED_KEIHYO = compileRules(KEIHYO_DATA.rules);
const COMPILED_AI = AI_DATA.patterns.map((p) => ({
  ...p,
  regex: new RegExp(p.pattern_source, p.pattern_flags || 'g'),
}));

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function splitSentencesJa(text) {
  return text
    .split(/(?<=[。！？\n])/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);
}

/**
 * Evaluate Japanese AI writing style tendency across 4 deterministic axes.
 * @param {string} text
 */
export function evaluateJapaneseAiStyle(text) {
  const clean = String(text || '').trim();
  const sentences = splitSentencesJa(clean);
  if (!clean) {
    return {
      aiScore: 0,
      verdict: 'human_likely',
      axes: { templateDensity: 0, endingMonotony: 0, lengthUniformity: 0, lowSpecificity: 0 },
      matchedTemplates: [],
    };
  }

  let templateWeightSum = 0;
  const matchedTemplates = [];
  for (const pat of COMPILED_AI) {
    pat.regex.lastIndex = 0;
    const hits = clean.match(pat.regex);
    if (hits && hits.length > 0) {
      templateWeightSum += pat.weight * Math.min(hits.length, 3);
      matchedTemplates.push({
        id: pat.id,
        label: pat.label,
        count: hits.length,
        weight: pat.weight,
        rewriteHintJa: pat.rewrite_hint_ja,
      });
    }
  }
  const perThousand = (templateWeightSum / Math.max(clean.length, 150)) * 600;
  const templateDensity = clamp(Math.round(perThousand), 0, 100);

  let endingMonotony = 20;
  if (sentences.length >= 3) {
    const endings = sentences.map((s) => {
      const bare = s.replace(/[。！？]+$/, '');
      if (/(?:ことができます|可能です)$/.test(bare)) return 'kanou';
      if (/(?:でしょう|でしょうか)$/.test(bare)) return 'deshou';
      if (/ます$/.test(bare)) return 'masu';
      if (/です$/.test(bare)) return 'desu';
      return 'other';
    });
    let repeats = 0;
    for (let i = 1; i < endings.length; i++) {
      if (endings[i] === endings[i - 1] && endings[i] !== 'other') repeats++;
    }
    const maxFreq = Math.max(
      ...Object.values(
        endings.reduce((acc, e) => {
          acc[e] = (acc[e] || 0) + 1;
          return acc;
        }, {})
      )
    );
    const ratio = repeats / (endings.length - 1);
    const dominance = maxFreq / endings.length;
    endingMonotony = clamp(Math.round(ratio * 65 + dominance * 35), 0, 100);
  }

  let lengthUniformity = 25;
  if (sentences.length >= 4) {
    const lens = sentences.map((s) => s.length);
    const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
    const variance = lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length;
    const cv = mean > 0 ? Math.sqrt(variance) / mean : 0;
    lengthUniformity = clamp(Math.round((1 - Math.min(cv / 0.65, 1)) * 100), 0, 100);
  }

  const numericMatches = clean.match(/[0-9０-９]+(?:\.[0-9０-９]+)?(?:円|％|%|年|月|日|時間|分|回|個|件|名|ml|mg|g|kg)/g) || [];
  const firstPersonMatches = clean.match(/(?:私自身|実際に使って|試してみた|検証したところ|個人的には|取材で|編集部で実測)/g) || [];
  const specificitySignals = numericMatches.length * 1.2 + firstPersonMatches.length * 2.5;
  const expectedSignals = Math.max(clean.length / 260, 1.5);
  const lowSpecificity = clamp(Math.round((1 - Math.min(specificitySignals / expectedSignals, 1)) * 100), 0, 100);

  const aiScore = clamp(
    Math.round(
      templateDensity * 0.42 +
        endingMonotony * 0.22 +
        lengthUniformity * 0.16 +
        lowSpecificity * 0.2
    ),
    0,
    100
  );

  const verdict = aiScore >= 65 ? 'ai_high' : aiScore >= 38 ? 'mixed' : 'human_likely';
  return {
    aiScore,
    verdict,
    axes: { templateDensity, endingMonotony, lengthUniformity, lowSpecificity },
    matchedTemplates,
  };
}

/**
 * Evaluate 2023 Japanese Stealth Marketing (ステマ規制) PR disclosure status.
 * @param {string} text
 */
export function evaluateStemaDisclosure(text) {
  const clean = String(text || '');
  const hasCommercialSignal = COMMERCIAL_SIGNAL_RE.test(clean);
  const hasDisclosure = STEMA_DISCLOSURE_RE.test(clean);
  if (!hasCommercialSignal) {
    return {
      stemaOk: true,
      hasCommercialSignal: false,
      hasDisclosure,
      noteJa: '広告・アフィリエイト誘導シグナルは検出されませんでした。',
    };
  }
  if (hasDisclosure) {
    return {
      stemaOk: true,
      hasCommercialSignal: true,
      hasDisclosure: true,
      noteJa: 'PR・広告表記が本文内に確認されました（ファーストビュー上部での明瞭表示を推奨）。',
    };
  }
  return {
    stemaOk: false,
    hasCommercialSignal: true,
    hasDisclosure: false,
    noteJa: 'アフィリエイト・提供誘導が含まれますが、冒頭の明瞭な「PR」「広告」表記が未検出です。',
  };
}

/**
 * Screen Japanese copy against Yakkiho (4 industries), Keihyo, Stema, Enjo, and AI style heuristics.
 * @param {string} text
 * @param {'cosmetics'|'supplement'|'beauty_device'|'general_ec'} [industry='cosmetics']
 */
export function screenJapaneseCopy(text, industry = 'cosmetics') {
  const normalizedIndustry = VALID_INDUSTRIES.has(industry) ? industry : 'cosmetics';
  const clean = String(text || '');
  const issues = [];
  const seen = new Set();

  const runRuleSet = (rules, filterByIndustry) => {
    for (const rule of rules) {
      if (filterByIndustry && !rule.industries.includes(normalizedIndustry)) continue;
      rule.regex.lastIndex = 0;
      let match;
      while ((match = rule.regex.exec(clean)) !== null) {
        const matchedText = match[0];
        if (!matchedText) {
          rule.regex.lastIndex++;
          continue;
        }
        const key = `${rule.id}:${match.index}`;
        if (seen.has(key)) continue;
        seen.add(key);
        issues.push({
          ruleId: rule.id,
          category: rule.category,
          severity: rule.severity,
          matchedText,
          start: match.index,
          end: match.index + matchedText.length,
          lawRef: rule.law_ref,
          reasonJa: rule.reason_ja,
          safeAlternatives: rule.safe_alternatives,
        });
        if (!rule.regex.global) break;
      }
    }
  };

  runRuleSet(COMPILED_YAKKIHO, true);
  runRuleSet(COMPILED_KEIHYO, false);

  issues.sort((a, b) => {
    const sevDiff = (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0);
    return sevDiff !== 0 ? sevDiff : a.start - b.start;
  });

  const stema = evaluateStemaDisclosure(clean);
  const ai = evaluateJapaneseAiStyle(clean);

  return {
    industry: normalizedIndustry,
    charCount: clean.length,
    ai,
    stema,
    issues,
    counts: {
      total: issues.length,
      high: issues.filter((i) => i.severity === 'high').length,
      medium: issues.filter((i) => i.severity === 'medium').length,
      info: issues.filter((i) => i.severity === 'info').length,
      yakkiho: issues.filter((i) => i.category === 'yakkiho').length,
      keihyo: issues.filter((i) => i.category === 'keihyo').length,
      stema: issues.filter((i) => i.category === 'stema').length,
      enjo: issues.filter((i) => i.category === 'enjo').length,
    },
  };
}

export const DATASET_METADATA = {
  updatedAt: YAKKIHO_DATA.updated_at,
  jurisdiction: 'JP',
  referenceCalculator: 'https://aibunshouhantei.com',
  ruleCounts: {
    yakkiho: YAKKIHO_DATA.total_rules,
    keihyoStemaEnjo: KEIHYO_DATA.total_rules,
    aiFingerprints: AI_DATA.total_patterns,
    total: YAKKIHO_DATA.total_rules + KEIHYO_DATA.total_rules + AI_DATA.total_patterns,
  },
};
