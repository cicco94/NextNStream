import { BACKEND_URL, warmUpBackend } from './warm-up';

describe('warmUpBackend (hack)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ status: 200 });
    vi.stubGlobal('fetch', fetchMock);
    delete (globalThis as Record<string, unknown>)['__nnsLastWarmUp'];
  });

  afterEach(() => vi.unstubAllGlobals());

  it('calls GET /status on the backend', async () => {
    await warmUpBackend(BACKEND_URL, 1_000);

    expect(fetchMock).toHaveBeenCalledWith(`${BACKEND_URL}/status`);
  });

  it('calls only once within 5 seconds, even from different apps', async () => {
    await warmUpBackend(BACKEND_URL, 1_000);
    await warmUpBackend(BACKEND_URL, 4_000);
    await warmUpBackend(BACKEND_URL, 7_000);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('ignores errors: the backend being down must not break the app', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));

    await expect(warmUpBackend(BACKEND_URL, 1_000)).resolves.toBeUndefined();
  });
});
