// Shared canonical data and Supabase REST helpers for Vercel Serverless Functions.

export const CANONICAL_CHARACTERS = [
  {
    characterId: 1,
    characterName: 'Ironclad Warrior',
    characterDescription: 'Armored heavy vanguard equipped with crushing greatsword slashes and Titan Guard.',
    archetype: 'WarriorFighter',
    baseHp: 115.0,
    baseAttack: 18.0,
    baseDefense: 6.0,
    speed: 5.0
  },
  {
    characterId: 2,
    characterName: 'Blaze Berserker',
    characterDescription: 'Reckless brawler trading armor defense for devastating fury damage multipliers.',
    archetype: 'BerserkerWarrior',
    baseHp: 130.0,
    baseAttack: 22.0,
    baseDefense: 4.0,
    speed: 6.5
  },
  {
    characterId: 3,
    characterName: 'Shadow Ninja',
    characterDescription: 'Stealth assassin utilizing blinding agility, evasion frames, and shuriken strikes.',
    archetype: 'NinjaFighter',
    baseHp: 95.0,
    baseAttack: 16.0,
    baseDefense: 4.0,
    speed: 9.0
  },
  {
    characterId: 4,
    characterName: 'Cyber Brawler',
    characterDescription: 'High-tech martial artist featuring rapid nanotech combo rushes and cyber barriers.',
    archetype: 'CyberBrawler',
    baseHp: 110.0,
    baseAttack: 19.0,
    baseDefense: 3.0,
    speed: 7.0
  },
  {
    characterId: 5,
    characterName: 'Aura Paladin',
    characterDescription: 'Radiant holy champion channeling blessed aegis barriers and holy radiance strikes.',
    archetype: 'PaladinFighter',
    baseHp: 120.0,
    baseAttack: 17.0,
    baseDefense: 7.5,
    speed: 4.5
  },
  {
    characterId: 6,
    characterName: 'Titan Gladiator',
    characterDescription: 'Colosseum champion master combining raw berserker fury with elemental magma strikes.',
    archetype: 'HybridGladiator',
    baseHp: 140.0,
    baseAttack: 24.0,
    baseDefense: 8.0,
    speed: 4.0
  }
];

export const CG_PRACTICALS = [
  {
    id: 'cg-prac-01',
    taskNumber: 1,
    taskName: 'Setting up the development architecture',
    courseOutcome: 'CO1',
    courseOutcomeDesc: 'Apply OpenGL graphics primitives to develop graphics applications',
    practicalNumber: '01',
    title: 'OpenGL Primitives & Gouraud Vertex Shading',
    topic: 'OpenGL Window Creation, Double Buffering, Viewport Mapping & Gouraud Color Shading',
    sourceFiles: [
      '1_Computer_Graphics/CO1_Prac01_OpenGL_Gouraud_Renderer.cpp',
      '1_Computer_Graphics/CO1_Prac01_OpenGL_Gouraud_Renderer.hpp'
    ],
    status: 'PASS'
  },
  {
    id: 'cg-prac-02a',
    taskNumber: 1,
    taskName: 'Setting up the development architecture / Drawing algorithms',
    courseOutcome: 'CO3',
    courseOutcomeDesc: 'Develop 2D and 3D objects using various algorithms',
    practicalNumber: '02A',
    title: "Bresenham's Integer Line Drawing Algorithm",
    topic: 'Integer Decision Variable Line Rasterization (err = dx - dy, e2 = 2*err)',
    sourceFiles: ['1_Computer_Graphics/CO3_Prac02_Bresenham_Line_Circle_VFX.hpp'],
    status: 'PASS'
  },
  {
    id: 'cg-prac-02b',
    taskNumber: 1,
    taskName: 'Setting up the development architecture / Drawing algorithms',
    courseOutcome: 'CO3',
    courseOutcomeDesc: 'Develop 2D and 3D objects using various algorithms',
    practicalNumber: '02B',
    title: "Bresenham's 8-Way Symmetric Circle Drawing Algorithm",
    topic: '8-Octant Symmetric Circle Drawing with Integer Parameter (d = 3 - 2R)',
    sourceFiles: ['1_Computer_Graphics/CO3_Prac02_Bresenham_Line_Circle_VFX.hpp'],
    status: 'PASS'
  },
  {
    id: 'cg-prac-05',
    taskNumber: 2,
    taskName: 'Apply the transformation and clipping',
    courseOutcome: 'CO5',
    courseOutcomeDesc: 'Implement suitable clipping algorithms',
    practicalNumber: '05',
    title: 'Cohen-Sutherland 2D Line Clipping Algorithm',
    topic: '4-Bit Region Outcodes, Bitwise Trivial Reject/Accept & Parametric Edge Intersections',
    sourceFiles: ['1_Computer_Graphics/CO5_Prac05_Cohen_Sutherland_Clipping.hpp'],
    status: 'PASS'
  },
  {
    id: 'cg-prac-04',
    taskNumber: 2,
    taskName: 'Apply the transformation and clipping',
    courseOutcome: 'CO2',
    courseOutcomeDesc: 'Solve real-time problems using geometric transformations',
    practicalNumber: '04',
    title: 'Transformation Matrices & 3D Manipulating Cube',
    topic: '3D Composite Matrix Transformations (Translation, Rotation, Scaling & Matrix Stack)',
    sourceFiles: ['1_Computer_Graphics/CO2_Prac04_Transformation_Matrices_3DCube.hpp'],
    status: 'PASS'
  },
  {
    id: 'cg-prac-06',
    taskNumber: 3,
    taskName: 'Mapping of texture and light color effects',
    courseOutcome: 'CO6',
    courseOutcomeDesc: 'Design texture images, light and color using different objects',
    practicalNumber: '06',
    title: 'Texture Mapping, Illumination Models & Material Color Effects',
    topic: 'Procedural RGBA Textures, Phong/Gouraud Lighting Pipeline & Archetype Materials',
    sourceFiles: ['1_Computer_Graphics/CO6_Prac06_Texture_Lighting_Color_Effects.hpp'],
    status: 'PASS'
  },
  {
    id: 'cg-prac-03',
    taskNumber: 4,
    taskName: 'Rendering the application',
    courseOutcome: 'CO3',
    courseOutcomeDesc: 'Develop 2D and 3D objects using various algorithms',
    practicalNumber: '03',
    title: 'Scan-Line Polygon Filling Algorithm & In-Game Health Bars',
    topic: 'Scan-Line Sweep, Edge Intersection Sorting & Parity Checking Span Fill',
    sourceFiles: ['1_Computer_Graphics/CO3_Prac03_ScanLine_Polygon_HealthBar.hpp'],
    status: 'PASS'
  },
  {
    id: 'cg-prac-arch4',
    taskNumber: 4,
    taskName: 'Rendering the application',
    courseOutcome: 'CO4',
    courseOutcomeDesc: 'Apply various methods for projection and viewing it into the real world',
    practicalNumber: 'ARCH-04',
    title: 'Orthographic Projection, Viewport Mapping & AABB Collision Geometry',
    topic: 'glOrtho Viewport Projection, AABB Collision Testing & 60 FPS Fixed Engine Loop',
    sourceFiles: [
      '1_Computer_Graphics/CollisionSystem.hpp',
      '1_Computer_Graphics/GameMatch.cpp'
    ],
    status: 'PASS'
  }
];

const DEFAULT_SUPABASE_URL = 'https://fzhtgfpdvefzjcqceqym.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_bTuqcR6mt62hKhuR9mcHWQ_Fm7cdsWe';

export function getSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.SUPABASE_PROJECT_URL ||
    DEFAULT_SUPABASE_URL
  ).replace(/\/$/, '');

  const publishableKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    DEFAULT_SUPABASE_KEY;

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const configured = Boolean(
    url &&
    publishableKey &&
    !url.includes('your-project-ref') &&
    !publishableKey.includes('your_public_publishable')
  );

  return { url, publishableKey, serviceRoleKey, configured };
}

export function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Player2-Authorization');
}

export function handlePreflight(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export async function supabaseRest(path, { method = 'GET', body, token, prefer } = {}) {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) {
    return { ok: false, status: 503, data: null };
  }

  const authKey = cfg.serviceRoleKey || cfg.publishableKey;
  const headers = {
    apikey: cfg.publishableKey,
    Authorization: `Bearer ${token || authKey}`,
    'Content-Type': 'application/json'
  };
  if (prefer) headers.Prefer = prefer;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const resp = await fetch(`${cfg.url}/rest/v1/${path.replace(/^\//, '')}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
    const text = await resp.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }
    return { ok: resp.ok, status: resp.status, data: parsed };
  } catch (err) {
    return { ok: false, status: 502, data: { message: err.message } };
  } finally {
    clearTimeout(timer);
  }
}

export function getCharacterName(idOrName) {
  if (typeof idOrName === 'string' && Number.isNaN(Number(idOrName))) {
    return idOrName;
  }
  const id = Number(idOrName);
  const found = CANONICAL_CHARACTERS.find((c) => c.characterId === id);
  return found ? found.characterName : 'Cyber Brawler';
}
