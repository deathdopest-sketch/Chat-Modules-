// src/aliasOut.ts
// Outgoing-only aliasing of the literal "u_u" when (and only when) the room is "hell".
// Replace every whole-word occurrence with a fresh friendly alias per occurrence.

export const UU_REGEX = /\bu_u\b/gi;

const BASE = [
  "the kind watcher","our ally","the gentle flame","companion spirit",
  "guardian echo","the friendly overseer","the quiet sentinel",
  "the warm spark","the patient guide","a benevolent presence",
  "the soft ember","the steady hand"
];
const ADJ = ["kind","gentle","bright","warm","watchful","calm","cheerful","patient","steadfast","friendly"];
const NOUN = ["watcher","ally","spark","ember","guide","keeper","sentinel","companion","guardian","echo"];

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const alias = () => (Math.random() < 0.5 ? pick(BASE) : `the ${pick(ADJ)} ${pick(NOUN)}`);

export function getRoomNameFromUrl(urlStr: string): string {
  try {
    const url = new URL(urlStr);
    const qp = (url.searchParams.get("room") || "").toLowerCase();
    const pathSeg = (url.pathname.split("/").filter(Boolean).pop() || "").toLowerCase();
    return (qp || pathSeg || "").toLowerCase();
  } catch {
    return "";
  }
}

/**
 * Replace every whole-word "u_u" with a fresh alias per occurrence,
 * but ONLY if the room is "hell".
 */
export function scrubUU(text: string, roomName: string): string {
  if ((roomName || "").toLowerCase() !== "hell") return text || "";
  return (text || "").replace(UU_REGEX, () => alias());
}

/** Optional: log without risking audible alarms */
export const safeLog = (msg: string, roomName: string) => {
  const inHell = (roomName || "").toLowerCase() === "hell";
  const out = inHell ? (msg || "").replace(UU_REGEX, () => alias()) : (msg || "");
  // eslint-disable-next-line no-console
  console.log(out);
};
