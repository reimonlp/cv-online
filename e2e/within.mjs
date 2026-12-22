/**
 * What `promise` gives, or an error naming `what` once `seconds` go by without it. A browser that stops answering, or a
 * page that never loads, would otherwise leave the suite waiting for ever instead of failing. The error says where the
 * wait began: by the time it is thrown, the stack no longer does.
 */
export function within(promise, seconds, what) {
  const late = new Error();
  Error.captureStackTrace(late, within);
  late.message = `${what}: nothing in ${seconds} s\n${late.stack.split('\n').slice(1).join('\n')}`;
  let timer;
  const limit = new Promise((_, fail) => { timer = setTimeout(fail, seconds * 1000, late); });
  const limited = Promise.race([promise, limit]).finally(() => clearTimeout(timer));
  // A flow may stop waiting (it failed elsewhere, or raced this against a shorter wait): then nobody handles the error.
  limited.catch(() => {});
  return limited;
}
