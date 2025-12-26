
interface OfflineScan {
  id: string;
  timestamp: number;
  machineName: string;
  spectrogramData: any;
  audioBlob?: Blob;
  synced: boolean;
  retryCount: number;
}

export class OfflineManager {
  private dbName = 'acoustic_doctor_offline';
  private storeName = 'pending_scans';
  private db: IDBDatabase | null = null;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
          store.createIndex('synced', 'synced', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  async saveScanOffline(scanData: Omit<OfflineScan, 'id' | 'synced' | 'retryCount'>): Promise<string> {
    if (!this.db) await this.initialize();

    const scan: OfflineScan = {
      ...scanData,
      id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      synced: false,
      retryCount: 0,
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.add(scan);

      request.onsuccess = () => resolve(scan.id);
      request.onerror = () => reject(request.error);
    });
  }

  async getPendingScans(): Promise<OfflineScan[]> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const index = store.index('synced');
      const request = index.getAll(false);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async markAsSynced(id: string): Promise<void> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const scan = getRequest.result;
        if (scan) {
          scan.synced = true;
          const updateRequest = store.put(scan);
          updateRequest.onsuccess = () => resolve();
          updateRequest.onerror = () => reject(updateRequest.error);
        } else {
          resolve();
        }
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async syncPendingScans(): Promise<{ success: number; failed: number }> {
    const pending = await this.getPendingScans();
    let success = 0;
    let failed = 0;

    for (const scan of pending) {
      try {
        // Attempt to upload
        const response = await fetch('/api/sync-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scanId: scan.id,
            timestamp: scan.timestamp,
            machineName: scan.machineName,
            spectrogramData: scan.spectrogramData,
          }),
        });

        if (response.ok) {
          await this.markAsSynced(scan.id);
          success++;
        } else {
          throw new Error('Upload failed');
        }
      } catch (error) {
        console.error(`Failed to sync scan ${scan.id}:`, error);
        failed++;
        
        // Increment retry count
        await this.incrementRetryCount(scan.id);
      }
    }

    return { success, failed };
  }

  private async incrementRetryCount(id: string): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const scan = getRequest.result;
        if (scan) {
          scan.retryCount = (scan.retryCount || 0) + 1;
          store.put(scan);
        }
        resolve();
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async clearSyncedScans(): Promise<void> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const index = store.index('synced');
      const request = index.openCursor(IDBKeyRange.only(true));

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };

      request.onerror = () => reject(request.error);
    });
  }

  isOnline(): boolean {
    return navigator.onLine;
  }
}

export const offlineManager = new OfflineManager();
