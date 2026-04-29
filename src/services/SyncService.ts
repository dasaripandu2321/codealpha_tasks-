/**
 * Background sync: reads unsynced SQLite rows and pushes to Firestore.
 * Call SyncService.run() after network becomes available.
 */

import { LocalRepository } from '../data/local/LocalRepository';
import { FirebaseRepository } from '../data/remote/FirebaseRepository';

export class SyncService {
  static async run(): Promise<void> {
    await Promise.all([
      this.syncActivities(),
      this.syncMetrics(),
    ]);
  }

  private static async syncActivities() {
    const pending = await LocalRepository.getUnsyncedActivities();
    for (const activity of pending) {
      try {
        await FirebaseRepository.pushActivity(activity);
        await LocalRepository.markActivitySynced(activity.id);
      } catch (e) {
        console.warn('[SyncService] activity sync failed:', activity.id, e);
      }
    }
  }

  private static async syncMetrics() {
    const pending = await LocalRepository.getUnsyncedMetrics();
    for (const metric of pending) {
      try {
        await FirebaseRepository.pushMetrics(metric);
        await LocalRepository.markMetricsSynced(metric.id);
      } catch (e) {
        console.warn('[SyncService] metrics sync failed:', metric.id, e);
      }
    }
  }
}
