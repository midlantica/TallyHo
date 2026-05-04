// Generate placeholder WebP images for British memes
import { execSync } from 'child_process'
import { mkdirSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '../public/memes/british')

mkdirSync(outDir, { recursive: true })

const memes = [
  { file: 'basil-fawlty', title: 'Basil Fawlty', sub: 'Fawlty Towers' },
  { file: 'black-knight', title: 'Tis But a Scratch', sub: 'Monty Python' },
  { file: 'blackadder-cunning-plan', title: 'Cunning Plan', sub: 'Blackadder' },
  {
    file: 'british-queue',
    title: 'The British Queue',
    sub: 'A Moral Framework',
  },
  {
    file: 'british-tea',
    title: 'British Tea',
    sub: 'The Answer to Everything',
  },
  { file: 'dead-parrot', title: 'Dead Parrot', sub: 'Monty Python' },
  { file: 'del-boy', title: 'Lovely Jubbly', sub: 'Only Fools and Horses' },
  {
    file: 'ministry-of-silly-walks',
    title: 'Ministry of Silly Walks',
    sub: 'Monty Python',
  },
  { file: 'mr-bean', title: 'Mr. Bean', sub: 'Rowan Atkinson' },
  {
    file: 'spanish-inquisition',
    title: 'Spanish Inquisition',
    sub: 'Monty Python',
  },
]

for (const { file, title, sub } of memes) {
  const outFile = path.join(outDir, `${file}.webp`)
  // Use magick to create a styled placeholder
  const cmd = [
    'magick',
    '-size 800x600',
    "gradient:'#012169-#003087'",
    '-fill white',
    '-font /System/Library/Fonts/Helvetica.ttc',
    '-pointsize 52',
    '-gravity Center',
    `-annotate +0-40 "${title}"`,
    '-pointsize 32',
    "-fill '#CCCCCC'",
    `-annotate +0+40 "${sub}"`,
    '-quality 85',
    `"${outFile}"`,
  ].join(' ')

  try {
    execSync(cmd, { stdio: 'pipe' })
    console.log(`✓ ${file}.webp`)
  } catch (e) {
    console.error(`✗ ${file}: ${e.message}`)
  }
}

console.log('\nDone! Check public/memes/british/')
