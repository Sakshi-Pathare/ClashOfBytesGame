import { handlePreflight, supabaseRest } from './_lib/data.js';

function aggregateStandingsFromMatches(rows) {
  const map = new Map();
  rows.forEach((m) => {
    const scores = String(m.score || '0 - 0').split('-').map((s) => Number(s.trim()) || 0);
    const p1Name = m.player_1 || m.player1Username || m.player_name;
    const p2Name = m.player_2 || m.player2Username;
    const p1Score = m.p1_score ?? m.player1Score ?? scores[0] ?? 0;
    const p2Score = m.p2_score ?? m.player2Score ?? scores[1] ?? 0;
    const winner = m.winner || m.winnerUsername;

    [
      { name: p1Name, score: p1Score },
      { name: p2Name, score: p2Score }
    ].forEach((p) => {
      if (!p.name) return;
      const entry = map.get(p.name) || { username: p.name, matches: 0, wins: 0, losses: 0, draws: 0, totalScore: 0 };
      entry.matches += 1;
      if (winner === p.name) entry.wins += 1;
      else if (winner === 'DRAW') entry.draws += 1;
      else entry.losses += 1;
      entry.totalScore += Number(p.score) || 0;
      map.set(p.name, entry);
    });
  });

  return Array.from(map.values())
    .sort((a, b) => b.wins - a.wins || b.totalScore - a.totalScore || b.matches - a.matches)
    .map((e, idx) => ({
      rank: idx + 1,
      ...e,
      winRate: e.matches > 0 ? Math.round((e.wins / e.matches) * 10000) / 100 : 0
    }));
}

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const { from, to } = req.query || {};
  const fromStr = Array.isArray(from) ? from[0] : from;
  const toStr = Array.isArray(to) ? to[0] : to;

  // 1. Try Supabase RPC `get_standings_by_date_range`
  const rpcBody = {
    from_ts: fromStr && /^\d{4}-\d{2}-\d{2}$/.test(fromStr) ? `${fromStr}T00:00:00.000Z` : null,
    to_ts: toStr && /^\d{4}-\d{2}-\d{2}$/.test(toStr) ? `${toStr}T23:59:59.999Z` : null
  };
  const sbRpc = await supabaseRest('rpc/get_standings_by_date_range', {
    method: 'POST',
    body: rpcBody
  });
  if (sbRpc.ok && Array.isArray(sbRpc.data) && sbRpc.data.length > 0) {
    const ranked = sbRpc.data.map((r, idx) => ({
      rank: idx + 1,
      username: r.username,
      matches: Number(r.matches || 0),
      wins: Number(r.wins || 0),
      losses: Number(r.losses || 0),
      draws: Math.max(0, Number(r.matches || 0) - Number(r.wins || 0) - Number(r.losses || 0)),
      winRate: Number(r.win_rate || 0),
      totalScore: Number(r.total_score || 0)
    }));
    return res.status(200).json(ranked);
  }

  // 2. Fallback: aggregate directly from `match_history` for the exact date range
  const filters = [];
  if (rpcBody.from_ts) filters.push(`played_at=gte.${encodeURIComponent(rpcBody.from_ts)}`);
  if (rpcBody.to_ts) filters.push(`played_at=lte.${encodeURIComponent(rpcBody.to_ts)}`);
  const mhQuery = ['match_history?select=*', ...filters, 'order=played_at.desc', 'limit=5000'].join('&');
  const sbHist = await supabaseRest(mhQuery);
  if (sbHist.ok && Array.isArray(sbHist.data) && sbHist.data.length > 0) {
    return res.status(200).json(aggregateStandingsFromMatches(sbHist.data));
  }

  // 3. All-time fallback to `profiles` table when no date filter is set
  if (!rpcBody.from_ts && !rpcBody.to_ts) {
    const sbProfiles = await supabaseRest(
      'profiles?select=id,username,matches,wins,losses,highest_damage,favorite_fighter&order=wins.desc,matches.desc'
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
  }

  return res.status(200).json([]);
}
