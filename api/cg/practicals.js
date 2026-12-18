import { CG_PRACTICALS, handlePreflight } from '../_lib/data.js';

export default function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  return res.status(200).json(CG_PRACTICALS);
}
