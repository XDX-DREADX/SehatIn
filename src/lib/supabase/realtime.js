import { supabase } from './client';

/**
 * Subscribe to Postgres changes on a table, filtered by a column.
 *
 * @param {string} channelName  Unique channel name
 * @param {string} table        Table to watch
 * @param {string} filterColumn Column to filter on (e.g. 'consultation_id')
 * @param {string} filterValue  Value to match
 * @param {string} event        'INSERT' | 'UPDATE' | 'DELETE' | '*'
 * @param {function} callback   Called with the new payload
 * @returns {object}            The channel (call .unsubscribe() to stop)
 */
export function subscribeToTable(
  channelName,
  table,
  filterColumn,
  filterValue,
  event,
  callback
) {
  const channel = supabase
    .channel(channelName)
    .on(
      'postgres_changes',
      {
        event,
        schema: 'public',
        table,
        filter: `${filterColumn}=eq.${filterValue}`,
      },
      (payload) => callback(payload)
    )
    .subscribe();

  return channel;
}

/**
 * Unsubscribe from a Supabase Realtime channel.
 */
export function unsubscribeChannel(channel) {
  if (channel) {
    supabase.removeChannel(channel);
  }
}
