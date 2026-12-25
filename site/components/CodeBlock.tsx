import { createMemo, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type CodeLang = "tsx" | "bash";

type TokenKind =
  | "plain"
  | "comment"
  | "string"
  | "keyword"
  | "tag"
  | "attr"
  | "number"
  | "fn"
  | "punct"
  | "operator"
  | "cmd";

interface Token {
  kind: TokenKind;
  value: string;
}

const JS_KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "default",
  "const",
  "let",
  "var",
  "function",
  "return",
  "type",
  "interface",
  "extends",
  "as",
  "new",
  "async",
  "await",
  "if",
  "else",
  "for",
  "of",
  "in",
  "switch",
  "case",
  "break",
  "continue",
  "try",
  "catch",
  "finally",
  "throw",
  "typeof",
  "keyof",
  "true",
  "false",
  "null",
  "undefined",
  "void",
]);

const BASH_COMMANDS = new Set(["pnpm", "npm", "npx", "yarn", "bun", "git", "cd", "ls"]);

const pushToken = (tokens: Token[], kind: TokenKind, value: string) => {
  if (!value) return;
  const last = tokens[tokens.length - 1];
  if (last && last.kind === kind) {
    last.value += value;
  } else {
    tokens.push({ kind, value });
  }
};

function tokenizeBash(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let lineStart = true;

  while (i < code.length) {
    const ch = code[i];

    if (ch === "\n") {
      pushToken(tokens, "plain", ch);
      i++;
      lineStart = true;
      continue;
    }

    if (ch === " " || ch === "\t") {
      pushToken(tokens, "plain", ch);
      i++;
      continue;
    }

    if (ch === "#") {
      const end = code.indexOf("\n", i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      pushToken(tokens, "comment", slice);
      i += slice.length;
      continue;
    }

    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < code.length && code[j] !== ch) {
        if (code[j] === "\\") j++;
        j++;
      }
      pushToken(tokens, "string", code.slice(i, Math.min(j + 1, code.length)));
      i = j + 1;
      lineStart = false;
      continue;
    }

    if (lineStart && ch === "$") {
      pushToken(tokens, "punct", ch);
      i++;
      continue;
    }

    let j = i;
    while (j < code.length && !/[\s"'#]/.test(code[j])) j++;
    const word = code.slice(i, j);
    if (lineStart && BASH_COMMANDS.has(word)) {
      pushToken(tokens, "cmd", word);
    } else if (word.startsWith("-")) {
      pushToken(tokens, "attr", word);
    } else {
      pushToken(tokens, "plain", word);
    }
    i = j;
    lineStart = false;
  }

  return tokens;
}

const isIdentStart = (ch: string) => /[A-Za-z_$]/.test(ch);
const isIdentPart = (ch: string) => /[A-Za-z0-9_$-]/.test(ch);
const isTagIdentPart = (ch: string) => /[A-Za-z0-9_.-]/.test(ch);

function tokenizeTsx(code: string): Token[] {
  const tokens: Token[] = [];
  // Track nested contexts: "code" for JS/JSX body, "tag" for inside <Tag ...>
  const stack: Array<"code" | "tag"> = ["code"];
  let i = 0;

  const mode = () => stack[stack.length - 1];

  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1] ?? "";

    // Whitespace
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      pushToken(tokens, "plain", ch);
      i++;
      continue;
    }

    // Comments (only when not inside a JSX text node after >? Keep simple: // and /* */)
    if (ch === "/" && next === "/") {
      const end = code.indexOf("\n", i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      pushToken(tokens, "comment", slice);
      i += slice.length;
      continue;
    }
    if (ch === "/" && next === "*") {
      const end = code.indexOf("*/", i + 2);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end + 2);
      pushToken(tokens, "comment", slice);
      i += slice.length;
      continue;
    }

    // Strings & template literals
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      pushToken(tokens, "string", code.slice(i, j));
      i = j;
      continue;
    }

    // Inside JSX opening tag: <Tag attr="val" flag prop={expr} />
    if (mode() === "tag") {
      if (ch === "/" && next === ">") {
        pushToken(tokens, "punct", "/>");
        i += 2;
        stack.pop();
        continue;
      }
      if (ch === ">") {
        pushToken(tokens, "punct", ">");
        i++;
        stack.pop();
        continue;
      }
      if (ch === "{") {
        pushToken(tokens, "punct", "{");
        i++;
        stack.push("code");
        continue;
      }
      if (ch === "=") {
        pushToken(tokens, "operator", "=");
        i++;
        continue;
      }
      if (isIdentStart(ch)) {
        let j = i + 1;
        while (j < code.length && isIdentPart(code[j])) j++;
        pushToken(tokens, "attr", code.slice(i, j));
        i = j;
        continue;
      }
      pushToken(tokens, "punct", ch);
      i++;
      continue;
    }

    // Code mode: check JSX closing tag </Tag> or fragment </>
    if (ch === "<" && next === "/") {
      let j = i + 2;
      while (j < code.length && isTagIdentPart(code[j])) j++;
      const tagName = code.slice(i + 2, j);
      if (j < code.length && code[j] === ">") {
        pushToken(tokens, "punct", "</");
        if (tagName) pushToken(tokens, "tag", tagName);
        pushToken(tokens, "punct", ">");
        i = j + 1;
        continue;
      }
    }

    // Code mode: check JSX opening tag <Tag ... or fragment <>
    if (ch === "<" && (next === ">" || /[A-Za-z_]/.test(next))) {
      // Avoid treating `a < b` or `arr<T>` immediately after an ident/number as JSX
      const prevNonSpace = (() => {
        for (let k = i - 1; k >= 0; k--) {
          if (!/\s/.test(code[k])) return code[k];
        }
        return "";
      })();
      if (next === ">") {
        pushToken(tokens, "punct", "<>");
        i += 2;
        continue;
      }
      if (!/[A-Za-z0-9_)\]]/.test(prevNonSpace) || prevNonSpace === "") {
        let j = i + 1;
        while (j < code.length && isTagIdentPart(code[j])) j++;
        pushToken(tokens, "punct", "<");
        pushToken(tokens, "tag", code.slice(i + 1, j));
        i = j;
        stack.push("tag");
        continue;
      }
    }

    // Braces track nested code frames inside tag attributes
    if (ch === "{") {
      pushToken(tokens, "punct", "{");
      i++;
      if (stack.length > 1) stack.push("code");
      continue;
    }
    if (ch === "}") {
      pushToken(tokens, "punct", "}");
      i++;
      if (stack.length > 1) stack.pop();
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < code.length && /[0-9._]/.test(code[j])) j++;
      pushToken(tokens, "number", code.slice(i, j));
      i = j;
      continue;
    }

    // Identifiers / keywords / function calls
    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < code.length && /[A-Za-z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);
      if (JS_KEYWORDS.has(word)) {
        pushToken(tokens, "keyword", word);
      } else if (code[j] === "(") {
        pushToken(tokens, "fn", word);
      } else {
        pushToken(tokens, "plain", word);
      }
      i = j;
      continue;
    }

    // Multi-char operators
    if (ch === "=" && next === ">") {
      pushToken(tokens, "operator", "=>");
      i += 2;
      continue;
    }
    if (ch === "=" && next === "=") {
      const len = code[i + 2] === "=" ? 3 : 2;
      pushToken(tokens, "operator", code.slice(i, i + len));
      i += len;
      continue;
    }
    if (ch === "!" && next === "=") {
      const len = code[i + 2] === "=" ? 3 : 2;
      pushToken(tokens, "operator", code.slice(i, i + len));
      i += len;
      continue;
    }

    if (/[()[\].,;:]/.test(ch)) {
      pushToken(tokens, "punct", ch);
    } else if (/[=+\-*/%<>!&|?]/.test(ch)) {
      pushToken(tokens, "operator", ch);
    } else {
      pushToken(tokens, "plain", ch);
    }
    i++;
  }

  return tokens;
}

export function HighlightedCode(props: { code: string; lang?: CodeLang }) {
  const tokens = createMemo(() =>
    props.lang === "bash" ? tokenizeBash(props.code) : tokenizeTsx(props.code)
  );

  return (
    <code>
      <For each={tokens()}>
        {(tok) =>
          tok.kind === "plain" ? tok.value : <span class={`tok-${tok.kind}`}>{tok.value}</span>
        }
      </For>
    </code>
  );
}

export function CodeBlock(props: {
  code: string;
  lang?: CodeLang;
  class?: string;
  style?: JSX.CSSProperties;
}) {
  return (
    <pre class={props.class ?? "site-code-block"} style={props.style}>
      <HighlightedCode code={props.code} lang={props.lang} />
    </pre>
  );
}
