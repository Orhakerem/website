import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { readWithRetry } from './read-with-retry';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('readWithRetry', () => {
  it('reads once when all is well', async () => {
    let reads = 0;
    assert.equal(await readWithRetry(async () => (reads += 1), { secondReadAfterMs: 20 }), 1);
    await wait(40);
    assert.equal(reads, 1);
  });

  it('reads again after a failure, never a third time', async () => {
    let reads = 0;
    const failing = async () => {
      reads += 1;
      if (reads !== 2) throw new Error(`read ${reads}`);
      return 'ok';
    };
    assert.equal(await readWithRetry(failing, { pauseMs: 1 }), 'ok');

    reads = 2;
    await assert.rejects(readWithRetry(failing, { pauseMs: 1, secondReadAfterMs: 5 }), /read 4/);
    await wait(20);
    assert.equal(reads, 4);
  });

  it('a slow first read may still win, and the other one is dropped', async () => {
    const signals: AbortSignal[] = [];
    const result = await readWithRetry(
      async (signal) => {
        signals.push(signal);
        const isFirst = signals.length === 1;
        await wait(isFirst ? 40 : 200);
        return isFirst ? 'first' : 'second';
      },
      { secondReadAfterMs: 10 },
    );
    assert.equal(result, 'first');
    assert.equal(signals.length, 2);
    assert.ok(signals[1].aborted);
  });

  it('a hanging read is replaced by the second one', async () => {
    let reads = 0;
    const result = await readWithRetry(
      () => ((reads += 1) === 1 ? new Promise<string>(() => {}) : Promise.resolve('second')),
      { secondReadAfterMs: 5 },
    );
    assert.equal(result, 'second');
  });

  it('gives up at the end of the time allowed', async () => {
    const startedAt = Date.now();
    await assert.rejects(
      readWithRetry(
        (signal) =>
          new Promise((_, reject) => {
            signal.addEventListener('abort', () => reject(signal.reason));
          }),
        { budgetMs: 60, secondReadAfterMs: 20 },
      ),
    );
    assert.ok(Date.now() - startedAt < 500);
  });
});
