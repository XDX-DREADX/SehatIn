import { supabase } from './client';

const AVATAR_BUCKET = 'avatars';
const CHAT_BUCKET = 'chat-attachments';

function getSafeExtension(fileName, fallback = 'bin') {
  if (!fileName || !fileName.includes('.')) return fallback;
  return fileName.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || fallback;
}

/**
 * Upload a user avatar image.
 * @returns {string} Public URL of the uploaded avatar.
 */
export async function uploadAvatar(userId, file) {
  const ext = getSafeExtension(file.name, 'png');
  const filePath = `${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(filePath, file, {
      contentType: file.type || 'image/png',
      upsert: true,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Upload a chat image attachment.
 * @returns {string} Public URL of the uploaded image.
 */
export async function uploadChatImage(consultationId, file) {
  const timestamp = Date.now();
  const suffix = Math.random().toString(36).slice(2, 7);
  const ext = getSafeExtension(file.name, 'png');
  const filePath = `${consultationId}/${timestamp}-${suffix}.${ext}`;

  const { error } = await supabase.storage
    .from(CHAT_BUCKET)
    .upload(filePath, file, {
      contentType: file.type || 'image/png',
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(CHAT_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Upload a voice note recording.
 * @returns {string} Public URL of the uploaded voice note.
 */
export async function uploadVoiceNote(consultationId, blob) {
  const timestamp = Date.now();
  const suffix = Math.random().toString(36).slice(2, 7);
  const filePath = `${consultationId}/voice-${timestamp}-${suffix}.webm`;

  const { error } = await supabase.storage
    .from(CHAT_BUCKET)
    .upload(filePath, blob, {
      contentType: blob.type || 'audio/webm',
      upsert: false,
    });
  if (error) throw error;

  const { data } = supabase.storage.from(CHAT_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}
