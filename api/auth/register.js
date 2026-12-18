import { handlePreflight } from '../_lib/data.js';

export default function handler(req, res) {
  if (handlePreflight(req, res)) return;
  return res.status(400).json({
    success: false,
    message: 'Use Supabase Auth registration in the web client.'
  });
}
