import { store } from '../services/store';
import { deleteStoredFile } from '../services/fileService';

export function startCleanupJob() {
  setInterval(async () => {
    const expired = store.getExpired();
    if (expired.length === 0) return;

    for (const record of expired) {
      store.delete(record.token);
      await deleteStoredFile(record.storedName);
    }

    console.log(`[cleanup] Удалено ${expired.length} файлов`);
  }, 60_000)

  console.log('[cleanup] Job запущен (интервал 60s)');
}