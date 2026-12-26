import { useEffect, useState } from 'react'
import { chapters, chapterById, conceptById, outlines, readingPaths, relationsFor, threads } from './data'

export const mapUrl = (chapter: string) => '/map/' + chapter
const threadUrl = (thread: string) => '#/map?thread=' + thread

function ReadingPaths() {
  return <section className="map-paths" aria-labelledby="map-paths-title">
    <h2 id="map-paths-title">跨章节串讲</h2>
    <p className="muted">按同一个问题读几章。每一步标出它是理论发展、批判还是横向比较。</p>
    {readingPaths.map(path => <details key={path.id}>
      <summary>{path.title}</summary>
      <ol className="map-path">
        {path.steps.map(step => <li key={step.chapter}>
          {step.via && <span className="map-via">{step.via}</span>}
          <a href={'#' + mapUrl(step.chapter)}>{chapterById[step.chapter].title}</a>
          <p>{step.point}</p>
          <a className="chip" href={'#/concept/' + step.concept}>{conceptById[step.concept].name}</a>
        </li>)}
      </ol>
      <a href={'#/compare/' + path.compare}>打开比较专题 ↗</a>
    </details>)}
  </section>
}

function OutlineCard({ id, selected, compact }: { id: string; selected: boolean; compact: boolean }) {
  const chapter = chapterById[id]
  const edges = relationsFor(id)
  return <article className="map-card" id={'outline-' + id} data-selected={selected} tabIndex={-1} aria-labelledby={'outline-title-' + id}>
    <div className="map-card-top">
      <span className="map-school">{chapter.school}</span>
      <a className="map-detail-link" href={'#/chapter/' + id} aria-label={chapter.title + '精讲'}>查看精讲 ↗</a>
    </div>
    <h3 id={'outline-title-' + id}>{chapter.title}</h3>
    <p className="map-question">{chapter.problem}</p>
    <p className="map-main-idea">{chapter.summary}</p>
    <ol className="map-points">
      {outlines[id].map(point => <li key={point.title}>
        <h4>{point.title}</h4>
        {!compact && <p>{point.claim}</p>}
        <div className="chips">{point.concepts.map(concept =>
          <a className="chip" key={concept} href={'#/concept/' + concept}>{conceptById[concept].name}</a>
        )}</div>
      </li>)}
    </ol>
    {edges.length>0 && <details className="map-relations" open={selected || undefined}>
      <summary>与其他章节的关系 <span className="muted">{edges.length}</span></summary>
      <ul>{edges.map(edge => {
        const outgoing = edge.from===id
        const other = outgoing ? edge.to : edge.from
        const label = edge.type==='发展' ? (outgoing ? '发展至' : '承接') :
          edge.type==='批判' ? (outgoing ? '批判' : '受到批判') : edge.type
        return <li key={edge.from + '-' + edge.to}>
          <span className="tag">{label}</span> <a href={'#' + mapUrl(other)}>{chapterById[other].title}</a>
          <p>{edge.claim}</p>
        </li>
      })}</ul>
    </details>}
  </article>
}

export function CourseMap({ chapter, thread }: { chapter?: string; thread?: string }) {
  const [compact, setCompact] = useState(false)
  const activeThread = threads.find(item => chapter ? item.chapters.includes(chapter) : item.id===thread)
  const visibleThreads = activeThread ? [activeThread] : threads
  useEffect(() => {
    if (!chapter) return
    const card = document.getElementById('outline-' + chapter)
    card?.focus({ preventScroll:true })
    card?.scrollIntoView({ block:'start' })
  }, [chapter])

  return <>
    <header className="page-title">
      <div className="eyebrow">全学期复习提纲</div>
      <h1>全课程知识图谱</h1>
      <p>按五条主线梳理全学期。每章从核心问题出发，展开基本观点、分论点和重要概念。</p>
    </header>
    <nav className="map-threads" aria-label="图谱主线">
      <a href="#/map" aria-current={activeThread ? undefined : 'page'}>全部主线</a>
      {threads.map(item => <a href={threadUrl(item.id)} key={item.id} aria-current={activeThread?.id===item.id ? 'page' : undefined}>{item.title}</a>)}
    </nav>
    {!activeThread && <ReadingPaths/>}
    <div className="map-toolbar">
      <span>{activeThread?.chapters.length ?? chapters.length} 个模块</span>
      <button type="button" aria-pressed={compact} onClick={()=>setCompact(!compact)}>只看提纲</button>
    </div>
    {visibleThreads.map(item => <section className="map-thread" key={item.id} aria-labelledby={'thread-' + item.id}>
      <header>
        <h2 id={'thread-' + item.id}>{item.title}</h2>
        <p>{item.question}</p>
        <div className="map-jumps">
          {item.chapters.map(id => <a key={id} href={'#' + mapUrl(id)} aria-current={chapter===id ? 'location' : undefined}>{chapterById[id].title}</a>)}
        </div>
      </header>
      <div className="map-card-grid">
        {item.chapters.map(id => <OutlineCard key={id} id={id} selected={id===chapter} compact={compact}/>)}
      </div>
    </section>)}
    {activeThread && <a href="#/map" className="button">← 返回全部主线与串讲</a>}
  </>
}
