// snake_case → camelCase (deep, handles arrays)
export function toCamel(obj) {
  if (Array.isArray(obj)) return obj.map(toCamel);
  if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [
        k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()),
        toCamel(v),
      ])
    );
  }
  return obj;
}

// Simple tokenizer for reasoning scoring
export function tokenize(text) {
  if (!text) return new Set();
  return new Set(
    text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2)
  );
}

// Reasoning overlap score (0–50)
export function calcReasoningScore(correctReasoning, studentReasoning) {
  if (!correctReasoning || !studentReasoning) return 0;
  const correct = tokenize(correctReasoning);
  const student = tokenize(studentReasoning);
  const overlap = [...student].filter(w => correct.has(w)).length;
  return Math.min(50, Math.round((overlap / Math.max(correct.size, 1)) * 50));
}