import { withRetry } from '../retry';

const noWait = () => Promise.resolve();

test('returns the first successful read', async () => {
  const read = jest.fn().mockResolvedValue('ok');
  await expect(withRetry(read, [1, 2], noWait)).resolves.toBe('ok');
  expect(read).toHaveBeenCalledTimes(1);
});

test('retries after a failed read, waiting each delay in turn', async () => {
  const read = jest.fn().mockRejectedValueOnce(new Error('a')).mockRejectedValueOnce(new Error('b')).mockResolvedValue('ok');
  const waits: number[] = [];
  await expect(withRetry(read, [10, 20, 30], async (ms) => void waits.push(ms))).resolves.toBe('ok');
  expect(read).toHaveBeenCalledTimes(3);
  expect(waits).toEqual([10, 20]);
});

test('gives up with the last error once every try fails', async () => {
  const read = jest.fn().mockRejectedValue(new Error('disk'));
  await expect(withRetry(read, [1, 1], noWait)).rejects.toThrow('disk');
  expect(read).toHaveBeenCalledTimes(3);
});
