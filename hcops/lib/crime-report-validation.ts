export function normalizeCrimeDescription(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function validateCrimeDescription(value: string): {
  normalized: string;
  error: string | null;
  requiresReview: boolean;
} {
  const normalized = normalizeCrimeDescription(value);
  if (!normalized) {
    return { normalized, error: "Description is required.", requiresReview: false };
  }
  if (normalized.length < 20) {
    return { normalized, error: "Minimum 20 characters required.", requiresReview: false };
  }

  const words = normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
  const meaningfulWords = words.filter((word) => /\p{L}/u.test(word));
  if (meaningfulWords.length < 4) {
    return {
      normalized,
      error: "Use at least four meaningful words to describe the incident.",
      requiresReview: false,
    };
  }

  const compact = normalized.replace(/\s+/gu, "").toLocaleLowerCase();
  if (/(.)\1{5,}/u.test(normalized)
    || /asdfghjkl|qwertyuiop|zxcvbnm|mnbvcxz|lkjhgfdsa|poiuytrewq/u.test(compact)) {
    return {
      normalized,
      error: "Enter a description of what happened, not repeated or keyboard characters.",
      requiresReview: false,
    };
  }

  if (words.length >= 4
    && new Set(words.map((word) => word.toLocaleLowerCase())).size === 1) {
    return {
      normalized,
      error: "Repeated words do not provide enough incident details.",
      requiresReview: false,
    };
  }

  const requiresReview = words.some((word) => {
    if (!/^[a-z]{12,}$/iu.test(word)) return false;
    return (word.match(/[aeiou]/giu) ?? []).length <= 1;
  });
  return { normalized, error: null, requiresReview };
}
