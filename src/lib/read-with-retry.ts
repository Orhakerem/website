/** Whole time allowed, second try included: the browser gives up after 20 s. */
const READ_BUDGET_MS = 15 * 1000;
/** No answer yet: a second request leaves while the first one goes on, the first answer wins. */
const SECOND_READ_AFTER_MS = 6 * 1000;
const RETRY_PAUSE_MS = 500;

/** Reads once more, at most, when the first try fails or is slow. Never longer than one slow try. */
export function readWithRetry<T>(
  read: (signal: AbortSignal) => Promise<T>,
  {
    budgetMs = READ_BUDGET_MS,
    secondReadAfterMs = SECOND_READ_AFTER_MS,
    pauseMs = RETRY_PAUSE_MS,
  } = {},
): Promise<T> {
  const outOfTime = AbortSignal.timeout(budgetMs);
  const answered = new AbortController();
  const signal = AbortSignal.any([outOfTime, answered.signal]);

  return new Promise<T>((resolve, reject) => {
    let started = 0;
    let failed = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const attempt = () => {
      started += 1;
      read(signal).then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
          answered.abort();
        },
        (error) => {
          failed += 1;
          if (failed === 2 || outOfTime.aborted) {
            clearTimeout(timer);
            reject(error);
          } else if (started === 1) {
            clearTimeout(timer);
            timer = setTimeout(attempt, pauseMs);
          }
        },
      );
    };

    timer = setTimeout(attempt, secondReadAfterMs);
    attempt();
  });
}
