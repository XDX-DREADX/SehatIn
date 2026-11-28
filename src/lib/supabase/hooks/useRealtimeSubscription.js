import { useEffect, useRef } from 'react';
import { subscribeToTable, unsubscribeChannel } from '../realtime';

/**
 * Hook for subscribing to a Supabase Realtime channel.
 * Automatically cleans up on unmount or dependency change.
 *
 * @param {string} channelName
 * @param {string} table
 * @param {string} filterColumn
 * @param {string} filterValue
 * @param {string} event       'INSERT' | 'UPDATE' | '*'
 * @param {function} callback
 */
export function useRealtimeSubscription(
  channelName,
  table,
  filterColumn,
  filterValue,
  event,
  callback
) {
  const channelRef = useRef(null);

  useEffect(() => {
    if (!filterValue) return;

    channelRef.current = subscribeToTable(
      channelName,
      table,
      filterColumn,
      filterValue,
      event,
      callback
    );

    return () => {
      unsubscribeChannel(channelRef.current);
      channelRef.current = null;
    };
  }, [channelName, table, filterColumn, filterValue, event, callback]);
}
