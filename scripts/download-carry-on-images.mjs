#!/usr/bin/env node
// scripts/download-carry-on-images.mjs
// Downloads Carry On film actor headshots and movie images from Wikipedia
// Saves to public/posts/carry-on/
// Usage: node scripts/download-carry-on-images.mjs

import { spawnSync } from 'child_process'
import { existsSync, mkdirSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT_DIR = join(__dirname, '../public/posts/carry-on')

if (!existsSync(OUTPUT_DIR)) mkdirSync(OUTPUT_DIR, { recursive: true })

const UA =
  'LovelyBunchOfCoconuts/1.0 (https://github.com/midlantica/LovelyBunchOfCoconuts) node-fetch/1.0'

// Main Carry On actors - Wikipedia page titles
const ACTORS = [
  { file: 'sid-james', page: 'Sid_James' },
  { file: 'kenneth-williams', page: 'Kenneth_Williams' },
  { file: 'charles-hawtrey', page: 'Charles_Hawtrey_(actor)' },
  { file: 'joan-sims', page: 'Joan_Sims' },
  { file: 'hattie-jacques', page: 'Hattie_Jacques' },
  { file: 'jim-dale', page: 'Jim_Dale' },
  { file: 'barbara-windsor', page: 'Barbara_Windsor' },
  { file: 'bernard-bresslaw', page: 'Bernard_Bresslaw' },
  { file: 'peter-butterworth', page: 'Peter_Butterworth' },
  { file: 'terry-scott', page: 'Terry_Scott' },
  { file: 'jack-douglas', page: 'Jack_Douglas_(actor)' },
  { file: 'frankie-howerd', page: 'Frankie_Howerd' },
]

// Movie poster / scene images — using Wikimedia Commons direct URLs
// These are public domain / freely licensed images from Wikipedia film articles
const MOVIE_IMAGES = [
  {
    file: 'carry-on-sergeant',
    page: 'Carry_On_Sergeant',
  },
  {
    file: 'carry-on-screaming',
    page: 'Carry_On_Screaming!',
  },
  {
    file: 'carry-on-up-the-khyber',
    page: 'Carry_Up_the_Khyber',
  },
  {
    file: 'carry-on-camping',
    page: 'Carry_On_Camping',
  },
  {
    file: 'carry-on-doctor',
    page: 'Carry_On_Doctor',
  },
  {
    file: 'carry-on-cleo',
    page: 'Carry_On_Cleo',
  },
]

async function getWikipediaImageUrl(pageTitle) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'application/json' },
    })
    if (!res.ok) {
      console.warn(`  ⚠ Wikipedia API ${res.status} for ${pageTitle}`)
      return null
    }
    const data = await res.json()
    const imgUrl = data.originalimage?.source || data.thumbnail?.source
    if (!imgUrl) {
      console.warn(`  ⚠ No image found for ${pageTitle}`)
      return null
    }
    return imgUrl
  } catch (e) {
    console.warn(`  ⚠ Fetch error for ${pageTitle}: ${e.message}`)
    return null
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function downloadAndCrop(
  imgUrl,
  outputPath,
  gravity = 'Center',
  size = '300x300'
) {
  const tmpFile = outputPath + '.tmp'
  try {
    const dl = spawnSync('curl', ['-sL', '-A', UA, '-o', tmpFile, imgUrl], {
      stdio: 'pipe',
    })
    if (dl.status !== 0) {
      console.warn(`  ⚠ curl failed: ${dl.stderr?.toString()}`)
      return false
    }

    const convert = spawnSync(
      'magick',
      [
        tmpFile,
        '-auto-orient',
        '-gravity',
        gravity,
        '-resize',
        `${size}^`,
        '-extent',
        size,
        '-quality',
        '85',
        outputPath,
      ],
      { stdio: 'pipe' }
    )

    if (convert.status !== 0) {
      console.warn(
        `  ⚠ magick failed: ${convert.stderr?.toString().slice(0, 100)}`
      )
      // Try direct copy
      const cp = spawnSync('cp', [tmpFile, outputPath], { stdio: 'pipe' })
      if (cp.status !== 0) return false
    }

    return true
  } finally {
    if (existsSync(tmpFile)) {
      try {
        unlinkSync(tmpFile)
      } catch {}
    }
  }
}

async function main() {
  console.log('\n🎬 Downloading Carry On film images...\n')

  let downloaded = 0
  let skipped = 0
  let failed = 0

  // Download actor headshots (square crop, 300x300)
  console.log('👥 Actor headshots:')
  for (const { file, page } of ACTORS) {
    const outputPath = join(OUTPUT_DIR, `${file}.jpg`)

    if (existsSync(outputPath)) {
      console.log(`  ⏭ ${file}.jpg already exists`)
      skipped++
      continue
    }

    console.log(`  📥 ${file} ← ${page}`)
    const imgUrl = await getWikipediaImageUrl(page)
    if (!imgUrl) {
      failed++
      await sleep(500)
      continue
    }

    console.log(`     URL: ${imgUrl.substring(0, 80)}...`)
    const ok = await downloadAndCrop(imgUrl, outputPath, 'North', '300x300')
    if (ok) {
      console.log(`     ✅ Saved ${file}.jpg`)
      downloaded++
    } else {
      console.warn(`     ❌ Failed ${file}.jpg`)
      failed++
    }
    await sleep(600)
  }

  // Download movie images (wider crop for posters/scenes, 400x300)
  console.log('\n🎥 Movie images:')
  for (const { file, page } of MOVIE_IMAGES) {
    const outputPath = join(OUTPUT_DIR, `${file}.jpg`)

    if (existsSync(outputPath)) {
      console.log(`  ⏭ ${file}.jpg already exists`)
      skipped++
      continue
    }

    console.log(`  📥 ${file} ← ${page}`)
    const imgUrl = await getWikipediaImageUrl(page)
    if (!imgUrl) {
      failed++
      await sleep(500)
      continue
    }

    console.log(`     URL: ${imgUrl.substring(0, 80)}...`)
    const ok = await downloadAndCrop(imgUrl, outputPath, 'Center', '400x300')
    if (ok) {
      console.log(`     ✅ Saved ${file}.jpg`)
      downloaded++
    } else {
      console.warn(`     ❌ Failed ${file}.jpg`)
      failed++
    }
    await sleep(600)
  }

  console.log(`\n✨ Done!`)
  console.log(`   Downloaded: ${downloaded}`)
  console.log(`   Skipped:    ${skipped}`)
  console.log(`   Failed:     ${failed}`)
  console.log(`\nImages saved to: ${OUTPUT_DIR}\n`)
}

main().catch((e) => {
  console.error('Fatal error:', e)
  process.exit(1)
})
