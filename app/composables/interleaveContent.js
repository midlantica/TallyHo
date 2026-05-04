// composables/interleaveContent.js
// Core pattern engine: Evenly distributes quotes, memes, and posts across the wall.
// Posts always appear in 2-column memeRow slots (paired with another post or meme).
// Uses proportional spacing so like-types never bunch together regardless of counts.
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
 *  2. Merge memes + posts into a single shuffled pairPool (so left/right columns
 *     are random, not "all memes left, all posts right").
 *  3. Build a target slot sequence using Bresenham proportional spacing between
 *     quote-slots and memeRow-slots, capped at max 2 consecutive same type.
 *  4. Fill slots from the shuffled pools — no "drain at end" that causes bunching.
 *     Any overflow is interleaved back into the output proportionally.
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
 * @param {number}  [options.profileInterval=4]
 * @param {Array}   [options.posts]           - Always placed in memeRow pairs
 * @returns {Array} pattern items (types: quote | memeRow | profile)
 */
export function interleaveContent(_grifts, quotes, memes, options = {}) {
  const {
    seed,
    enableShuffle = true,
    profiles = [],
    profileInterval = 4,
    posts = [],
  } = options

  const rng = seed ? createSeededRng(seed) : null

  // ── 1. Shuffle inputs ────────────────────────────────────────────────────
  const q  = enableShuffle ? seededShuffle(quotes,   rng) : [...quotes]
  const m  = enableShuffle ? seededShuffle(memes,    rng) : [...memes]
  const po = enableShuffle ? seededShuffle(posts,    rng) : [...posts]
  const p  = enableShuffle ? seededShuffle(profiles, rng) : [...profiles]

  // ── 2. Build pairPool: merge memes + posts, then shuffle ─────────────────
  // Tag each item with its type so the renderer knows what to render.
  const tagged = [
    ...m.map(item => ({ ...item, _type: 'meme' })),
    ...po.map(item => ({ ...item, _type: 'post' })),
  ]
  // Shuffle the merged pool so memes and posts are randomly distributed
  // across left/right columns — no predictable "memes left, posts right" pattern.
  const pairPool = enableShuffle ? seededShuffle(tagged, rng) : tagged

  // ── 3. Build slot sequence ───────────────────────────────────────────────
  // We want roughly equal visual weight: 1 memeRow ≈ 1 quote in terms of
  // vertical space. Target ratio: max 2 quotes per memeRow (classic magazine feel).
  // Cap quotes so they never overwhelm memeRows — excess quotes go to overflow drain.
  const totalMemeRows   = Math.ceil(pairPool.length / 2)
  // Cap: at most 2 quotes per memeRow in the main pass to prevent bunching
  const cappedQuoteSlots = Math.min(q.length, totalMemeRows * 2)
  const totalQuoteSlots = cappedQuoteSlots

  const slots = buildBalancedSlots(totalQuoteSlots, totalMemeRows, rng)

  // ── 4. Fill slots ────────────────────────────────────────────────────────
  const output = []
  let qi = 0
  let pairIdx = 0
  let slotsProcessed = 0
  let pi = 0

  for (const slot of slots) {
    if (slot === 'quote' && qi < q.length) {
      output.push({ type: 'quote', data: q[qi++] })
    } else if (slot === 'memeRow') {
      const rowItems = []
      if (pairIdx < pairPool.length) rowItems.push(pairPool[pairIdx++])
      if (pairIdx < pairPool.length) rowItems.push(pairPool[pairIdx++])
      if (rowItems.length > 0) output.push({ type: 'memeRow', data: rowItems })
    }

    slotsProcessed++

    // Insert profiles at regular intervals
    if (profileInterval > 0 && slotsProcessed % profileInterval === 0 && pi < p.length) {
      output.push({ type: 'profile', data: p[pi++] })
    }
  }

  // ── 5. Drain overflow — interleaved, not appended in a block ─────────────
  // If quotes > memeRows (common), remaining quotes are spread among remaining
  // memeRows rather than dumped at the end.
  const remainingQuotes   = q.slice(qi)
  const remainingPairPool = pairPool.slice(pairIdx)
  const remainingMemeRows = Math.ceil(remainingPairPool.length / 2)

  if (remainingQuotes.length > 0 || remainingMemeRows > 0) {
    const drainSlots = buildBalancedSlots(remainingQuotes.length, remainingMemeRows, rng)
    let dqi = 0
    let dpi = 0

    for (const slot of drainSlots) {
      if (slot === 'quote' && dqi < remainingQuotes.length) {
        output.push({ type: 'quote', data: remainingQuotes[dqi++] })
      } else if (slot === 'memeRow') {
        const rowItems = []
        if (dpi < remainingPairPool.length) rowItems.push(remainingPairPool[dpi++])
        if (dpi < remainingPairPool.length) rowItems.push(remainingPairPool[dpi++])
        if (rowItems.length > 0) output.push({ type: 'memeRow', data: rowItems })
      }
    }

    // Any truly leftover items (shouldn't happen but safety net)
    while (dqi < remainingQuotes.length) {
      output.push({ type: 'quote', data: remainingQuotes[dqi++] })
    }
    while (dpi < remainingPairPool.length) {
      const rowItems = []
      if (dpi < remainingPairPool.length) rowItems.push(remainingPairPool[dpi++])
      if (dpi < remainingPairPool.length) rowItems.push(remainingPairPool[dpi++])
      if (rowItems.length > 0) output.push({ type: 'memeRow', data: rowItems })
    }
  }

  // Remaining profiles
  while (pi < p.length) {
    output.push({ type: 'profile', data: p[pi++] })
  }

  // ── Meta ─────────────────────────────────────────────────────────────────
  Object.defineProperty(output, '_meta', {
    value: {
      seed: seed || null,
      counts: {
        quotesUsed: q.length,
        memesUsed: m.length,
        postsUsed: po.length,
        profilesUsed: pi,
        total: output.length,
      },
    },
    enumerable: false,
  })

  return output
}

/**
 * Build a balanced slot sequence with:
 *  - Bresenham proportional distribution of quotes vs memeRows
 *  - Hard cap of max 2 consecutive same-type slots
 *  - Slight jitter via rng to break up perfectly regular patterns
 */
function buildBalancedSlots(quoteSlots, memeRowSlots, rng) {
  const total = quoteSlots + memeRowSlots
  if (total === 0) return []
  if (quoteSlots === 0) return Array(memeRowSlots).fill('memeRow')
  if (memeRowSlots === 0) return Array(quoteSlots).fill('quote')

  const slots = []

  // Bresenham proportional distribution
  let qAcc = 0
  let mAcc = 0
  for (let i = 0; i < total; i++) {
    qAcc += quoteSlots
    mAcc += memeRowSlots
    if (qAcc >= mAcc) {
      slots.push('quote')
      qAcc -= total
    } else {
      slots.push('memeRow')
      mAcc -= total
    }
  }

  // Hard cap: max 2 consecutive same-type — swap with nearest opposite ahead
  for (let i = 2; i < slots.length; i++) {
    if (slots[i] === slots[i - 1] && slots[i] === slots[i - 2]) {
      const needed = slots[i] === 'quote' ? 'memeRow' : 'quote'
      for (let j = i + 1; j < slots.length; j++) {
        if (slots[j] === needed) {
          ;[slots[i], slots[j]] = [slots[j], slots[i]]
          break
        }
      }
    }
  }

  return slots
}
