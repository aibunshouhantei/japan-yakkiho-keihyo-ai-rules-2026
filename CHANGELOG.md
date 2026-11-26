# Changelog

All notable changes to this reference dataset and deterministic screening engine are documented in this file.

## [2026.1.0] - 2026-11-26

### Added
- `data/yakkiho_rules_2026.json` & `.csv`: 160 Japanese PMD Act (*Yakkiho*) screening rules across 4 industry modes (`cosmetics`, `supplement`, `beauty_device`, `general_ec`) with safe rewrite alternatives.
- `data/keihyo_stema_rules_2026.json` & `.csv`: 105 Act against Unjustifiable Premiums (*Keihin Hyojihou*), 2023 Stealth Marketing (*Stema*), and SNS risk rules.
- `data/japanese_ai_fingerprints_2026.json` & `.csv`: 88 Japanese LLM boilerplate fingerprints with rewrite hints.
- `src/index.js` & `src/index.d.ts`: Zero-dependency Node.js 18+ ESM screening functions (`screenJapaneseCopy`, `evaluateStemaDisclosure`, `evaluateJapaneseAiStyle`).
- `test/calc.test.js`: Automated `node:test` verification suite covering rule screening, industry pruning, Stema disclosure, 4-axis AI heuristics, and JSON/CSV parity.
