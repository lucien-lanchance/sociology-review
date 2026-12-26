import courseNotes from 'virtual:course-notes'
import topics from '../content/graph/topics.json'
import relations from '../content/graph/relations.json'
import comparisons from '../content/comparisons/comparisons.json'
import exercises from '../content/questions/exercises.json'
import courseMap from '../content/graph/course-map.json'
import pastExamData from '../content/questions/past-exams.json'
import examPredictions from '../content/questions/exam-predictions.json'
import chapterGuideData from '../content/chapter-guides.json'

export interface Chapter {
  id: string; order: number; title: string; author: string; date: string; school: string
  works: string; problem: string; background: string; framework: string; critique: string; topics: number[]
  bio: string; summary: string; logic: string
}
export interface Concept {
  id: string; chapter: string; name: string; en: string; definition: string
  example: string; keywords: string; priority: string
  plain: string; confusedWith?: string; distinction?: string
}
interface Note { status: string; refs: string[]; focus: string; reflection: string }
interface LectureGuide { title: string; text: string; refs: string[] }
interface Course { sources: Record<string, string>; notes: Record<string, Note>; conceptRefs: Record<string, string[]>; exam: string; uncertain: string; lectureGuides?: Record<string, LectureGuide[]> }
interface ChapterGuide { title: string; explanation: string; example: string; distinction: string }
export const chapterGuides: Record<string, ChapterGuide[]> = chapterGuideData
export const course = courseNotes as Course | null
export const chapters = Object.values(import.meta.glob<Chapter>('../content/chapters/*.json', { eager: true, import: 'default' })).sort((a,b) => a.order-b.order)
export const concepts = Object.values(import.meta.glob<Concept[]>('../content/concepts/*.json', { eager: true, import: 'default' })).flat()
export const chapterById = Object.fromEntries(chapters.map(chapter => [chapter.id, chapter]))
export const conceptById = Object.fromEntries(concepts.map(concept => [concept.id, concept]))
export const conceptsFor = (id: string) => concepts.filter(concept => concept.chapter === id)
export const relationsFor = (id: string) => relations.filter(edge => edge.from === id || edge.to === id)
export const conceptPeers = (concept: Concept) => conceptsFor(concept.chapter).filter(item => item.id !== concept.id)
interface OutlinePoint { title: string; claim: string; concepts: string[] }
export const outlines: Record<string, OutlinePoint[]> = courseMap.outlines
export const { threads, paths: readingPaths } = courseMap
export { topics, relations, comparisons }

interface WrittenAnswer { answer: string[]; logic: string; concepts: string[] }
interface PastItemBase { id: string; number: string; title: string; prompt: string; points?: number }
type PastItem = PastItemBase & (WrittenAnswer | { note: string })
interface PastExam { year: string; title: string; source: string; format: string; items: PastItem[] }
export const pastExams: PastExam[] = pastExamData
export const pastExamItems = Object.fromEntries(pastExams.flatMap(exam =>
  exam.items.map(item => [item.id, { year: exam.year, number: item.number, title: item.title }])
))
export { examPredictions }

export const kinds = ['名词解释', '简答题', '综合论述题', '材料分析题']
export interface Question {
  id: string; kind: string; prompt: string; answer: string; logic: string; concepts: string[]
}
export const questions: Question[] = [
  ...exercises,
  ...chapters.map(chapter => ({
    id: 'short-' + chapter.id, kind: kinds[1], prompt: chapter.problem,
    answer: chapter.framework, logic: '先界定解释对象，再给出机制与相关概念，最后说明边界。' + chapter.critique,
    concepts: conceptsFor(chapter.id).slice(0, 3).map(concept => concept.id),
  })),
  ...comparisons.map(item => ({
    id: 'essay-' + item.id, kind: kinds[2], prompt: '从不同理论角度讨论：' + item.problem,
    answer: [item.left, item.right, item.example, item.evaluation].join('\n'), logic: item.answer,
    concepts: item.chapters.flatMap(id => conceptsFor(id).slice(0, 2).map(concept => concept.id)),
  })),
  ...concepts.map(concept => ({
    id: 'define-' + concept.id, kind: kinds[0], prompt: '解释「' + concept.name + '」。',
    answer: concept.definition + '\n例：' + concept.example, logic: '先给出学派或理论背景，再用关键词展开定义。' + concept.keywords + '。',
    concepts: [concept.id],
  })),
]
