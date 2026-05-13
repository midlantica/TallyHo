#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

function getAllMarkdownFiles(dir, fileList = []) {
  const items = fs.readdirSync(dir)

  for (const item of items) {
    const fullPath = path.join(dir, item)
    const stat = fs.statSync(fullPath)

    if (stat.isDirectory()) {
      // Skip directories starting with _ or .
      if (!item.startsWith('_') && !item.startsWith('.')) {
        getAllMarkdownFiles(fullPath, fileList)
      }
    } else if (
      item.endsWith('.md') &&
      !item.toLowerCase().includes('readme') &&
      !item.startsWith('_')
    ) {
      fileList.push(fullPath)
    }
  }

  return fileList
}

function processMarkdownFiles(contentDir, outputFile) {
  const files = []
  const fullPath = path.join(process.cwd(), contentDir)

  if (!fs.existsSync(fullPath)) {
    console.log(`Directory ${contentDir} does not exist`)
    return 0
  }

  const markdownFiles = getAllMarkdownFiles(fullPath)
  const contentType = contentDir.split('/')[1] // memes, quotes, posts

  for (const filePath of markdownFiles) {
    try {
      const content = fs.readFileSync(filePath, 'utf8')
      const parsed = matter(content)

      const file = path.basename(filePath)
      const slug = file.replace('.md', '')

      // Extract image from frontmatter or from first ![alt](src) in body
      let image = parsed.data.image || ''
      if (!image) {
        const imgMatch = parsed.content.match(/!\[.*?\]\((.*?)\)/)
        if (imgMatch) image = imgMatch[1]
      }

      files.push({
        _path: `/${contentType}/${slug}`,
        title:
          parsed.data.title || parsed.data.grift || slug.replace(/-/g, ' '),
        grift:
          parsed.data.grift || parsed.data.title || slug.replace(/-/g, ' '),
        decode: parsed.data.decode || '',
        image: image || '',
        body: parsed.content || '',
      })
    } catch (error) {
      console.warn(
        `⚠️  Skipping ${path.relative(process.cwd(), filePath)}: ${error.message}`
      )
    }
  }

  const outputPath = path.join(process.cwd(), 'public', outputFile)
  fs.writeFileSync(outputPath, JSON.stringify(files, null, 2))

  return files.length
}

// Regenerate all content JSON files
const memesCount = processMarkdownFiles('content/memes', 'content-memes.json')
const quotesCount = processMarkdownFiles(
  'content/quotes',
  'content-quotes.json'
)
const postsCount = processMarkdownFiles('content/posts', 'content-posts.json')

const totalCount = memesCount + quotesCount + postsCount

console.log('Generated JSON content in public/:')
console.log(`Memes: ${memesCount},`)
console.log(`Quotes: ${quotesCount},`)
console.log(`Posts: ${postsCount}`)
console.log(`\n📊 Total items: ${totalCount}`)
console.log('\nContent JSON files regenerated successfully!\n')
