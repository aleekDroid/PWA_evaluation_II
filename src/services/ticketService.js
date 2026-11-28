import { supabase } from './supabase';
import {
  saveCachedTickets,
  getCachedTickets,
  addOfflineTicket,
  getOfflineTickets,
  removeOfflineTicket
} from './idbService';

export const fetchTickets = async (userId, isAdmin = false) => {
  if (navigator.onLine) {
    try {
      let query = supabase.from('tickets').select('*').order('created_at', { ascending: false });

      if (!isAdmin && userId) {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query;
      if (error) throw error;

      if (data) {
        await saveCachedTickets(data);
        return data;
      }
    } catch (err) {
      console.warn('Fallo al obtener tickets de Supabase, recurriendo a IndexedDB:', err);
    }
  }

  // Fallback Offline
  const cached = await getCachedTickets();
  const offlineQueue = await getOfflineTickets();

  let filtered = cached;
  if (!isAdmin && userId) {
    filtered = cached.filter((t) => t.user_id === userId);
  }

  // Combinar tickets en caché con la cola offline
  const offlineForUser = isAdmin
    ? offlineQueue
    : offlineQueue.filter((t) => t.user_id === userId);

  return [...offlineForUser, ...filtered];
};

export const createTicket = async ({ userId, userName, subject, description }) => {
  const newTicket = {
    user_id: userId,
    user_name: userName,
    subject,
    description,
    status: 'Pendiente'
  };

  if (!navigator.onLine) {
    const offlineItem = await addOfflineTicket(newTicket);
    return { data: offlineItem, isOffline: true };
  }

  try {
    const { data, error } = await supabase
      .from('tickets')
      .insert([newTicket])
      .select()
      .single();

    if (error) throw error;
    return { data, isOffline: false };
  } catch (err) {
    console.warn('Error en la red al crear ticket en Supabase, guardando offline:', err);
    const offlineItem = await addOfflineTicket(newTicket);
    return { data: offlineItem, isOffline: true };
  }
};

export const updateTicketStatus = async (ticketId, status) => {
  const updates = { status };
  if (status === 'Completado') {
    updates.resolved_at = new Date().toISOString();
  } else {
    updates.resolved_at = null;
  }

  const { data, error } = await supabase
    .from('tickets')
    .update(updates)
    .eq('id', ticketId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const updateTicket = async (ticketId, updates) => {
  const { data, error } = await supabase
    .from('tickets')
    .update(updates)
    .eq('id', ticketId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const deleteTicket = async (ticketId) => {
  const { error } = await supabase
    .from('tickets')
    .delete()
    .eq('id', ticketId);

  if (error) throw new Error(error.message);
};

export const syncOfflineTickets = async () => {
  if (!navigator.onLine) return 0;

  const offlineItems = await getOfflineTickets();
  if (offlineItems.length === 0) return 0;

  let syncedCount = 0;

  for (const item of offlineItems) {
    try {
      const ticketToInsert = {
        user_id: item.user_id,
        user_name: item.user_name,
        subject: item.subject,
        description: item.description,
        status: item.status || 'Pendiente'
      };

      const { error } = await supabase
        .from('tickets')
        .insert([ticketToInsert]);

      if (!error) {
        await removeOfflineTicket(item.tempId);
        syncedCount++;
      }
    } catch (err) {
      console.error('Error al sincronizar ticket individual:', err);
    }
  }

  return syncedCount;
};
