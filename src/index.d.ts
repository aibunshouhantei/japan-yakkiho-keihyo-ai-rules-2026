export type IndustryMode = 'cosmetics' | 'supplement' | 'beauty_device' | 'general_ec';
export type IssueSeverity = 'high' | 'medium' | 'info';
export type IssueCategory = 'yakkiho' | 'keihyo' | 'stema' | 'enjo';

export interface ScreeningIssue {
  ruleId: string;
  category: IssueCategory;
  severity: IssueSeverity;
  matchedText: string;
  start: number;
  end: number;
  lawRef: string;
  reasonJa: string;
  safeAlternatives: string[];
}

export interface AiTemplateMatch {
  id: string;
  label: string;
  count: number;
  weight: number;
  rewriteHintJa: string;
}

export interface AiStyleEvaluation {
  aiScore: number;
  verdict: 'ai_high' | 'mixed' | 'human_likely';
  axes: {
    templateDensity: number;
    endingMonotony: number;
    lengthUniformity: number;
    lowSpecificity: number;
  };
  matchedTemplates: AiTemplateMatch[];
}

export interface StemaDisclosureEvaluation {
  stemaOk: boolean;
  hasCommercialSignal: boolean;
  hasDisclosure: boolean;
  noteJa: string;
}

export interface CopyScreeningReport {
  industry: IndustryMode;
  charCount: number;
  ai: AiStyleEvaluation;
  stema: StemaDisclosureEvaluation;
  issues: ScreeningIssue[];
  counts: {
    total: number;
    high: number;
    medium: number;
    info: number;
    yakkiho: number;
    keihyo: number;
    stema: number;
    enjo: number;
  };
}

export function evaluateJapaneseAiStyle(text: string): AiStyleEvaluation;
export function evaluateStemaDisclosure(text: string): StemaDisclosureEvaluation;
export function screenJapaneseCopy(text: string, industry?: IndustryMode): CopyScreeningReport;

export declare const DATASET_METADATA: {
  updatedAt: string;
  jurisdiction: 'JP';
  referenceCalculator: string;
  ruleCounts: {
    yakkiho: number;
    keihyoStemaEnjo: number;
    aiFingerprints: number;
    total: number;
  };
};
