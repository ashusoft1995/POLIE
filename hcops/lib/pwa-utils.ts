/**
 * PWA Utilities - Service Worker Registration and Offline Support
 * Handles:
 * - Service worker registration
 * - Offline data caching
 * - Background sync
 * - Push notifications
 */

// ============================================================================
// SERVICE WORKER REGISTRATION
// ============================================================================

export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) {
    console.log('Service Workers not supported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
    });

    console.log('Service Worker registered:', registration);

    // Check for updates periodically
    setInterval(() => {
      registration.update();
    }, 60000); // Check every minute

    // Listen for new service worker
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      newWorker?.addEventListener('statechange', () => {
        if (newWorker.state === 'activated') {
          console.log('New Service Worker activated');
          // Notify user about update
          notifyUserAboutUpdate();
        }
      });
    });

    return registration;
  } catch (error) {
    console.error('Service Worker registration failed:', error);
  }
};

// ============================================================================
// OFFLINE DATA MANAGEMENT (IndexedDB)
// ============================================================================

const DB_NAME = 'HCOPS_DB';
const DB_VERSION = 1;

interface StoredData {
  id?: number;
  type: string;
  data: any;
  timestamp: number;
  synced: boolean;
}

class OfflineDataManager {
  private db: IDBDatabase | null = null;

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object stores
        if (!db.objectStoreNames.contains('submissions')) {
          const store = db.createObjectStore('submissions', { keyPath: 'id', autoIncrement: true });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('synced', 'synced', { unique: false });
        }

        if (!db.objectStoreNames.contains('cache')) {
          const store = db.createObjectStore('cache', { keyPath: 'id', autoIncrement: true });
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('forms')) {
          const store = db.createObjectStore('forms', { keyPath: 'id', autoIncrement: true });
          store.createIndex('formId', 'formId', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  async saveSubmission(type: string, data: any): Promise<number> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['submissions'], 'readwrite');
      const store = transaction.objectStore('submissions');

      const submission: StoredData = {
        type,
        data,
        timestamp: Date.now(),
        synced: false,
      };

      const request = store.add(submission);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async saveDraft(formId: string, formData: any): Promise<number> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['forms'], 'readwrite');
      const store = transaction.objectStore('forms');

      const draft: StoredData = {
        type: 'DRAFT',
        data: { formId, formData },
        timestamp: Date.now(),
        synced: false,
      };

      const request = store.add(draft);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getUnsentSubmissions(): Promise<StoredData[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['submissions'], 'readonly');
      const store = transaction.objectStore('submissions');
      const index = store.index('synced');

      const request = index.getAll(IDBKeyRange.only(false));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getDrafts(): Promise<StoredData[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['forms'], 'readonly');
      const store = transaction.objectStore('forms');

      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async markAsSynced(id: number, type: 'submissions' | 'forms' = 'submissions'): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([type], 'readwrite');
      const store = transaction.objectStore(type);

      const getRequest = store.get(id);
      getRequest.onsuccess = () => {
        const data = getRequest.result;
        data.synced = true;

        const updateRequest = store.put(data);
        updateRequest.onsuccess = () => resolve();
        updateRequest.onerror = () => reject(updateRequest.error);
      };
    });
  }

  async deleteSubmission(id: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['submissions'], 'readwrite');
      const store = transaction.objectStore('submissions');

      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteDraft(id: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['forms'], 'readwrite');
      const store = transaction.objectStore('forms');

      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async saveToCache(type: string, data: any): Promise<number> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['cache'], 'readwrite');
      const store = transaction.objectStore('cache');

      const cacheItem: StoredData = {
        type,
        data,
        timestamp: Date.now(),
        synced: true,
      };

      const request = store.add(cacheItem);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getFromCache(type: string): Promise<StoredData[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['cache'], 'readonly');
      const store = transaction.objectStore('cache');
      const index = store.index('type');

      const request = index.getAll(type);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async clearOldCache(daysToKeep: number = 7): Promise<void> {
    const cutoffTime = Date.now() - daysToKeep * 24 * 60 * 60 * 1000;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['cache'], 'readwrite');
      const store = transaction.objectStore('cache');
      const index = store.index('timestamp');

      const range = IDBKeyRange.upperBound(cutoffTime);
      const request = index.openCursor(range);

      request.onsuccess = () => {
        const cursor = request.result;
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
}

export const offlineDataManager = new OfflineDataManager();

// Initialize on app load
export const initializeOfflineSupport = async () => {
  try {
    await offlineDataManager.init();
    console.log('Offline support initialized');

    // Setup periodic sync for unsynced submissions
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      const registration = await navigator.serviceWorker.ready;
      await (registration as any).sync.register('sync-submissions');
    }
  } catch (error) {
    console.error('Failed to initialize offline support:', error);
  }
};

// ============================================================================
// BACKGROUND SYNC
// ============================================================================

export const syncPendingSubmissions = async (apiBaseUrl: string) => {
  try {
    const submissions = await offlineDataManager.getUnsentSubmissions();

    for (const submission of submissions) {
      try {
        const response = await fetch(`${apiBaseUrl}/api/${submission.type.toLowerCase()}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify(submission.data),
        });

        if (response.ok && submission.id) {
          await offlineDataManager.markAsSynced(submission.id);
          console.log(`Synced ${submission.type} submission`);
        }
      } catch (error) {
        console.error(`Failed to sync ${submission.type}:`, error);
      }
    }

    console.log('Background sync completed');
  } catch (error) {
    console.error('Error during background sync:', error);
  }
};

// ============================================================================
// PUSH NOTIFICATIONS (Optional)
// ============================================================================

export const subscribeToPushNotifications = async () => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    console.log('Push notifications not supported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const permission = await Notification.requestPermission();

    if (permission === 'granted') {
      const subscription = await (registration as any).pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      });

      console.log('Push subscription:', subscription);
      return subscription;
    }
  } catch (error) {
    console.error('Failed to subscribe to push notifications:', error);
  }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export const isOnline = (): boolean => navigator.onLine;

export const isOffline = (): boolean => !navigator.onLine;

export const onlineStatusListener = (callback: (online: boolean) => void) => {
  window.addEventListener('online', () => callback(true));
  window.addEventListener('offline', () => callback(false));

  return () => {
    window.removeEventListener('online', () => callback(true));
    window.removeEventListener('offline', () => callback(false));
  };
};

export const notifyUserAboutUpdate = () => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Police Hub Updated', {
      body: 'A new version of Police Hub is available. Please refresh.',
      icon: '/icons/icon-192x192.png',
    });
  }
};

export const getInstallPrompt = async () => {
  return new Promise((resolve) => {
    window.addEventListener('beforeinstallprompt', (e: any) => {
      e.preventDefault();
      resolve(e);
    });
  });
};
