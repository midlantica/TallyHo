#!/usr/bin/env node
// scripts/download-profile-images.mjs
// Downloads comedian headshot images from Wikipedia for profile cards
// Saves as JPG to public/profiles/acts/
// Usage: node scripts/download-profile-images.mjs

import { spawnSync } from 'child_process'
import { existsSync, mkdirSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT_DIR = join(__dirname, '../public/profiles/acts')

if (!existsSync(OUTPUT_DIR)) mkdirSync(OUTPUT_DIR, { recursive: true })

// Maps filename (without ext) to Wikipedia page title
const COMEDIANS = [
  { file: 'alan-carr', page: 'Alan_Carr_(comedian)' },
  { file: 'bill-bailey', page: 'Bill_Bailey' },
  { file: 'billy-connolly', page: 'Billy_Connolly' },
  { file: 'dawn-french', page: 'Dawn_French' },
  { file: 'eddie-izzard', page: 'Eddie_Izzard' },
  { file: 'eric-idle', page: 'Eric_Idle' },
  { file: 'frankie-boyle', page: 'Frankie_Boyle' },
  { file: 'frankie-howerd', page: 'Frankie_Howerd' },
  { file: 'fry-and-laurie', page: 'Fry_and_Laurie' },
  { file: 'greg-davies', page: 'Greg_Davies' },
  { file: 'harry-hill', page: 'Harry_Hill' },
  { file: 'james-acaster', page: 'James_Acaster' },
  { file: 'jennifer-saunders', page: 'Jennifer_Saunders' },
  { file: 'jimmy-carr', page: 'Jimmy_Carr' },
  { file: 'john-bishop', page: 'John_Bishop_(comedian)' },
  { file: 'league-of-gentlemen', page: 'The_League_of_Gentlemen' },
  { file: 'lee-evans', page: 'Lee_Evans_(comedian)' },
  { file: 'little-britain', page: 'Little_Britain' },
  { file: 'michael-mcintyre', page: 'Michael_McIntyre' },
  { file: 'micky-flanagan', page: 'Micky_Flanagan' },
  { file: 'mighty-boosh', page: 'The_Mighty_Boosh' },
  { file: 'mitchell-and-webb', page: 'Mitchell_and_Webb' },
  { file: 'monty-python', page: 'Monty_Python' },
  { file: 'morecambe-and-wise', page: 'Morecambe_and_Wise' },
  { file: 'peter-cook', page: 'Peter_Cook' },
  { file: 'peter-kay', page: 'Peter_Kay' },
  { file: 'richard-ayoade', page: 'Richard_Ayoade' },
  { file: 'ricky-gervais', page: 'Ricky_Gervais' },
  { file: 'romesh-ranganathan', page: 'Romesh_Ranganathan' },
  { file: 'russell-howard', page: 'Russell_Howard' },
  { file: 'sacha-baron-cohen', page: 'Sacha_Baron_Cohen' },
  { file: 'sarah-millican', page: 'Sarah_Millican' },
  { file: 'steve-coogan', page: 'Steve_Coogan' },
  { file: 'stewart-lee', page: 'Stewart_Lee' },
  { file: 'tommy-cooper', page: 'Tommy_Cooper' },
  { file: 'vic-and-bob', page: 'Vic_and_Bob' },
]

const UA =
  'LovelyBunchOfCoconuts/1.0 (https://github.com/midlantica/LovelyBunchOfCoconuts) node-fetch/1.0'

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

async function downloadAndSave(imgUrl, outputPath) {
  const tmpFile = outputPath + '.tmp'
  try {
    // Download with curl
    const dl = spawnSync('curl', ['-sL', '-A', UA, '-o', tmpFile, imgUrl], {
      stdio: 'pipe',
    })
    if (dl.status !== 0) {
      console.warn(`  ⚠ curl failed: ${dl.stderr?.toString()}`)
      return false
    }

    // Convert to JPG with ImageMagick: square crop from center, 600x600
    const convert = spawnSync(
      'magick',
      [
        tmpFile,
        '-auto-orient',
        '-gravity',
        'Center',
        '-resize',
        '600x600^',
        '-extent',
        '600x600',
        '-quality',
        '85',
        outputPath,
      ],
      { stdio: 'pipe' }
    )

    if (convert.status !== 0) {
      // Try without magick (just copy as-is with curl)
      console.warn(
        `  ⚠ magick failed, trying direct save: ${convert.stderr?.toString().slice(0, 100)}`
      )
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
  console.log(
    `\n🎭 Downloading ${COMEDIANS.length} comedian profile images...\n`
  )

  let downloaded = 0
  let skipped = 0
  let failed = 0

  for (const { file, page } of COMEDIANS) {
    const outputPath = join(OUTPUT_DIR, `${file}.jpg`)

    if (existsSync(outputPath)) {
      console.log(`  ⏭ ${file}.jpg already exists, skipping`)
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

    const ok = await downloadAndSave(imgUrl, outputPath)
    if (ok) {
      console.log(`     ✅ Saved ${file}.jpg`)
      downloaded++
    } else {
      console.warn(`     ❌ Failed to save ${file}.jpg`)
      failed++
    }

    // Be polite to Wikipedia — 600ms between requests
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
