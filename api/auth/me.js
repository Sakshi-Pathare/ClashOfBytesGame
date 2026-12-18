import { handlePreflight } from '../_lib/data.js';

export default function handler(req, res) {
  if (handlePreflight(req, res)) return;
  return res.status(200).json({
    success: true,
    mode: 'supabase-client-auth'
  });
}
