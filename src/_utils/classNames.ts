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
  let out = "";
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!arg) continue;
    if (isString(arg) || isNumber(arg)) {
      out = out ? `${out} ${arg}` : String(arg);
    } else if (isArray(arg)) {
      const inner = cx(...(arg as ClassValue[]));
      if (inner) out = out ? `${out} ${inner}` : inner;
    } else if (isObject(arg)) {
      for (const k in arg) {
        if (Object.hasOwn(arg, k) && arg[k]) {
          out = out ? `${out} ${k}` : k;
        }
      }
    }
  }
  return out;
}
