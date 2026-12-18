import { handlePreflight } from '../_lib/data.js';

export default function handler(req, res) {
  if (handlePreflight(req, res)) return;
  return res.status(400).json({
    success: false,
    message: 'Use Supabase Auth in the web client or Guest Mode for offline play.'
  });
}
