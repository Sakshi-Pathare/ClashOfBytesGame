import { handlePreflight, supabaseRest } from './_lib/data.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  // Try profiles table first (Supabase schema)
  const sbProfiles = await supabaseRest(
    'profiles?select=id,username,matches,wins,losses,highest_damage,favorite_fighter&order=wins.desc,matches.desc&limit=25'
  );

  if (sbProfiles.ok && Array.isArray(sbProfiles.data) && sbProfiles.data.length > 0) {
    const list = sbProfiles.data.map((p, idx) => {
      const matches = Number(p.matches || 0);
      const wins = Number(p.wins || 0);
      const losses = Number(p.losses || 0);
      const winRate = matches > 0 ? Math.round((wins / matches) * 10000) / 100 : 0;
      return {
        rank: idx + 1,
        userId: p.id,
        username: p.username,
        matches,
        wins,
        losses,
        draws: Math.max(0, matches - wins - losses),
        winRate,
        totalScore: Math.round(Number(p.highest_damage || wins * 200)),
        favoriteCharacter: p.favorite_fighter || 'Cyber Brawler'
      };
    });
    return res.status(200).json(list);
  }

  return res.status(200).json([]);
}
