import type { ReactNode } from "react";

export type Tone = "violet" | "blue" | "teal" | "amber" | "neutral" | "red";
export const tones: Record<Tone, string> = {
  violet: "bg-[#efecff] text-[#4936be]",
  blue: "bg-[#eaf1ff] text-[#315ba3]",
  teal: "bg-[#e4f6ee] text-[#116652]",
  amber: "bg-[#fff1dc] text-[#895215]",
  neutral: "bg-[#edf1f7] text-[#475671]",
  red: "bg-[#ffe8e9] text-[#a32133]",
};
export const card =
  "min-w-0 rounded-[14px] border border-line bg-white shadow-[0_2px_5px_#192c4e05]";
export const control =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3.5 text-sm font-semibold text-ink hover:bg-[#f2f3ff]";
export const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-[#3828ad]";
export const textLink =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-semibold text-brand hover:bg-[#efecff]";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
