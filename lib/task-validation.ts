/** Minsta längd på uppgiften efter trim. Samma regel i formulär och API. */
export const MIN_TASK_LENGTH = 8;

/**
 * Tom eller för kort uppgift. Returnerar ett felmeddelande, eller null om texten duger.
 */
export function taskValidationMessage(task: string): string | null {
  const trimmed = task.trim();
  if (!trimmed) {
    return "Skriv vilken uppgift skillen ska klara. En tom ruta ger ingen SKILL.md.";
  }
  if (trimmed.length < MIN_TASK_LENGTH) {
    return "Beskriv uppgiften lite mer utförligt (minst en mening).";
  }
  return null;
}
