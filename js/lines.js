// Finds which line of the user's program is running, from a stack trace.
// Code made with the Function constructor reports its own line numbers,
// shifted by the generated function header, so the shift is measured once.
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const LINE_RE = /(?:<anonymous>|> (?:Async)?Function):(\d+):\d+/;

let offset = -1;
try {
  const stack = await new AsyncFunction("a", "b", "c", "d", "return new Error().stack;")();
  const match = String(stack).match(LINE_RE);
  if (match) offset = Number(match[1]) - 1;
} catch {
  offset = -1;
}

/** Line (1-based) of the innermost user-program frame, or null if unknown. */
export function callerLine() {
  if (offset < 0) return null;
  const match = String(new Error().stack).match(LINE_RE);
  return match ? Number(match[1]) - offset : null;
}
