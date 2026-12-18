import { CANONICAL_CHARACTERS, handlePreflight, supabaseRest } from './_lib/data.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const sb = await supabaseRest(
    'characters?select=character_id,character_name,character_description,archetype,base_hp,base_attack,base_defense,speed&order=character_id.asc'
  );

  if (sb.ok && Array.isArray(sb.data) && sb.data.length > 0) {
    const mapped = sb.data.map((row) => ({
      characterId: Number(row.character_id),
      characterName: row.character_name,
      characterDescription: row.character_description,
      archetype: row.archetype,
      baseHp: Number(row.base_hp),
      baseAttack: Number(row.base_attack),
      baseDefense: Number(row.base_defense),
      speed: Number(row.speed)
    }));
    return res.status(200).json(mapped);
  }

  return res.status(200).json(CANONICAL_CHARACTERS);
}
