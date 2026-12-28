import { isArray, isNumber, isObject, isString } from "./is";

export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, boolean | null | undefined>;

export function cx(...args: ClassValue[]): string {
  const out: string[] = [];
  for (const arg of args) {
    if (!arg) continue;
    if (isString(arg) || isNumber(arg)) {
      out.push(String(arg));
    } else if (isArray(arg)) {
      const inner = cx(...(arg as ClassValue[]));
      if (inner) out.push(inner);
    } else if (isObject(arg)) {
      for (const [k, v] of Object.entries(arg)) {
        if (v) out.push(k);
      }
    }
  }
  return out.join(" ");
}
