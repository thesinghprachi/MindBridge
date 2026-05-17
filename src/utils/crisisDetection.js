const KEYWORDS = [
  'suicide',
  'kill myself',
  'end it all',
  "can't go on",
  'hopeless',
  'self harm',
  'hurt myself',
  "don't want to live",
  'want to die',
  'no reason to live',
];

export const isCrisisMessage = (text = '') => {
  const normalized = text.toLowerCase();
  return KEYWORDS.some((phrase) => normalized.includes(phrase));
};
