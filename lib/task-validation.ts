/** Minsta längd på uppgiften efter trim. Samma regel i formulär och API. */
export const MIN_TASK_LENGTH = 8;

/** Texten skickas till AI:n, så längden styr kostnaden. */
export const MAX_TASK_LENGTH = 2000;
export const MAX_FIELD_LENGTH = 100;

/**
 * Tom, för kort eller för lång uppgift. Returnerar ett felmeddelande, eller null om texten duger.
 */
export function taskValidationMessage(task: string): string | null {
  const trimmed = task.trim();
  if (!trimmed) {
    return "Skriv vilken uppgift skillen ska klara. En tom ruta ger ingen SKILL.md.";
  }
  if (trimmed.length < MIN_TASK_LENGTH) {
    return "Beskriv uppgiften lite mer utförligt (minst en mening).";
  }
  if (trimmed.length > MAX_TASK_LENGTH) {
    return `Korta ner uppgiften till högst ${MAX_TASK_LENGTH} tecken.`;
  }
  return null;
}
