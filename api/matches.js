import {
  getCharacterName,
  getSupabaseConfig,
  handlePreflight,
  readJsonBody,
  supabaseRest
} from './_lib/data.js';

function isJwtToken(token) {
  return typeof token === 'string' && token.split('.').length === 3;
}

function stripBearer(headerValue) {
  if (!headerValue) return '';
  return headerValue.replace(/^Bearer\s+/i, '').trim();
}

function buildDateFilterParams(colName, from, to) {
  const parts = [];
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    parts.push(`${colName}=gte.${encodeURIComponent(`${from}T00:00:00.000Z`)}`);
  }
  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    parts.push(`${colName}=lte.${encodeURIComponent(`${to}T23:59:59.999Z`)}`);
  }
  return parts;
}

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;

  if (req.method === 'POST') {
    let data;
    try {
      data = await readJsonBody(req);
    } catch {
      return res.status(400).json({ success: false, message: 'Invalid JSON request body.' });
    }

    const p1Id = data.player1UserId ?? 1;
    const p2Id = data.player2UserId ?? 2;

    if (String(p1Id) === String(p2Id)) {
      return res.status(400).json({
        success: false,
        message: 'Player 1 and Player 2 cannot select the same user account!'
      });
    }

    const p1Score = Number(data.player1FinalScore ?? 200);
    const p2Score = Number(data.player2FinalScore ?? 180);
    const p1RoundsWon = Number(data.player1RoundsWon ?? 2);
    const p2RoundsWon = Number(data.player2RoundsWon ?? 1);
    const p1CharId = Number(data.player1CharacterId ?? 4);
    const p2CharId = Number(data.player2CharacterId ?? 3);
    const duration = Number(data.matchDurationSeconds ?? 75);
    const totalRounds = Number(data.totalRounds ?? 3);
    const arenaTheme = data.arenaTheme || 'MANSION';

    let winIdx = 0;
    if (p1RoundsWon > p2RoundsWon) winIdx = 1;
    else if (p2RoundsWon > p1RoundsWon) winIdx = 2;
    else if (p1Score > p2Score) winIdx = 1;
    else if (p2Score > p1Score) winIdx = 2;

    const p1Token = stripBearer(req.headers.authorization) || data.player1Token || '';
    const p2Token = stripBearer(req.headers['x-player2-authorization']) || data.player2Token || '';

    const p1Name = data.player1Username || 'Player 1';
    const p2Name = data.player2Username || 'Player 2';
    const winnerName = winIdx === 1 ? p1Name : winIdx === 2 ? p2Name : 'DRAW';
    const c1Name = getCharacterName(data.player1Character || p1CharId);
    const c2Name = getCharacterName(data.player2Character || p2CharId);
    const playedAt = data.matchDate || new Date().toISOString();

    let persisted = false;
    let matchId = Date.now();
    const cfg = getSupabaseConfig();

    if (cfg.configured) {
      // 1. Try normalized relational `matches` table when both players have JWTs (or service role)
      if ((isJwtToken(p1Token) && isJwtToken(p2Token)) || cfg.serviceRoleKey) {
        const winnerId = winIdx === 1 ? p1Id : winIdx === 2 ? p2Id : null;
        const loserId = winIdx === 1 ? p2Id : winIdx === 2 ? p1Id : null;
        const authTok = isJwtToken(p1Token) ? p1Token : cfg.serviceRoleKey;

        const sbMatch = await supabaseRest('matches', {
          method: 'POST',
          token: authTok,
          prefer: 'return=representation',
          body: {
            player1_user_id: p1Id,
            player2_user_id: p2Id,
            winner_user_id: winnerId,
            loser_user_id: loserId,
            total_rounds: totalRounds,
            player1_rounds_won: p1RoundsWon,
            player2_rounds_won: p2RoundsWon,
            match_status: 'COMPLETED',
            player1_final_score: p1Score,
            player2_final_score: p2Score,
            match_duration_seconds: duration
          }
        });

        if (sbMatch.ok && Array.isArray(sbMatch.data) && sbMatch.data[0]?.match_id) {
          matchId = sbMatch.data[0].match_id;
          persisted = true;

          await supabaseRest('match_players', {
            method: 'POST',
            token: authTok,
            body: [
              {
                match_id: matchId,
                user_id: p1Id,
                character_id: p1CharId,
                final_score: p1Score,
                rounds_won: p1RoundsWon,
                result: winIdx === 1 ? 'WIN' : winIdx === 2 ? 'LOSS' : 'DRAW'
              },
              {
                match_id: matchId,
                user_id: p2Id,
                character_id: p2CharId,
                final_score: p2Score,
                rounds_won: p2RoundsWon,
                result: winIdx === 2 ? 'WIN' : winIdx === 1 ? 'LOSS' : 'DRAW'
              }
            ]
          });
        }
      }

      // 2. Persist into `public.match_history` (preserving all dates, scores, & arena info)
      if (!persisted) {
        const authTok = isJwtToken(p1Token) ? p1Token : (cfg.serviceRoleKey || cfg.publishableKey);
        const sbHistory = await supabaseRest('match_history', {
          method: 'POST',
          token: authTok,
          prefer: 'return=representation',
          body: {
            played_at: playedAt,
            player_1: p1Name,
            p1_fighter: c1Name,
            player_2: p2Name,
            p2_fighter: c2Name,
            score: `${p1Score} - ${p2Score}`,
            winner: winnerName,
            outcome: `${winnerName} WON`,
            player_id: typeof p1Id === 'string' && p1Id.includes('-') ? p1Id : null,
            player_name: p1Name,
            result: winIdx === 1 ? 'WIN' : 'LOSS',
            rounds_p1: p1RoundsWon,
            rounds_p2: p2RoundsWon,
            p1_score: p1Score,
            p2_score: p2Score,
            duration_seconds: duration,
            arena_theme: arenaTheme,
            total_rounds: totalRounds
          }
        });
        if (sbHistory.ok) {
          persisted = true;
          if (Array.isArray(sbHistory.data) && sbHistory.data[0]?.match_id) {
            matchId = sbHistory.data[0].match_id;
          }
        }
      }
    }

    return res.status(200).json({
      success: true,
      matchId,
      playedAt,
      winnerPlayerIndex: winIdx,
      persisted: persisted ? 'supabase' : 'client-local'
    });
  }

  if (req.method === 'GET') {
    const { from, to } = req.query || {};
    const fromStr = Array.isArray(from) ? from[0] : from;
    const toStr = Array.isArray(to) ? to[0] : to;

    // 1. Try `match_history` first (matches supabase_schema.sql; preserves all dates, newest first)
    const mhFilters = buildDateFilterParams('played_at', fromStr, toStr);
    const mhQuery = ['match_history?select=*', ...mhFilters, 'order=played_at.desc', 'limit=5000'].join('&');
    const sbHist = await supabaseRest(mhQuery);
    if (sbHist.ok && Array.isArray(sbHist.data)) {
      const mapped = sbHist.data.map((row, idx) => {
        const scores = String(row.score || '0 - 0').split('-').map((s) => Number(s.trim()) || 0);
        const p1S = row.p1_score ?? scores[0] ?? 0;
        const p2S = row.p2_score ?? scores[1] ?? 0;
        return {
          matchId: row.match_id || idx + 1,
          matchDate: row.played_at,
          player1Username: row.player_1 || row.player_name || 'Player 1',
          player2Username: row.player_2 || 'Player 2',
          player1Character: row.p1_fighter || 'Cyber Brawler',
          player2Character: row.p2_fighter || 'Shadow Ninja',
          player1Score: p1S,
          player2Score: p2S,
          winnerUsername: row.winner || 'Player 1',
          loserUsername: row.winner === row.player_1 ? row.player_2 : row.player_1,
          totalRounds: row.total_rounds || (row.rounds_p1 || 0) + (row.rounds_p2 || 0) || 3,
          player1RoundsWon: row.rounds_p1 ?? 2,
          player2RoundsWon: row.rounds_p2 ?? 1,
          matchDurationSeconds: row.duration_seconds ?? 75,
          arenaTheme: row.arena_theme || 'MANSION',
          result: row.result || 'WIN'
        };
      });
      return res.status(200).json(mapped);
    }

    // 2. Fallback to relational `matches` table
    const mFilters = buildDateFilterParams('match_date', fromStr, toStr);
    const mQuery = ['matches?select=*', ...mFilters, 'order=match_date.desc', 'limit=5000'].join('&');
    const sb = await supabaseRest(mQuery);
    if (sb.ok && Array.isArray(sb.data)) {
      const normalized = sb.data.map((m) => ({
        matchId: m.match_id,
        matchDate: m.match_date,
        player1UserId: m.player1_user_id,
        player2UserId: m.player2_user_id,
        player1Username: m.player1_username || `Player ${String(m.player1_user_id).slice(0, 6)}`,
        player2Username: m.player2_username || `Player ${String(m.player2_user_id).slice(0, 6)}`,
        player1Character: m.player1_character || 'Cyber Brawler',
        player2Character: m.player2_character || 'Shadow Ninja',
        player1Score: m.player1_final_score ?? 0,
        player2Score: m.player2_final_score ?? 0,
        winnerUsername:
          m.winner_user_id === m.player1_user_id
            ? m.player1_username || `Player ${String(m.player1_user_id).slice(0, 6)}`
            : m.player2_username || `Player ${String(m.player2_user_id).slice(0, 6)}`,
        loserUsername:
          m.loser_user_id === m.player1_user_id
            ? m.player1_username || `Player ${String(m.player1_user_id).slice(0, 6)}`
            : m.player2_username || `Player ${String(m.player2_user_id).slice(0, 6)}`,
        totalRounds: m.total_rounds ?? 3,
        player1RoundsWon: m.player1_rounds_won ?? 2,
        player2RoundsWon: m.player2_rounds_won ?? 1,
        matchDurationSeconds: m.match_duration_seconds ?? 75,
        result: 'WIN'
      }));
      return res.status(200).json(normalized);
    }

    return res.status(200).json([]);
  }

  return res.status(405).json({ success: false, message: 'Method Not Allowed' });
}
