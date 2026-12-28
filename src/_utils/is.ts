/**
 * Type guards and runtime type checks.
 *
 * All predicates accept unknown and provide TypeScript type narrowing.
 */

const objectToString = Object.prototype.toString;
const objectGetPrototypeOf = Object.getPrototypeOf;

type AnyFunction = (...args: any[]) => any;

type TypedArray =
  | Int8Array
  | Uint8Array
  | Uint8ClampedArray
  | Int16Array
  | Uint16Array
  | Int32Array
  | Uint32Array
  | Float32Array
  | Float64Array
  | BigInt64Array
  | BigUint64Array;

function getTag(value: unknown): string {
  return objectToString.call(value);
}

function hasTag(value: unknown, tag: string): boolean {
  return getTag(value) === `[object ${tag}]`;
}

// -----------------------------------------------------------------------------
// Nullish
// -----------------------------------------------------------------------------

export function isNull(value: unknown): value is null {
  return value === null;
}

export function isUndefined(value: unknown): value is undefined {
  return value === undefined;
}

export function isNullish(value: unknown): value is null | undefined {
  return value == null;
}

export function isEmpty(value: unknown): boolean {
  if (value == null) return true;

  if (typeof value === "string" || Array.isArray(value)) {
    return value.length === 0;
  }

  if (value instanceof Map || value instanceof Set) {
    return value.size === 0;
  }

  if (typeof value === "object") {
    const prototype = Object.getPrototypeOf(value);
    if (prototype === Object.prototype || prototype === null) {
      return Object.keys(value).length === 0;
    }
  }

  return false;
}

// -----------------------------------------------------------------------------
// Primitive
// -----------------------------------------------------------------------------

export function isString(value: unknown): value is string {
  return typeof value === "string";
}

export function isNumber(value: unknown): value is number {
  return typeof value === "number";
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

export function isSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

export function isNaN(value: unknown): value is number {
  return typeof value === "number" && Number.isNaN(value);
}

export function isBool(value: unknown): value is boolean {
  return typeof value === "boolean";
}

export function isBigInt(value: unknown): value is bigint {
  return typeof value === "bigint";
}

export function isSymbol(value: unknown): value is symbol {
  return typeof value === "symbol";
}

export function isPrimitive(
  value: unknown
): value is string | number | boolean | bigint | symbol | null | undefined {
  return value === null || (typeof value !== "object" && typeof value !== "function");
}

// -----------------------------------------------------------------------------
// Object
// -----------------------------------------------------------------------------

export function isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

export function isObjectLike(value: unknown): value is object | AnyFunction {
  return (typeof value === "object" && value !== null) || typeof value === "function";
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (getTag(value) !== "[object Object]") return false;
  const prototype = objectGetPrototypeOf(value);

  if (prototype === null) {
    return true;
  }

  return objectGetPrototypeOf(prototype) === null;
}

export function isEmptyObject(value: unknown): value is Record<string, unknown> {
  return isPlainObject(value) && Reflect.ownKeys(value).length === 0;
}

// -----------------------------------------------------------------------------
// Array
// -----------------------------------------------------------------------------

export function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

export function isArrayLike(value: unknown): value is { length: number } {
  if (value == null || typeof value === "function") return false;
  const length = (value as { length?: unknown }).length;

  return typeof length === "number" && Number.isSafeInteger(length) && length >= 0;
}

export function isArguments(value: unknown): value is IArguments {
  return hasTag(value, "Arguments");
}

// -----------------------------------------------------------------------------
// Function
// -----------------------------------------------------------------------------

export function isFunc(value: unknown): value is AnyFunction {
  return typeof value === "function";
}

export function isAsyncFunc(value: unknown): value is AnyFunction {
  return hasTag(value, "AsyncFunction");
}

export function isGeneratorFunc(value: unknown): value is AnyFunction {
  return hasTag(value, "GeneratorFunction");
}

export function isAsyncGeneratorFunc(value: unknown): value is AnyFunction {
  return hasTag(value, "AsyncGeneratorFunction");
}

// -----------------------------------------------------------------------------
// Promise
// -----------------------------------------------------------------------------

export function isPromise<T = unknown>(value: unknown): value is Promise<T> {
  return hasTag(value, "Promise");
}

export function isPromiseLike<T = unknown>(value: unknown): value is PromiseLike<T> {
  return isObjectLike(value) && typeof (value as { then?: unknown }).then === "function";
}

// -----------------------------------------------------------------------------
// Date & RegExp
// -----------------------------------------------------------------------------

export function isDate(value: unknown): value is Date {
  return hasTag(value, "Date");
}

export function isValidDate(value: unknown): value is Date {
  return isDate(value) && !Number.isNaN(Date.prototype.getTime.call(value));
}

export function isRegExp(value: unknown): value is RegExp {
  return hasTag(value, "RegExp");
}

// -----------------------------------------------------------------------------
// Error
// -----------------------------------------------------------------------------

export function isError(value: unknown): value is Error {
  return value instanceof Error || hasTag(value, "Error");
}

export function isAggregateError(value: unknown): value is AggregateError {
  return hasTag(value, "AggregateError");
}

// -----------------------------------------------------------------------------
// Map & Set
// -----------------------------------------------------------------------------

export function isMap<K = unknown, V = unknown>(value: unknown): value is Map<K, V> {
  return hasTag(value, "Map");
}

export function isWeakMap<K extends WeakKey = WeakKey, V = unknown>(
  value: unknown
): value is WeakMap<K, V> {
  return hasTag(value, "WeakMap");
}

export function isSet<T = unknown>(value: unknown): value is Set<T> {
  return hasTag(value, "Set");
}

export function isWeakSet<T extends WeakKey = WeakKey>(value: unknown): value is WeakSet<T> {
  return hasTag(value, "WeakSet");
}

// -----------------------------------------------------------------------------
// ArrayBuffer & TypedArray
// -----------------------------------------------------------------------------

export function isArrayBuffer(value: unknown): value is ArrayBuffer {
  return hasTag(value, "ArrayBuffer");
}

export function isSharedArrayBuffer(value: unknown): value is SharedArrayBuffer {
  return hasTag(value, "SharedArrayBuffer");
}

export function isDataView(value: unknown): value is DataView {
  return hasTag(value, "DataView");
}

export function isTypedArray(value: unknown): value is TypedArray {
  return ArrayBuffer.isView(value) && !isDataView(value);
}

export function isArrayBufferView(value: unknown): value is ArrayBufferView {
  return ArrayBuffer.isView(value);
}

// -----------------------------------------------------------------------------
// Boxed primitives
// -----------------------------------------------------------------------------

// oxlint-disable-next-line typescript/no-wrapper-object-types
export function isStringObject(value: unknown): value is String {
  return hasTag(value, "String");
}

// oxlint-disable-next-line typescript/no-wrapper-object-types
export function isNumberObject(value: unknown): value is Number {
  return hasTag(value, "Number");
}

// oxlint-disable-next-line typescript/no-wrapper-object-types
export function isBoolObject(value: unknown): value is Boolean {
  return hasTag(value, "Boolean");
}

// oxlint-disable-next-line typescript/no-wrapper-object-types
export function isBigIntObject(value: unknown): value is Object {
  return hasTag(value, "BigInt");
}

// oxlint-disable-next-line typescript/no-wrapper-object-types
export function isSymbolObject(value: unknown): value is Object {
  return hasTag(value, "Symbol");
}

// -----------------------------------------------------------------------------
// Other built-in objects
// -----------------------------------------------------------------------------

export function isURL(value: unknown): value is URL {
  return hasTag(value, "URL");
}

export function isURLSearchParams(value: unknown): value is URLSearchParams {
  return hasTag(value, "URLSearchParams");
}

export function isBlob(value: unknown): value is Blob {
  return hasTag(value, "Blob");
}

export function isFile(value: unknown): value is File {
  return hasTag(value, "File");
}

export function isFormData(value: unknown): value is FormData {
  return hasTag(value, "FormData");
}

export function isHeaders(value: unknown): value is Headers {
  return hasTag(value, "Headers");
}

export function isRequest(value: unknown): value is Request {
  return hasTag(value, "Request");
}

export function isResponse(value: unknown): value is Response {
  return hasTag(value, "Response");
}

export function isPromiseConstructor(value: unknown): value is PromiseConstructor {
  return value === Promise;
}

// -----------------------------------------------------------------------------
// DOM
// -----------------------------------------------------------------------------

export function isElement(value: unknown): value is Element {
  return (
    isObject(value) &&
    (value as Node).nodeType === 1 &&
    typeof (value as Element).nodeName === "string"
  );
}

export function isHTMLElement(value: unknown): value is HTMLElement {
  return isElement(value) && (value as HTMLElement).namespaceURI === "http://www.w3.org/1999/xhtml";
}

export function isNode(value: unknown): value is Node {
  return (
    isObject(value) &&
    typeof (value as Node).nodeType === "number" &&
    typeof (value as Node).nodeName === "string"
  );
}
