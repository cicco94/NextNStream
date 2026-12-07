import { Routes } from '@angular/router';
import { NativeFederationResult } from '@angular-architects/native-federation';
import { routes } from './app.routes';
import { RemoteUnavailableComponent } from './pages/remote-unavailable/remote-unavailable.component';

/** A fake Native Federation runtime: no remote needs to be running. */
function fakeFederation(loadRemoteModule: (...args: unknown[]) => Promise<unknown>) {
  return { loadRemoteModule } as unknown as NativeFederationResult;
}

async function loadScoreManager(nf: NativeFederationResult): Promise<Routes> {
  const route = routes(nf).find((r) => r.path === 'score-manager')!;
  return (await route.loadChildren!()) as Routes;
}

describe('shell routes', () => {
  it('loads the routes exposed by score-manager', async () => {
    const remoteRoutes: Routes = [{ path: '', children: [] }];
    const load = vi.fn().mockResolvedValue({ SCORE_MANAGER_ROUTES: remoteRoutes });

    const result = await loadScoreManager(fakeFederation(load));

    expect(load).toHaveBeenCalledWith('score-manager', './routes');
    expect(result).toBe(remoteRoutes);
  });

  it('loads the routes exposed by observability', async () => {
    const remoteRoutes: Routes = [{ path: '', children: [] }];
    const load = vi.fn().mockResolvedValue({ OBSERVABILITY_ROUTES: remoteRoutes });
    const route = routes(fakeFederation(load)).find((r) => r.path === 'observability')!;

    const result = await route.loadChildren!();

    expect(load).toHaveBeenCalledWith('observability', './routes');
    expect(result).toBe(remoteRoutes);
  });

  it('loads the routes exposed by contacts', async () => {
    const remoteRoutes: Routes = [{ path: '', children: [] }];
    const load = vi.fn().mockResolvedValue({ CONTACTS_ROUTES: remoteRoutes });
    const route = routes(fakeFederation(load)).find((r) => r.path === 'contacts')!;

    const result = await route.loadChildren!();

    expect(load).toHaveBeenCalledWith('contacts', './routes');
    expect(result).toBe(remoteRoutes);
  });

  it('shows the "not available" page when score-manager cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const load = vi.fn().mockRejectedValue(new Error('remote down'));

    const result = await loadScoreManager(fakeFederation(load));

    expect(result[0].component).toBe(RemoteUnavailableComponent);
    expect(result[0].data).toEqual({ remote: 'score-manager' });
  });
});
