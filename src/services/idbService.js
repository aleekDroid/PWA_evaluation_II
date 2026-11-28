import { openDB } from 'idb';

const DB_NAME = 'tickets-pwa-db';
const DB_VERSION = 1;

export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('cached_tickets')) {
        db.createObjectStore('cached_tickets', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('sync_tickets')) {
        db.createObjectStore('sync_tickets', { keyPath: 'tempId' });
      }
      if (!db.objectStoreNames.contains('cached_profile')) {
        db.createObjectStore('cached_profile', { keyPath: 'id' });
      }
    },
  });
};

export const saveCachedTickets = async (tickets) => {
  try {
    const db = await initDB();
    const tx = db.transaction('cached_tickets', 'readwrite');
    await tx.store.clear();
    for (const ticket of tickets) {
      await tx.store.put(ticket);
    }
    await tx.done;
  } catch (err) {
    console.error('Error al guardar tickets en IndexedDB:', err);
  }
};

export const getCachedTickets = async () => {
  try {
    const db = await initDB();
    return await db.getAll('cached_tickets');
  } catch (err) {
    console.error('Error al leer tickets de IndexedDB:', err);
    return [];
  }
};

export const addOfflineTicket = async (ticket) => {
  try {
    const db = await initDB();
    const tempTicket = {
      ...ticket,
      tempId: 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      isOffline: true,
      created_at: new Date().toISOString(),
      status: 'Pendiente'
    };
    await db.put('sync_tickets', tempTicket);
    return tempTicket;
  } catch (err) {
    console.error('Error al agregar ticket offline:', err);
    throw err;
  }
};

export const getOfflineTickets = async () => {
  try {
    const db = await initDB();
    return await db.getAll('sync_tickets');
  } catch (err) {
    console.error('Error al leer tickets offline:', err);
    return [];
  }
};

export const removeOfflineTicket = async (tempId) => {
  try {
    const db = await initDB();
    await db.delete('sync_tickets', tempId);
  } catch (err) {
    console.error('Error al remover ticket offline:', err);
  }
};

export const clearOfflineTickets = async () => {
  try {
    const db = await initDB();
    await db.clear('sync_tickets');
  } catch (err) {
    console.error('Error al limpiar cola de tickets offline:', err);
  }
};

export const saveCachedProfile = async (profile) => {
  try {
    const db = await initDB();
    if (profile && profile.id) {
      await db.put('cached_profile', profile);
    }
  } catch (err) {
    console.error('Error al guardar perfil en IndexedDB:', err);
  }
};

export const getCachedProfile = async () => {
  try {
    const db = await initDB();
    const profiles = await db.getAll('cached_profile');
    return profiles.length > 0 ? profiles[0] : null;
  } catch (err) {
    console.error('Error al leer perfil de IndexedDB:', err);
    return null;
  }
};
