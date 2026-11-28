import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRealtimeSubscription } from '@/lib/supabase/hooks/useRealtimeSubscription';

/**
 * Hook for real-time chat messages within a consultation.
 *
 * Actual schema — chat_messages:
 *   id, consultation_id (FK→consultations),
 *   sender_id (FK→profiles), message (text), media_url (text), created_at
 */
export function useRealtimeChat(consultationId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMessages = useCallback(async () => {
    if (!consultationId) {
      setMessages([]);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*, sender:sender_id(full_name, role, avatar_url)')
        .eq('consultation_id', consultationId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      console.error('[useRealtimeChat] fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [consultationId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Subscribe to new messages in real-time and hydrate sender info
  const handleNewMessage = useCallback(async (payload) => {
    const newMsg = payload.new;
    if (!newMsg?.id) return;

    let senderData = null;
    if (newMsg.sender_id) {
      const { data } = await supabase
        .from('profiles')
        .select('full_name, role, avatar_url')
        .eq('id', newMsg.sender_id)
        .single();
      senderData = data || null;
    }

    setMessages((prev) => {
      if (prev.some((m) => m.id === newMsg.id)) return prev;
      return [...prev, { ...newMsg, sender: senderData }];
    });
  }, []);

  useRealtimeSubscription(
    `chat-${consultationId}`,
    'chat_messages',
    'consultation_id',
    consultationId,
    'INSERT',
    handleNewMessage
  );

  const sendMessage = async ({ message, mediaUrl = null, senderId }) => {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        consultation_id: consultationId,
        sender_id: senderId,
        message: message || null,
        media_url: mediaUrl,
      })
      .select('*, sender:sender_id(full_name, role, avatar_url)')
      .single();

    if (error) throw error;

    // Optimistic local append (deduplicated if realtime arrives too)
    if (data) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) return prev;
        return [...prev, data];
      });
    }
  };

  return { messages, loading, sendMessage, refetch: fetchMessages };
}
