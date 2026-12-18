import { handlePreflight, supabaseRest } from '../../_lib/data.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const { id = '1' } = req.query || {};
  const userIdStr = Array.isArray(id) ? id[0] : String(id);

  // Try profiles table if UUID matches
  const sbProfile = await supabaseRest(
    `profiles?id=eq.${encodeURIComponent(userIdStr)}&select=id,username,matches,wins,losses,highest_damage,favorite_fighter&limit=1`
  );

  if (sbProfile.ok && Array.isArray(sbProfile.data) && sbProfile.data.length > 0) {
    const p = sbProfile.data[0];
    const totalMatches = Number(p.matches || 0);
    const wins = Number(p.wins || 0);
    const losses = Number(p.losses || 0);
    const draws = Math.max(0, totalMatches - wins - losses);
    const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 10000) / 100 : 0;

    return res.status(200).json({
      userId: p.id,
      username: p.username,
      totalMatches,
      wins,
      losses,
      draws,
      winRate,
      totalScore: Math.round(Number(p.highest_damage || wins * 200)),
      totalRoundsPlayed: totalMatches * 3,
      totalRoundsWon: wins * 2 + losses,
      roundWinRate: winRate,
      favoriteCharacter: p.favorite_fighter || 'Cyber Brawler',
      characterUsage: []
    });
  }

  return res.status(200).json({
    userId: userIdStr,
    username: `Player ${userIdStr}`,
    totalMatches: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    winRate: 0,
    totalScore: 0,
    totalRoundsPlayed: 0,
    totalRoundsWon: 0,
    roundWinRate: 0,
    favoriteCharacter: 'Cyber Brawler',
    characterUsage: []
  });
}
