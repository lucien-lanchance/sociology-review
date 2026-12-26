import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
const readFolder = path => readdirSync(new URL('../' + path, import.meta.url))
  .filter(file => file.endsWith('.json')).flatMap(file => read(path + '/' + file))
const chapters = readFolder('content/chapters')
const concepts = readFolder('content/concepts')
const topics = read('content/graph/topics.json')
const edges = read('content/graph/relations.json')
const comparisons = read('content/comparisons/comparisons.json')
const exercises = read('content/questions/exercises.json')
const chapterIds = new Set(chapters.map(item => item.id))
const conceptIds = new Set(concepts.map(item => item.id))
const unique = (items, field) => assert.equal(new Set(items.map(item => item[field])).size, items.length, 'Duplicate ' + field)
for (const items of [chapters, concepts, comparisons, exercises]) unique(items, 'id')
unique(chapters, 'order')
assert.equal(chapters.length, 20)
for (const chapter of chapters) {
  assert(chapter.topics.every(topic => topics[topic]))
  assert(chapter.bio && chapter.summary && chapter.logic)
  assert(concepts.some(item => item.chapter === chapter.id))
}
for (const { chapter, definition, plain, example, en, confusedWith, distinction } of concepts) {
  assert(chapterIds.has(chapter) && definition && plain && example && en)
  if (confusedWith) assert(conceptIds.has(confusedWith) && distinction)
}
for (const { from, to, topic, claim } of edges) assert(chapterIds.has(from) && chapterIds.has(to) && topics[topic] && claim)
for (const entry of comparisons) assert(entry.chapters.every(id => chapterIds.has(id)) && entry.answer && entry.example)
for (const entry of exercises) assert(entry.concepts.every(id => conceptIds.has(id)) && entry.answer && entry.logic)
console.log(`Validated ${chapters.length} chapters, ${concepts.length} concepts, ${edges.length} relations, ${comparisons.length} comparisons, ${exercises.length} authored exercises.`)
