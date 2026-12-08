export function toSkeleton(text: string): string {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.split(/\s+/).slice(0, 3).join(" ") + " …")
    .join("\n");
}

export function toPauseText(text: string): string {
  return text.replace(/([.!?])\s+/g, "$1\n\n");
}
