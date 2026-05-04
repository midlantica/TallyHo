// composables/interleaveContent.js
// Core pattern engine: Evenly distributes quotes, memes/posts, and profiles across the wall.
// Uses a single three-way proportional pass — no separate drain blocks, no end-bunching.
// Hard cap: never more than 2 consecutive same-type rows.
// - Deterministic (seeded) optional shuffle for idempotence
// - Non‑mutating (does not splice input arrays)

function createSeededRng(seed) {
  if (!seed) return null
  function xmur3(str) {
    let h = 1779033703 ^ str.length
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
      h = (h << 13) | (h >>> 19)
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return h >>> 0
  }
  function mulberry32(a) {
    return function () {
      a |= 0
      a = (a + 0x6d2b79f5) | 0
      let t = Math.imul(a ^ (a >>> 15), 1 | a)
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }
  return mulberry32(xmur3(seed))
}

function rand(rng) {
  return rng ? rng() : Math.random()
}

function seededShuffle(arr, rng) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand(rng) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Interleave quotes, posts, memes, and profiles into an evenly spread wall layout.
 *
 * Strategy:
 *  1. Shuffle all inputs with the seeded RNG.
 *  2. Merge memes + posts into a single shuffled pairPool.
 *  3. Build ONE unified slot sequence distributing all three types (quote, memeRow,
 *     profile) proportionally using multi-type Bresenham — no separate profile
 *     interval insertion, no drain blocks at the end.
 *  4. Fill slots from three pools in a single pass.
 *  5. Any truly leftover items (rounding edge cases) appended one-by-one alternating.
 *
 * Posts always appear in memeRow slots (2-column grid) — never standalone.
 *
 * @param {Array} _grifts - Ignored (kept for API compatibility)
 * @param {Array} quotes
 * @param {Array} memes
 * @param {Object} options
 * @param {string}  [options.seed]            - Seed for deterministic shuffle
 * @param {boolean} [options.enableShuffle=true]
 * @param {Array}   [options.profiles]
 * @param {Array}   [options.posts]           - Always placed in memeRow pairs
 * @returns {Array} pattern items (types: quote | memeRow | profile)
 */
export function interleaveContent(_grifts, quotes, memes, options = {}) {
  const {
    seed,
    enableShuffle = true,
    profiles = [],
    posts = [],
  } = options

  const rng = seed ? createSeededRng(seed) : null

  // ── 1. Shuffle inputs ────────────────────────────────────────────────────
  const q  = enableShuffle ? seededShuffle(quotes,   rng) : [...quotes]
  const m  = enableShuffle ? seededShuffle(memes,    rng) : [...memes]
  const po = enableShuffle ? seededShuffle(posts,    rng) : [...posts]
  const p  = enableShuffle ? seededShuffle(profiles, rng) : [...profiles]

  // ── 2. Build pairPool: merge memes + posts, then shuffle ─────────────────
  const tagged = [
    ...m.map(item => ({ ...item, _type: 'meme' })),
    ...po.map(item => ({ ...item, _type: 'post' })),
  ]
  const pairPool = enableShuffle ? seededShuffle(tagged, rng) : tagged

  // ── 3. Compute counts for all three types ────────────────────────────────
  const totalMemeRows = Math.ceil(pairPool.length / 2)
  const totalQuotes   = q.length
  const totalProfiles = p.length

  // ── 4. Build ONE unified slot sequence for all three types ───────────────
  const slots = buildThreeWaySlots(totalQuotes, totalMemeRows, totalProfiles, rng)

  // ── 5. Fill slots from three pools in a single pass ──────────────────────
  const output = []
  let qi      = 0
  let pairIdx = 0
  let pi      = 0

  for (const slot of slots) {
    if (slot === 'quote' && qi < q.length) {
      output.push({ type: 'quote', data: q[qi++] })
    } else if (slot === 'memeRow') {
      const rowItems = []
      if (pairIdx < pairPool.length) rowItems.push(pairPool[pairIdx++])
      if (pairIdx < pairPool.length) rowItems.push(pairPool[pairIdx++])
      if (rowItems.length > 0) output.push({ type: 'memeRow', data: rowItems })
    } else if (slot === 'profile' && pi < p.length) {
      output.push({ type: 'profile', data: p[pi++] })
    }
  }

  // ── 6. Safety net: append any truly leftover items, alternating types ────
  // This should rarely trigger — only if rounding causes slot count mismatch.
  const leftovers = []
  while (qi < q.length)      leftovers.push({ type: 'quote',   data: q[qi++] })
  while (pi < p.length)      leftovers.push({ type: 'profile', data: p[pi++] })
  while (pairIdx < pairPool.length) {
    const rowItems = []
    if (pairIdx < pairPool.length) rowItems.push(pairPool[pairIdx++])
    if (pairIdx < pairPool.length) rowItems.push(pairPool[pairIdx++])
    if (rowItems.length > 0) leftovers.push({ type: 'memeRow', data: rowItems })
  }

  // Interleave leftovers into output rather than appending as a block
  if (leftovers.length > 0) {
    const step = Math.max(1, Math.floor(output.length / leftovers.length))
    for (let i = 0; i < leftovers.length; i++) {
      const insertAt = Math.min(output.length, (i + 1) * step)
      output.splice(insertAt, 0, leftovers[i])
    }
  }

  // ── Meta ─────────────────────────────────────────────────────────────────
  Object.defineProperty(output, '_meta', {
    value: {
      seed: seed || null,
      counts: {
        quotesUsed:   q.length,
        memesUsed:    m.length,
        postsUsed:    po.length,
        profilesUsed: p.length,
        total:        output.length,
      },
    },
    enumerable: false,
  })

  return output
}

/**
 * Build a unified slot sequence distributing three types proportionally.
 *
 * Uses multi-dimensional Bresenham (error accumulation per type) so each type
 * appears at its natural frequency throughout the entire sequence.
 * Hard cap: max 2 consecutive same-type slots — swaps with nearest opposite ahead.
 *
 * @param {number} quoteCount
 * @param {number} memeRowCount
 * @param {number} profileCount
 * @param {Function|null} rng
 * @returns {string[]} array of 'quote' | 'memeRow' | 'profile'
 */
function buildThreeWaySlots(quoteCount, memeRowCount, profileCount, rng) {
  const total = quoteCount + memeRowCount + profileCount
  if (total === 0) return []

  // Build type list with counts > 0 only
  const types = []
  if (quoteCount   > 0) types.push({ name: 'quote',   count: quoteCount })
  if (memeRowCount > 0) types.push({ name: 'memeRow', count: memeRowCount })
  if (profileCount > 0) types.push({ name: 'profile', count: profileCount })

  if (types.length === 1) return Array(types[0].count).fill(types[0].name)

  // Multi-type Bresenham: each type accumulates error proportional to its count.
  // On each step, the type with the highest accumulated error "wins" the slot.
  const slots = []
  const acc = types.map(() => 0)

  for (let i = 0; i < total; i++) {
    // Accumulate error for each type
    for (let t = 0; t < types.length; t++) {
      acc[t] += types[t].count
    }

    // Find the type with the highest accumulator
    let best = 0
    for (let t = 1; t < types.length; t++) {
      if (acc[t] > acc[best]) best = t
    }

    slots.push(types[best].name)
    acc[best] -= total
  }

  // Hard cap: max 2 consecutive same-type — swap with nearest different type ahead
  for (let i = 2; i < slots.length; i++) {
    if (slots[i] === slots[i - 1] && slots[i] === slots[i - 2]) {
      const needed = slots[i] !== 'quote'    ? 'quote'
                   : slots[i] !== 'memeRow'  ? 'memeRow'
                   : 'profile'

      // Find the nearest slot ahead that is a different type
      for (let j = i + 1; j < slots.length; j++) {
        if (slots[j] !== slots[i]) {
          ;[slots[i], slots[j]] = [slots[j], slots[i]]
          break
        }
      }
    }
  }

  return slots
}
