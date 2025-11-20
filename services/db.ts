
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, onValue, off } from 'firebase/database';

let app: any = null;
let db: any = null;
let isConnected = false;

export const dbService = {
  /**
   * Initialize Firebase with provided config
   */
  init: (config: any) => {
    try {
      if (!config || !config.apiKey) return false;
      app = initializeApp(config);
      db = getDatabase(app);
      isConnected = true;
      console.log("Firebase Initialized Successfully");
      return true;
    } catch (error) {
      console.error("Firebase Init Error:", error);
      isConnected = false;
      return false;
    }
  },

  isCloudActive: () => isConnected,

  /**
   * Write data to a specific path in the DB
   */
  write: (path: string, data: any) => {
    if (!isConnected || !db) return;
    // We use set to overwrite the node
    set(ref(db, path), data).catch(err => console.error("Write Error", err));
  },

  /**
   * Subscribe to real-time changes on a path
   */
  subscribe: (path: string, callback: (data: any) => void) => {
    if (!isConnected || !db) return () => {};
    
    const reference = ref(db, path);
    const listener = onValue(reference, (snapshot) => {
      const val = snapshot.val();
      // Only trigger if data exists
      if (val !== null) {
        callback(val);
      }
    });

    // Return unsubscribe function
    return () => off(reference, 'value', listener);
  }
};
