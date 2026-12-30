/** "Asha Rao" → "AR" */
export function initials(name: string) {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map((w) => [...w][0] ?? "")
    .join("")
    .toUpperCase();
}
