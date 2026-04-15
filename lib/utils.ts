import { clsx } from "clsx";

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function randomNoteColor(seed: string) {
  const palette = [
    "bg-[#f8d67a]",
    "bg-[#f6b7b1]",
    "bg-[#bedeb4]",
    "bg-[#bfe0ee]",
  ];
  const index =
    seed.split("").reduce((total, char) => total + char.charCodeAt(0), 0) %
    palette.length;
  return palette[index];
}

export function randomRotation(seed: string) {
  const values = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
  const index =
    seed.split("").reduce((total, char) => total + char.charCodeAt(0), 0) %
    values.length;
  return values[index];
}
