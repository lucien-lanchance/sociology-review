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
const { threads, outlines, paths } = read('content/graph/course-map.json')
const pastExams = read('content/questions/past-exams.json')
const predictions = read('content/questions/exam-predictions.json')
const guides = read('content/chapter-guides.json')
const book = read('content/goffman-reading.json')
const chapterIds = new Set(chapters.map(item => item.id))
const conceptIds = new Set(concepts.map(item => item.id))
const unique = (items, field) => assert.equal(new Set(items.map(item => item[field])).size, items.length, 'Duplicate ' + field)
for (const items of [chapters, concepts, comparisons, exercises]) unique(items, 'id')
unique(chapters, 'order')
assert.equal(chapters.length, 20)
assert.deepEqual(Object.keys(guides).sort(), [...chapterIds].sort())
for (const [id, parts] of Object.entries(guides)) {
  assert(parts.length>=2, id)
  unique(parts, 'title')
  for (const part of parts) assert(part.title && part.explanation && part.example && part.distinction, id)
}
assert(book.edition && book.scene.length>=3 && book.response && book.followups.length && book.sources.every(source=>source.url.startsWith('https://')))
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
unique(threads, 'id')
unique(paths, 'id')
assert.deepEqual(threads.flatMap(thread => thread.chapters).sort(), [...chapterIds].sort())
assert.deepEqual(Object.keys(outlines).sort(), [...chapterIds].sort())
for (const [id, points] of Object.entries(outlines)) {
  assert(points.length >= 2, 'Missing outline branches for ' + id)
  for (const point of points) assert(point.title && point.claim && point.concepts.length)
  const chapterConcepts = concepts.filter(concept => concept.chapter === id).map(concept => concept.id)
  assert.deepEqual(points.flatMap(point => point.concepts).sort(), chapterConcepts.sort(), 'Outline concept coverage for ' + id)
}
for (const path of paths) {
  assert(path.steps.length >= 2 && comparisons.some(item => item.id === path.compare))
  unique(path.steps, 'chapter')
  path.steps.forEach((step, index) => {
    assert(concepts.some(concept => concept.id === step.concept && concept.chapter === step.chapter))
    assert(step.point && Boolean(step.via) === (index > 0))
  })
}
unique(pastExams, 'year')
const pastItems = pastExams.flatMap(exam=>exam.items)
const predictionItems = predictions.groups.flatMap(group=>group.items)
unique([...exercises, ...pastItems, ...predictionItems], 'id')
const hasAnswer = item => item.answer?.length && item.answer.every(paragraph=>paragraph.trim()) &&
  item.logic && item.concepts.length && item.concepts.every(id=>conceptIds.has(id))
for (const item of pastItems) {
  assert(item.title && item.prompt && item.number)
  assert(item.note ? !item.answer : hasAnswer(item), item.id)
}
for (const item of predictionItems) {
  assert(item.title && item.prompt && item.basis && hasAnswer(item), item.id)
  assert(item.references.length && item.references.every(id=>pastItems.some(past=>past.id===id)), item.id)
}
console.log(`Validated ${chapters.length} chapters, ${concepts.length} concepts, ${edges.length} relations, ${comparisons.length} comparisons, ${exercises.length} authored exercises.`)
console.log(`Course map covers ${threads.length} threads, ${Object.keys(outlines).length} outlines and ${paths.length} cross-chapter reading paths.`)
console.log(`Past exams include ${pastItems.filter(hasAnswer).length} model answers, ${pastItems.filter(item=>item.note).length} missing prompts and ${predictionItems.length} predictions.`)
console.log(`Detailed guides include ${Object.values(guides).flat().length} worked examples, plus the single-book guide.`)
