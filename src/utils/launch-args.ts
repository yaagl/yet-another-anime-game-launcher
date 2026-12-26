export function parseLaunchArgs(raw: string | undefined): string[] {
  if (!raw) return [];

  const args: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  let hasToken = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];

    if (ch === "\0" || ch === "\r" || ch === "\n") {
      if (quote === null && hasToken) {
        args.push(current);
        current = "";
        hasToken = false;
      }
      continue;
    }

    if (quote === '"') {
      if (ch === "\\") {
        let bsCount = 1;
        while (raw[i + bsCount] === "\\") {
          bsCount++;
        }
        if (raw[i + bsCount] === '"') {
          current += "\\".repeat(Math.floor(bsCount / 2));
          if (bsCount % 2 === 1) {
            current += '"';
          } else {
            quote = null;
          }
          i += bsCount;
        } else {
          current += "\\".repeat(bsCount);
          i += bsCount - 1;
        }
      } else if (ch === '"') {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }

    if (quote === "'") {
      if (ch === "'") {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }

    if (/\s/.test(ch)) {
      if (hasToken) {
        args.push(current);
        current = "";
        hasToken = false;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      hasToken = true;
      continue;
    }

    current += ch;
    hasToken = true;
  }

  if (hasToken) {
    args.push(current);
  }

  return args;
}

const BATCH_NEEDS_QUOTES_RE = /[\s"&|<>^()!;=,]/;

export function formatBatchArg(arg: string): string {
  const clean = arg.replace(/[\0\r\n]/g, "");
  const escapedPercent = clean.replaceAll("%", "%%");
  if (escapedPercent.length === 0) {
    return '""';
  }
  if (!BATCH_NEEDS_QUOTES_RE.test(escapedPercent)) {
    return escapedPercent;
  }
  if (!escapedPercent.includes('"')) {
    return `"${escapedPercent.replace(/\\+$/, "$&$&")}"`;
  }
  const parts = escapedPercent.split('"');
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    const seg = parts[i];
    if (seg.length > 0) {
      out += `"${seg.replace(/\\+$/, "$&$&")}"`;
    }
    if (i < parts.length - 1) {
      out += '\\^"';
    }
  }
  return out;
}

export function formatBatchArgs(args: readonly string[]): string {
  return args.map(formatBatchArg).join(" ");
}
