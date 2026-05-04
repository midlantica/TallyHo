#!/usr/bin/env node
// scripts/download-comedian-headshots.mjs
// Downloads comedian headshot images from Wikipedia and converts to WebP
// Usage: node scripts/download-comedian-headshots.mjs

import { execSync, spawnSync } from 'child_process'
import { existsSync, mkdirSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUTPUT_DIR = join(__dirname, '../public/memes/british')

if (!existsSync(OUTPUT_DIR)) mkdirSync(OUTPUT_DIR, { recursive: true })

const COMEDIANS = [
  // Legendary / Classic
  { file: 'monty-python', page: 'Monty_Python' },
  { file: 'morecambe-and-wise', page: 'Morecambe_and_Wise' },
  { file: 'two-ronnies', page: 'The_Two_Ronnies' },
  { file: 'peter-cook', page: 'Peter_Cook' },
  { file: 'tommy-cooper', page: 'Tommy_Cooper' },
  { file: 'frankie-howerd', page: 'Frankie_Howerd' },
  { file: 'billy-connolly', page: 'Billy_Connolly' },
  { file: 'rowan-atkinson', page: 'Rowan_Atkinson' },
  { file: 'dawn-french', page: 'Dawn_French' },
  { file: 'jennifer-saunders', page: 'Jennifer_Saunders' },
  // Stand-up Greats
  { file: 'ricky-gervais', page: 'Ricky_Gervais' },
  { file: 'jimmy-carr', page: 'Jimmy_Carr' },
  { file: 'michael-mcintyre', page: 'Michael_McIntyre' },
  { file: 'peter-kay', page: 'Peter_Kay' },
  { file: 'eddie-izzard', page: 'Eddie_Izzard' },
  { file: 'sarah-millican', page: 'Sarah_Millican' },
  { file: 'lee-evans', page: 'Lee_Evans_(comedian)' },
  { file: 'alan-carr', page: 'Alan_Carr_(comedian)' },
  { file: 'john-bishop', page: 'John_Bishop_(comedian)' },
  { file: 'greg-davies', page: 'Greg_Davies' },
  { file: 'romesh-ranganathan', page: 'Romesh_Ranganathan' },
  { file: 'micky-flanagan', page: 'Micky_Flanagan' },
  // Duos & Troupes
  { file: 'fry-and-laurie', page: 'Fry_and_Laurie' },
  { file: 'mitchell-and-webb', page: 'Mitchell_and_Webb' },
  { file: 'league-of-gentlemen', page: 'The_League_of_Gentlemen' },
  { file: 'mighty-boosh', page: 'The_Mighty_Boosh' },
  { file: 'little-britain', page: 'Little_Britain' },
  { file: 'vic-and-bob', page: 'Vic_and_Bob' },
  // Other Notable
  { file: 'steve-coogan', page: 'Steve_Coogan' },
  { file: 'sacha-baron-cohen', page: 'Sacha_Baron_Cohen' },
  { file: 'bill-bailey', page: 'Bill_Bailey' },
  { file: 'richard-ayoade', page: 'Richard_Ayoade' },
  { file: 'harry-hill', page: 'Harry_Hill' },
  { file: 'stewart-lee', page: 'Stewart_Lee' },
  { file: 'james-acaster', page: 'James_Acaster' },
  { file: 'frankie-boyle', page: 'Frankie_Boyle' },
  { file: 'russell-howard', page: 'Russell_Howard' },
  { file: 'stephen-fry', page: 'Stephen_Fry' },
  { file: 'john-cleese', page: 'John_Cleese' },
  { file: 'eric-idle', page: 'Eric_Idle' },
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

async function downloadAndConvert(imgUrl, outputPath) {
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

    // Convert to WebP with ImageMagick: square crop from center, 600x600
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
        '82',
        outputPath,
      ],
      { stdio: 'pipe' }
    )

    if (convert.status !== 0) {
      console.warn(`  ⚠ magick failed: ${convert.stderr?.toString()}`)
      return false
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
  console.log(`\n🎭 Downloading ${COMEDIANS.length} comedian headshots...\n`)

  let downloaded = 0
  let skipped = 0
  let failed = 0

  for (const { file, page } of COMEDIANS) {
    const outputPath = join(OUTPUT_DIR, `${file}.webp`)

    if (existsSync(outputPath)) {
      console.log(`  ⏭ ${file}.webp already exists, skipping`)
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

    const ok = await downloadAndConvert(imgUrl, outputPath)
    if (ok) {
      console.log(`     ✅ Saved ${file}.webp`)
      downloaded++
    } else {
      console.warn(`     ❌ Failed to save ${file}.webp`)
      failed++
    }

    // Be polite to Wikipedia — 800ms between requests
    await sleep(800)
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
