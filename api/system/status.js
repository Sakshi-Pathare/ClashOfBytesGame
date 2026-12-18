import { getSupabaseConfig, handlePreflight } from '../_lib/data.js';

export default function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const cfg = getSupabaseConfig();
  return res.status(200).json({
    status: 'OK',
    runtime: 'vercel-serverless',
    activeDatabase: cfg.configured ? 'SUPABASE_REST' : 'CLIENT_FALLBACK',
    supabaseConfigured: cfg.configured,
    supabaseUrl: cfg.url
  });
}
