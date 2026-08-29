import { getAllRtiResponses, RtiResponseItem } from './rtiResponses';
import { RtiRequestItem } from '../data/mockData';

export type QuestionClassificationType =
  | 'DATABASE_MATCH'
  | 'MOST_ASKED'
  | 'MOST_ASKED_AND_DATABASE_MATCH'
  | 'REGULAR';

export interface ClassificationResult {
  classification: QuestionClassificationType;
  badgeLabel: string;
  isSpecialAppealEligible: boolean;
  appealWindowDays: number;
  explanation: string;
  matchedItem?: RtiResponseItem | null;
}

export function classifyRtiQuestion(question: string): ClassificationResult {
  if (!question || !question.trim()) {
    return {
      classification: 'REGULAR',
      badgeLabel: 'Regular RTI',
      isSpecialAppealEligible: false,
      appealWindowDays: 30,
      explanation: 'Standard RTI application subject to statutory 30-day response timeline.'
    };
  }

  const qLower = question.toLowerCase();
  const responses = getAllRtiResponses();

  let matchedItem: RtiResponseItem | null = null;
  let isDatabaseMatch = false;
  let isMostAsked = false;

  for (const resp of responses) {
    const respQLower = resp.question.toLowerCase();

    const keywords = resp.question.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const matchesKeyword = keywords.filter(k => qLower.includes(k)).length >= 2;

    const topicMatch =
      (qLower.includes('pm-kisan') || qLower.includes('pm kisan') || qLower.includes('kisan')) && resp.category === 'Agriculture' ||
      (qLower.includes('railway') || qLower.includes('train')) && resp.category === 'Railways' ||
      (qLower.includes('epfo') || qLower.includes('pf') || qLower.includes('provident fund')) && resp.category === 'EPFO' ||
      (qLower.includes('aadhaar') || qLower.includes('uidai')) && resp.category === 'Aadhaar' ||
      (qLower.includes('passport')) && resp.category === 'Passports' ||
      (qLower.includes('kendriya vidyalaya') || qLower.includes('school')) && resp.category === 'Education';

    if (matchesKeyword || topicMatch || qLower.includes(respQLower) || respQLower.includes(qLower)) {
      matchedItem = resp;
      isDatabaseMatch = true;
      if (resp.people_asked >= 50 || resp.popularity_level === 'Most Asked' || resp.popularity_level === 'Highly Asked') {
        isMostAsked = true;
      }
      break;
    }
  }

  if (!isMostAsked && (qLower.includes('pm-kisan') || qLower.includes('pm kisan') || qLower.includes('aadhaar') || qLower.includes('epfo') || qLower.includes('passport'))) {
    isMostAsked = true;
  }

  let classification: QuestionClassificationType = 'REGULAR';
  let badgeLabel = 'Regular RTI';
  let isSpecialAppealEligible = false;
  let appealWindowDays = 30;
  let explanation = 'Standard RTI application subject to statutory 30-day response timeline.';

  if (isDatabaseMatch && isMostAsked) {
    classification = 'MOST_ASKED_AND_DATABASE_MATCH';
    badgeLabel = 'Frequently Asked • Database Match';
    isSpecialAppealEligible = true;
    appealWindowDays = 7;
    explanation = 'This question matches information already available in our response database or is frequently asked.';
  } else if (isDatabaseMatch) {
    classification = 'DATABASE_MATCH';
    badgeLabel = 'Database Match';
    isSpecialAppealEligible = true;
    appealWindowDays = 7;
    explanation = 'This question matches information already available in our response database.';
  } else if (isMostAsked) {
    classification = 'MOST_ASKED';
    badgeLabel = 'Frequently Asked';
    isSpecialAppealEligible = true;
    appealWindowDays = 7;
    explanation = 'This question is identified as a frequently asked RTI question in our database.';
  }

  return {
    classification,
    badgeLabel,
    isSpecialAppealEligible,
    appealWindowDays,
    explanation,
    matchedItem
  };
}

export function evaluateSpecialAppealStatus(req: RtiRequestItem): {
  isSpecial: boolean;
  classification: QuestionClassificationType;
  badgeLabel: string;
  explanation: string;
  appealAvailable: boolean;
  windowClosed: boolean;
  daysRemaining: number;
  submissionDateStr: string;
} {
  const classificationInfo = classifyRtiQuestion(req.originalRequest || req.title || '');
  const finalClass = req.questionClassification || classificationInfo.classification;

  const isSpecial = finalClass === 'DATABASE_MATCH' || finalClass === 'MOST_ASKED' || finalClass === 'MOST_ASKED_AND_DATABASE_MATCH';

  if (!isSpecial) {
    return {
      isSpecial: false,
      classification: 'REGULAR',
      badgeLabel: 'Regular RTI',
      explanation: 'Standard RTI application subject to statutory 30-day response timeline.',
      appealAvailable: false,
      windowClosed: false,
      daysRemaining: 0,
      submissionDateStr: req.submittedAt || req.createdAt
    };
  }

  const badgeLabel = finalClass === 'MOST_ASKED_AND_DATABASE_MATCH'
    ? 'Frequently Asked • Database Match'
    : finalClass === 'DATABASE_MATCH'
    ? 'Database Match'
    : 'Frequently Asked';

  const subDate = new Date(req.submittedAt || req.createdAt);
  const now = new Date();

  // 7-day window calculation from submission date
  const windowEndMs = subDate.getTime() + (7 * 24 * 60 * 60 * 1000);
  const diffMs = windowEndMs - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));

  const windowClosed = diffMs <= 0;
  const appealAvailable = !windowClosed;

  return {
    isSpecial: true,
    classification: finalClass,
    badgeLabel,
    explanation: 'This question matches information already available in our response database or is frequently asked.',
    appealAvailable,
    windowClosed,
    daysRemaining,
    submissionDateStr: req.submittedAt || req.createdAt
  };
}
