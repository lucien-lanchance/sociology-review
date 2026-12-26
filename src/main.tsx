import { useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { CourseMap, mapUrl } from './CourseMap'
import book from '../content/goffman-reading.json'
import { chapters, chapterById, chapterGuides, concepts, conceptById, conceptsFor, conceptPeers, comparisons, relations, relationsFor, topics, course, questions, kinds, pastExams, pastExamItems, examPredictions, type Concept, type Chapter } from './data'
import './styles.css'

const nav = [
  ['/', '学期总览', '⌂'], ['/map', '全课程知识图谱', '⊞'], ['/flow', '理论脉络', '⌘'], ['/concepts', '概念词典', '▤'],
  ['/compare', '理论比较', '⇄'], ['/exam', '考试题库', '◇'], ['/past-exams', '往年题与预测', '▧'], ['/reading', '原著精读', '▤'], ['/cards', '背诵闪卡', '▱'],
]
const levels = ['未学习', '已阅读', '模糊', '已掌握'] as const
type Level = typeof levels[number]
type Study = { state: Record<string, Level>; stars: Record<string, boolean>; scores: Record<string, string> }
const key = 'sociology-review:v1'
const defaultStudy: Study = { state: {}, stars: {}, scores: {} }
const url = (path: string) => '#' + path
const chapterUrl = (id: string) => '/chapter/' + id
const conceptUrl = (id: string) => '/concept/' + id
const chapterName = (id: string) => chapterById[id]?.title ?? id
const guideSourceExceptions: Record<string,string> = {
  merton:'依据自学参考课件整理，中层理论部分为背景导读。',
  conflict:'依据自学参考课件整理。',
  giddens:'由大纲书目进入的自学导读。',
  eribon:'依据大纲书目和课堂简述整理，作品分析为背景导读。',
  elias:'依据当年课件整理。课堂布置为自学。',
  'bauman-liquid':'依据大纲与鲍曼导论整理，学期末专题为背景导读。',
}
const readRoute = () => window.location.hash.slice(1) || '/'
const loadStudy = (): Study => {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    if (!saved || typeof saved !== 'object') return defaultStudy
    return { state: saved.state ?? {}, stars: saved.stars ?? {}, scores: saved.scores ?? {} }
  } catch { return defaultStudy }
}
function Link({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  return <a href={url(to)} className={className}>{children}</a>
}
function Header({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <header className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</header>
}
function Tabs({ options, value, onChange }: { options: string[]; value: string; onChange: (s:string)=>void }) {
  return <div className="tabs" aria-label="显示方式">{options.map(option => <button key={option} onClick={() => onChange(option)} aria-pressed={option===value}>{option}</button>)}</div>
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="text-section"><h2>{title}</h2>{children}</section>
}
function TopicLinks({ list }: { list: number[] }) {
  return <div className="chips">{list.map(topic => <Link key={topic} className="chip" to={'/flow/' + topic}>{topics[topic]}</Link>)}</div>
}
function ConceptLinks({ ids }: { ids: string[] }) {
  return <div className="chips">{ids.map(id => <Link className="chip" key={id} to={conceptUrl(id)}>{conceptById[id]?.name}</Link>)}</div>
}
function Select({ label, value, choices, onChange }: { label: string; value: string; choices: [string,string][]; onChange: (s:string)=>void }) {
  return <label className="select-label">{label}<select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
    {choices.map(([id,title]) => <option value={id} key={id}>{title}</option>)}
  </select></label>
}
const allOption: [string,string] = ['', '全部']
const chapterChoices: [string,string][] = [allOption, ...chapters.map(chapter => [chapter.id, chapter.title] as [string,string])]
const topicChoices: [string,string][] = [allOption, ...topics.map((topic,i) => [String(i), topic] as [string,string])]
const optionsFor = (options: readonly string[]): [string,string][] => [allOption, ...options.map(option => [option,option] as [string,string])]
const authors = [...new Set(chapters.flatMap(chapter => chapter.author.split(' · ')))]
const schools = [...new Set(chapters.map(chapter => chapter.school))]

function Timeline({ list, summaries = false }: { list: Chapter[]; summaries?: boolean }) {
  return <div className="timeline">{list.map(chapter => <Link key={chapter.id} to={chapterUrl(chapter.id)} className="timeline-row">
    <time>{chapter.date}</time><div><strong>{chapter.title}</strong><small>{chapter.school}</small>
      {summaries && <span className="timeline-idea">{chapter.summary}</span>}
    </div>
    <span className="timeline-status">{course?.notes[chapter.id]?.status ?? chapter.author}</span><span className="arrow" aria-hidden="true">↗</span>
  </Link>)}</div>
}
function Home({ study }: { study: Study }) {
  const learned = concepts.filter(concept => study.state[concept.id] === '已掌握').length
  const weak = concepts.filter(concept => study.state[concept.id] === '模糊').length
  return <>
    <Header eyebrow="2026 秋季 · 期末复习" title="国社下 · 社会理论知识图谱" description="沿着课程顺序复习，也可以从一个问题出发，比较不同理论家的答案。" />
    <div className="overview">
      <div><strong>{chapters.length}</strong><span>课程模块</span></div>
      <div><strong>{concepts.length}</strong><span>核心与进阶概念</span></div>
      <div><strong>{learned}<small> / {concepts.length}</small></strong><span>已掌握概念</span><progress value={learned} max={concepts.length} aria-label="概念掌握进度"/></div>
      <Link to="/cards/weak"><strong>{weak}</strong><span>模糊概念 ↗</span></Link>
    </div>
    <Link className="map-entry" to="/map">
      <div><strong>全课程知识图谱</strong><span>从五条主线看各章的基本观点、分论点与概念，再沿跨章节串讲连接起来。</span></div>
      <span aria-hidden="true">↗</span>
    </Link>
    <div className="home-grid">
      <div><Section title="课程目录"><Timeline list={chapters}/></Section></div>
      <aside>
        <Section title="从问题进入">
          <p>从规范整合到互动生产，从行动到结构，再到权力、现代性与社会病理。</p>
          <TopicLinks list={topics.map((_,i)=>i)} />
        </Section>
        <Section title="复习入口">
          {nav.slice(1).map(([path,label]) => <Link className="side-link" to={path} key={path}>{label}<span>↗</span></Link>)}
        </Section>
        <Section title="资料覆盖">
          <p>{course ? '本地课程版。课件页码和转录行号在各章节列出。' : '公开复习版，提供一般社会理论导读。'}</p>
          {course && <Link to="/sources">查看覆盖与缺口 ↗</Link>}
        </Section>
      </aside>
    </div>
  </>
}
function References({ id, concept }: { id: string; concept?: string }) {
  const local = course
  const note = local?.notes[id]
  if (!local || !note) return <p>参考阅读见本章代表著作。案例为复习示例。</p>
  return <SourceRefs refs={concept ? local.conceptRefs?.[concept] ?? [] : note.refs} sources={local.sources}/>
}
function SourceRefs({ refs, sources }: { refs: string[]; sources: Record<string,string> }) {
  return <ul className="references">{refs.map(ref => {
    const [source, location] = ref.split(':')
    return <li key={ref}>{sources[source] ?? source} · {source.startsWith('T') ? '行' : 'PDF 页'} {location}</li>
  })}</ul>
}
function ChapterPage({ chapter }: { chapter: Chapter }) {
  const [mode,setMode] = useState('精讲')
  const local = course
  const note = local?.notes[chapter.id]
  const lecture = local?.lectureGuides?.[chapter.id]
  const list = conceptsFor(chapter.id)
  return <>
    <Header eyebrow={chapter.date + ' · ' + chapter.school} title={chapter.title} description={chapter.author + ' · ' + chapter.problem}/>
    <TopicLinks list={chapter.topics} />
    <Link className="map-back" to={mapUrl(chapter.id)}>查看本章知识提纲 ↗</Link>
    <Tabs options={['速记','精讲','考试']} value={mode} onChange={setMode}/>
    <p className="chapter-summary">{chapter.summary}</p>
    {mode==='精讲' && <>
      {chapter.id==='goffman' && <Link to="/reading" className="button">准备戈夫曼的原著精读 ↗</Link>}
      <Section title="把理论讲明白">
        <p className="muted">{guideSourceExceptions[chapter.id] ?? '对照本学期课件与课堂转录整理。'}下列案例为教学示例。</p>
        {chapterGuides[chapter.id].map(part=><article className="explain-part" key={part.title}>
          <h3>{part.title}</h3><p>{part.explanation}</p>
          <div className="explain-example"><strong>举个例子</strong><p>{part.example}</p></div>
          <p className="muted"><strong>理解时留意</strong> {part.distinction}</p>
        </article>)}
      </Section>
      {local && lecture && <Section title="课堂怎么讲">
        {lecture.map(part=><article className="reading-concept" key={part.title}>
          <h3>{part.title}</h3><p>{part.text}</p><SourceRefs refs={part.refs} sources={local.sources}/>
        </article>)}
      </Section>}
      <Section title="人物、思想背景与主要著作"><p>{chapter.bio}</p><p>{chapter.background}</p><p className="muted">{chapter.works}</p></Section>
      <Section title="理论框架"><p>{chapter.framework}</p><p>{chapter.logic}</p></Section>
      <Section title="核心概念">{list.map(concept=><article className="reading-concept" key={concept.id}><h3><Link to={conceptUrl(concept.id)}>{concept.name}</Link></h3><small>{concept.en}</small><p>{concept.definition}</p><p className="muted">例：{concept.example}</p></article>)}</Section>
      {note && <Section title="课程复习提要"><details><summary>展开方法论与答题反思</summary><p>{note.focus}</p><p>{note.reflection}</p></details></Section>}
      <Section title="贡献、边界与争议"><p>{chapter.critique}</p></Section>
    </>}
    {mode==='速记' && <Section title="从问题到概念"><p>{chapter.logic}</p><div className="quick-list">{list.map(concept=><p key={concept.id}><Link to={conceptUrl(concept.id)}>{concept.name}</Link> {concept.keywords}</p>)}</div></Section>}
    {mode==='考试' && <><Section title="简答框架"><p>{chapter.problem}</p><p>{chapter.framework}</p><p>{note?.reflection ?? chapter.critique}</p></Section>
      <Section title="名词解释">{list.map(concept=><article className="reading-concept" key={concept.id}><h3>{concept.name}</h3><p>{concept.definition}</p></article>)}</Section>
      <Link to="/exam" className="button primary">进入模拟题库</Link></>}
    <Section title="理论关联"><div className="edge-list">{relationsFor(chapter.id).map(edge => <div key={edge.from+edge.to}>
      <span className="tag">{edge.type}</span> <Link to={chapterUrl(edge.from===chapter.id ? edge.to : edge.from)}>{chapterName(edge.from===chapter.id ? edge.to : edge.from)}</Link>
      <p>{edge.claim}</p></div>)}</div></Section>
    <Section title="来源与覆盖"><p>{note?.status ?? '理论著作导读'}</p><References id={chapter.id}/></Section>
    <div className="pager">{chapters[chapter.order-2] && <Link to={chapterUrl(chapters[chapter.order-2].id)}>← {chapters[chapter.order-2].title}</Link>}{chapters[chapter.order] && <Link to={chapterUrl(chapters[chapter.order].id)}>{chapters[chapter.order].title} →</Link>}</div>
  </>
}

function Network({ edges, focus }: { edges: typeof relations; focus: string }) {
  const ids = new Set(edges.flatMap(edge => [edge.from,edge.to]))
  const nodes = chapters.filter(chapter=>ids.has(chapter.id))
  const width = 920, height = nodes.length <= 6 ? 310 : 510
  const ring = nodes.filter(node=>node.id!==focus)
  const positions = Object.fromEntries(ring.map((node,index)=>{
    const angle = -Math.PI/2 + index*2*Math.PI/ring.length
    return [node.id, { x: width/2 + 350*Math.cos(angle), y: height/2 + (height/2-42)*Math.sin(angle) }]
  }))
  if (focus && ids.has(focus)) positions[focus] = {x:width/2,y:height/2}
  return <div className="network" tabIndex={0} aria-label="可横向滚动的章节关系图">
    <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="章节关系网络">
      <defs><marker id="edge-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker></defs>
      {edges.map(edge=>{
        const from=positions[edge.from], to=positions[edge.to]
        const dx=to.x-from.x, dy=to.y-from.y
        const pad=Math.min(.45, 1/Math.max(Math.abs(dx)/65, Math.abs(dy)/16))
        const directional=edge.type==='发展'||edge.type==='批判'
        return <line key={edge.from+edge.to} x1={from.x+dx*pad} y1={from.y+dy*pad} x2={to.x-dx*pad} y2={to.y-dy*pad}
          className={directional ? 'directional' : 'comparison-edge'} markerEnd={directional ? 'url(#edge-arrow)' : undefined}><title>{edge.type} · {edge.claim}</title></line>
      })}
      {nodes.map(node=>{
        const {x,y}=positions[node.id]
        const label=node.title.length>10 ? node.title.slice(0,9)+'…' : node.title
        return <a key={node.id} href={url(chapterUrl(node.id))} aria-label={node.title}><title>{node.title} · {node.summary}</title>
          <rect x={x-64} y={y-15} width="128" height="30" rx="6"/><text x={x} y={y} dominantBaseline="central" textAnchor="middle">{label}</text>
        </a>
      })}
    </svg>
  </div>
}

function Flow({ preselected }: { preselected?: string }) {
  const [mode,setMode] = useState(preselected===undefined ? '课程时间线' : '理论图谱')
  const [topic,setTopic] = useState(preselected ?? '')
  const [focus,setFocus] = useState('')
  const [relationType,setRelationType] = useState('')
  const edges = relations.filter(edge => (!topic || edge.topic===Number(topic)) && (!focus || edge.from===focus || edge.to===focus) && (!relationType || edge.type===relationType))
  return <>
    <Header eyebrow="全学期脉络" title="理论脉络" description="按大纲阅读，或按理论问题查看继承、批判与教学比较。" />
    <Link to={focus ? mapUrl(focus) : '/map'} className="button">{focus ? '查看本章观点与概念 ↗' : '查看全课程知识图谱 ↗'}</Link>
    <Tabs options={['课程时间线','理论图谱']} value={mode} onChange={setMode}/>
    <div className="filters"><Select label="主题" value={topic} choices={topicChoices} onChange={setTopic}/>
      {mode==='理论图谱' && <><Select label="聚焦章节" value={focus} choices={chapterChoices} onChange={setFocus}/><Select label="关系类型" value={relationType} choices={optionsFor([...new Set(relations.map(edge=>edge.type))])} onChange={setRelationType}/></>}
    </div>
    {mode==='课程时间线' ? <Timeline summaries list={chapters.filter(chapter => !topic || chapter.topics.includes(Number(topic)))}/> :
      <><p className="muted">发展箭头由较早理论指向发展者；批判箭头由批判者指向批判对象。双向连接表示横向比较或共同对话资源。</p>
      {focus && <p className="chapter-summary">{chapterById[focus].summary}</p>}
      {edges.length===0 && <p className="empty">当前筛选没有理论关系。</p>}
      {edges.length>0 && <Network edges={edges} focus={focus}/>}
      <div className="graph">{edges.map(edge => <article className="graph-edge" key={edge.from+edge.to}>
        <div className="graph-row">
          <Link to={chapterUrl(edge.from)}>{chapterName(edge.from)}</Link>
          <div className="connector"><span>{edge.type}</span><b aria-hidden="true">{edge.type==='批判' ? '⟶' : edge.type==='发展' ? '⟶' : '⟷'}</b></div>
          <Link to={chapterUrl(edge.to)}>{chapterName(edge.to)}</Link>
        </div>
        <p>{edge.claim}</p><ConceptLinks ids={[conceptsFor(edge.from)[0].id,conceptsFor(edge.to)[0].id]}/><Link className="graph-topic" to={'/flow/'+edge.topic}>{topics[edge.topic]}</Link>
      </article>)}</div></>}
  </>
}

type Filters = { chapter: string; author: string; topic: string; school: string; priority: string }
const emptyFilters: Filters = { chapter:'', author:'', topic:'', school:'', priority:'' }
function matches(concept: Concept, filter: Filters) {
  const chapter = chapterById[concept.chapter]
  return (!filter.chapter || chapter.id===filter.chapter) && (!filter.author || chapter.author.split(' · ').includes(filter.author))
    && (!filter.topic || chapter.topics.includes(Number(filter.topic))) && (!filter.school || chapter.school===filter.school)
    && (!filter.priority || concept.priority===filter.priority)
}
function ConceptFilters({ filter, setFilter, cards = false }: { filter: Filters; setFilter: (f:Filters)=>void; cards?: boolean }) {
  return <div className="filters">
    <Select label="章节" value={filter.chapter} choices={chapterChoices} onChange={chapter=>setFilter({...filter,chapter})}/>
    <Select label="理论家" value={filter.author} choices={optionsFor(authors)} onChange={author=>setFilter({...filter,author})}/>
    <Select label="主题" value={filter.topic} choices={topicChoices} onChange={topic=>setFilter({...filter,topic})}/>
    {!cards && <><Select label="学派" value={filter.school} choices={optionsFor(schools)} onChange={school=>setFilter({...filter,school})}/>
    <Select label="优先级" value={filter.priority} choices={optionsFor(['核心','进阶'])} onChange={priority=>setFilter({...filter,priority})}/></>}
  </div>
}
type StudyProps = { study: Study; save: (value:Study | ((old:Study)=>Study))=>void }
function Star({ id, study, save }: StudyProps & { id: string }) {
  return <button aria-pressed={Boolean(study.stars[id])} onClick={() => save(old => ({...old,stars:{...old.stars,[id]:!old.stars[id]}}))}>{study.stars[id] ? '★ 已收藏' : '☆ 收藏'}</button>
}
function LevelButtons({ id, study, save }: StudyProps & { id: string }) {
  return <Tabs options={[...levels]} value={study.state[id] ?? levels[0]} onChange={level => save(old => ({...old,state:{...old.state,[id]:level as Level}}))}/>
}
function Glossary({ study, save }: StudyProps) {
  const [filter,setFilter] = useState(emptyFilters)
  const [query,setQuery] = useState('')
  const list = concepts.filter(concept => matches(concept,filter) && includes(query,[concept.name,concept.en,concept.definition,concept.plain,concept.example,concept.keywords,chapterName(concept.chapter)]))
  return <>
    <Header eyebrow="检索与复习" title="概念词典" description="优先级依据理论位置及课件篇幅整理。"/>
    <label className="search-label">词典搜索<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="概念名、英文或定义"/></label>
    <ConceptFilters filter={filter} setFilter={setFilter}/>
    <p className="muted" aria-live="polite">{list.length} 个概念</p>
    <div className="concept-grid">{list.map(concept => <article className="concept-card" key={concept.id}>
      <div className="card-meta"><span>{chapterName(concept.chapter)}</span><span>{concept.priority} · {study.state[concept.id] ?? levels[0]}</span></div>
      <h2><Link to={conceptUrl(concept.id)}>{concept.name}</Link></h2><small>{concept.en}</small>
      <p>{concept.definition}</p><Star id={concept.id} study={study} save={save}/>
    </article>)}</div>
    {list.length===0 && <p className="empty">没有符合条件的概念。</p>}
  </>
}
function ConceptPage({ concept, study, save }: StudyProps & { concept: Concept }) {
  const chapter = chapterById[concept.chapter]
  const peers = conceptPeers(concept)
  return <>
    <Header eyebrow={concept.priority + ' · ' + chapter.school} title={concept.name} description={concept.en}/>
    <Link to={chapterUrl(chapter.id)}>{chapter.title} ↗</Link><TopicLinks list={chapter.topics}/>
    <Section title="学术定义"><p>{concept.definition}</p></Section>
    <Section title="怎么理解"><p>{concept.plain}</p><p>例：{concept.example}</p><p className="muted">速记 · {concept.keywords}</p></Section>
    <Section title="关联与辨析">{concept.confusedWith && <div className="reading-concept">
      <Link to={conceptUrl(concept.confusedWith)}>辨析 · {conceptById[concept.confusedWith].name}</Link><p>{concept.distinction}</p>
    </div>}{peers.filter(item=>item.id!==concept.confusedWith).map(item=><div className="reading-concept" key={item.id}><Link to={conceptUrl(item.id)}>{item.name}</Link><p>{item.definition}</p></div>)}
      <div className="chips">{relationsFor(chapter.id).map(edge => {
        const id=edge.from===chapter.id ? edge.to : edge.from
        return <Link key={edge.from+edge.to} className="chip" to={chapterUrl(id)}>{chapterName(id)}</Link>
      })}</div>
    </Section>
    <Section title="复习状态"><LevelButtons id={concept.id} study={study} save={save}/><Star id={concept.id} study={study} save={save}/></Section>
    <Section title="参考来源">{course && !course.conceptRefs?.[concept.id]
      ? <p>背景导读或待补充独立定位。<Link to={chapterUrl(chapter.id)}> 查看章节来源 ↗</Link></p>
      : <References id={chapter.id} concept={concept.id}/>}</Section>
  </>
}

function Compare({ selected }: { selected?: string }) {
  const item = comparisons.find(entry=>entry.id===selected)
  const title = (entry: typeof comparisons[number]) => ('title' in entry && entry.title) || entry.chapters.map(chapterName).join(' × ')
  if (!item) return <><Header eyebrow="跨章节阅读" title="理论比较" description="从共同问题出发，比较不同机制及其适用条件。"/>
    <div className="concept-grid">{comparisons.map(entry=><article className="concept-card" key={entry.id}><small>{topics[entry.topic]}</small><h2><Link to={'/compare/'+entry.id}>{title(entry)}</Link></h2><p>{entry.problem}</p></article>)}</div></>
  return <><Link to="/compare">← 理论比较目录</Link><Header eyebrow={topics[item.topic]} title={title(item)} description={item.problem}/>
    <Section title="解释机制"><div className="compare-grid"><article><h3>{item.chapters.length===1 ? '科塞' : chapterName(item.chapters[0])}</h3><p>{item.left}</p></article><article><h3>{item.chapters.length===1 ? '达伦多夫' : chapterName(item.chapters[1])}</h3><p>{item.right}</p></article></div></Section>
    <Section title="案例"><p>{item.example}</p></Section><Section title="评价"><p>{item.evaluation}</p></Section>
    <Section title="综合论述答题框架"><p>{item.answer}</p></Section>
    <Section title="关联章节与来源">{item.chapters.map(id=><details key={id}><summary>{chapterName(id)}</summary><References id={id}/><Link to={chapterUrl(id)}>阅读章节 ↗</Link><ConceptLinks ids={conceptsFor(id).slice(0,3).map(concept=>concept.id)}/></details>)}</Section>
  </>
}
function Exam({ study, save }: StudyProps) {
  const [kind,setKind] = useState(kinds[0])
  const [ch,setCh] = useState('')
  const [favorites,setFavorites] = useState(false)
  const list = questions.filter(q=>q.kind===kind && (!favorites || study.stars[q.id]) && (!ch || q.concepts.some(id=>conceptById[id]?.chapter===ch)))
  return <>
    <Header eyebrow="检验掌握程度" title="考试题库" description={course?.exam ?? '包括名词解释、简答、论述和材料分析。所有题目均为模拟练习。'}/>
    <Link to="/past-exams" className="button">查看往年题与 2026 预测 ↗</Link>
    {' '}<Link to="/reading" className="button">准备单本文献精读 ↗</Link>
    <Tabs options={kinds} value={kind} onChange={setKind}/>
    <div className="filters"><Select label="章节" value={ch} choices={chapterChoices} onChange={setCh}/><label className="check"><input type="checkbox" checked={favorites} onChange={event=>setFavorites(event.target.checked)}/>只看收藏</label></div>
    <div className="question-list">{list.map(q=><article key={q.id}>
      <div className="card-meta"><span>模拟练习 · {q.kind}</span><Star id={q.id} study={study} save={save}/></div>
      <h2>{q.prompt}</h2>
      <details><summary>展开参考答案</summary>{q.answer.split('\n').map((line,i)=><p key={i}>{line}</p>)}<h3>答题逻辑</h3><p>{q.logic}</p><ConceptLinks ids={q.concepts}/>
        <AnswerAssessment id={q.id} study={study} save={save}/>
      </details>
    </article>)}</div>
    {list.length===0 && <p className="empty">当前没有符合条件的练习。</p>}
  </>
}

const assessmentChoices: [string,string][] = [['','未评估'], ...['需重做','部分掌握','可独立作答'].map(value=>[value,value] as [string,string])]
function AnswerAssessment({ id, study, save }: StudyProps & { id: string }) {
  return <Select label="自我评估" value={study.scores[id] ?? ''} choices={assessmentChoices}
    onChange={value=>save(old=>({...old,scores:{...old.scores,[id]:value}}))}/>
}

function WrittenReview({ id, title, label, prompt, answer, logic, concepts, study, save, evidence }: StudyProps & {
  id: string; title: string; label: string; prompt: string; answer: string[]; logic: string; concepts: string[]; evidence?: ReactNode
}) {
  return <article id={'exam-' + id} className="past-question" tabIndex={-1}>
    <div className="card-meta"><span>{label}</span><Star id={id} study={study} save={save}/></div>
    <h2>{title}</h2><p>{prompt}</p>
    {evidence}
    <details><summary>展开参考答案</summary>
      {answer.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
      <h3>答题思路</h3><p>{logic}</p><ConceptLinks ids={concepts}/>
      <AnswerAssessment id={id} study={study} save={save}/>
    </details>
  </article>
}

function PastExams({ year, focus, study, save }: StudyProps & { year: string; focus?: string }) {
  const selected = pastExams.find(exam=>exam.year===year)
  const [favorites,setFavorites] = useState(false)
  useEffect(()=>{
    if (!focus) return
    const item = document.getElementById('exam-' + focus)
    item?.focus({preventScroll:true})
    item?.scrollIntoView({block:'start'})
  },[focus])
  const keep = (id: string) => !favorites || study.stars[id]
  const visible = selected?.items.filter(item=>keep(item.id))
  const visibleGroups = examPredictions.groups.map(group=>({...group,items:group.items.filter(item=>keep(item.id))}))
  return <>
    <Header eyebrow="期末整卷复习" title="往年题与预测" description="按年份练往年题。参考答案为原创示范，题意按现有材料整理。"/>
    <nav className="past-tabs" aria-label="试题年份">
      {pastExams.map(exam=><a key={exam.year} href={url('/past-exams/' + exam.year)} aria-current={year===exam.year?'page':undefined}>{exam.title}</a>)}
      <a href={url('/past-exams/' + examPredictions.year)} aria-current={year===examPredictions.year?'page':undefined}>2026 猜题</a>
    </nav>
    {selected ? <div className="past-source"><strong>{selected.title}</strong><p>{selected.source}</p><p>{selected.format}</p></div> :
      <div className="past-source"><strong>2026 年猜题依据</strong><ul>{examPredictions.rules.map(rule=><li key={rule}>{rule}</li>)}</ul>
        <Link to="/reading">单本文献精读速通 ↗</Link></div>}
    <label className="check"><input type="checkbox" checked={favorites} onChange={event=>setFavorites(event.target.checked)}/>只看收藏</label>
    {selected ? <div className="question-list">{visible?.map(item=>{
      const label = item.number + (item.points ? ' · ' + item.points + ' 分' : '')
      return 'note' in item
        ? <article key={item.id} id={'exam-' + item.id} className="past-question" tabIndex={-1}>
            <div className="card-meta">{label} · 题面缺失</div><h2>{item.title}</h2><p>{item.prompt}</p><p className="muted">{item.note}</p>
          </article>
        : <WrittenReview key={item.id} {...item} label={label} study={study} save={save}/>
    })}</div> : visibleGroups.filter(group=>group.items.length).map(group=><Section key={group.label} title={group.label}>
      <p className="muted">{group.description}</p>
      <div className="question-list">{group.items.map(item=><WrittenReview key={item.id} {...item} label="2026 · 模拟预测"
        study={study} save={save} evidence={<div className="prediction-evidence">
          <p><strong>推断依据</strong> {item.basis}</p>
          <div className="chips">{item.references.map(id=>{
            const past = pastExamItems[id]
            return <Link key={id} className="chip" to={'/past-exams/' + past.year + '?q=' + id}>{past.year} · {past.number}</Link>
          })}</div>
        </div>}/>
      )}</div>
    </Section>)}
    {(selected ? !visible?.length : !visibleGroups.some(group=>group.items.length)) && <p className="empty">当前没有收藏的题目。</p>}
  </>
}

function BookReading() {
  return <>
    <Header eyebrow="单本文献精读 · 考前速通" title={book.title} description={book.edition}/>
    <p>{book.why}</p>
    <p className="chapter-summary">{book.thesis}</p>
    <Section title="跟着旅馆案例读">
      {book.scene.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
    </Section>
    <Section title="四个概念怎样扣在一起">
      <dl className="book-terms">{book.terms.map(item=><div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>)}</dl>
      <Link to="/chapter/goffman">戈夫曼章节精讲 ↗</Link>
    </Section>
    <Section title="考场怎么说">
      <p className="muted">按书名、作者、版本、一个书中细节、一点感想来组织。往年考法来自转述，今年形式以课程通知为准。</p>
      <p className="chapter-summary">{book.response}</p>
      {book.followups.map(item=><details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}
    </Section>
    <Section title="最后十分钟">
      <ol>{book.study.map(step=><li key={step}>{step}</li>)}</ol>
    </Section>
    <Section title="版本与案例来源">
      <ul className="references">{book.sources.map(item=><li key={item.url}><a href={item.url}>{item.label}</a></li>)}</ul>
    </Section>
  </>
}

function Cards({ study, save, initial }: StudyProps & { initial?: string }) {
  const [filter,setFilter] = useState(emptyFilters)
  const [mode,setMode] = useState(initial==='weak' ? '模糊' : '全部')
  const [active,setActive] = useState('')
  const [flipped,setFlipped] = useState(false)
  const list = concepts.filter(concept=>matches(concept,filter) && (mode==='全部' || (mode==='未掌握' && study.state[concept.id]!=='已掌握') || (mode==='模糊' && study.state[concept.id]==='模糊') || (mode==='收藏' && study.stars[concept.id])))
  const index = Math.max(0,list.findIndex(concept=>concept.id===active))
  const card = list[index]
  const move = (i:number) => { setFlipped(false); setActive(list[i]?.id ?? '') }
  return <>
    <Header eyebrow="主动回忆" title="背诵闪卡" description="先回忆定义，再翻卡核对。掌握状态保存在当前浏览器。"/>
    <Tabs options={['全部','未掌握','模糊','收藏']} value={mode} onChange={value=>{setMode(value);move(-1)}}/>
    <ConceptFilters filter={filter} setFilter={value=>{setFilter(value);move(-1)}} cards/>
    {card ? <>
      <div className="card-controls"><span>{index+1} / {list.length}</span><button onClick={()=>move(list.length<2 ? 0 : (index+1+Math.floor(Math.random()*(list.length-1)))%list.length)}>随机抽取</button></div>
      <button className="flash" onClick={()=>setFlipped(!flipped)} aria-pressed={flipped}>
        <small>{chapterName(card.chapter)}</small><strong>{card.name}</strong>
        {flipped ? <><span>{card.definition}</span><span className="muted">{card.keywords}</span></> : <span>{card.en}</span>}
        <small>{flipped ? '翻回正面' : '点击翻面'}</small>
      </button>
      <div className="card-controls"><button onClick={()=>move((index+list.length-1)%list.length)}>← 上一张</button><Link to={conceptUrl(card.id)}>打开概念 ↗</Link><button onClick={()=>move((index+1)%list.length)}>下一张 →</button></div>
      <div className="study-controls"><LevelButtons id={card.id} study={study} save={value=>{
        setFlipped(false);save(value)
        if (mode==='模糊' || mode==='未掌握') setActive(list[(index+1)%list.length]?.id ?? '')
      }}/><Star id={card.id} study={study} save={value=>{if(mode==='收藏')move(-1);save(value)}}/></div>
    </> : <p className="empty">当前没有符合条件的闪卡。</p>}
  </>
}
function Sources() {
  return <><Header eyebrow="本地课程版" title="资料覆盖"/>
    {course ? <><p>{course.uncertain}</p><p>未找到吉登斯独立课件或转录、埃里蓬专题资料、常人方法学完整讲稿、期末鲍曼独立课件或转录及 2018 年旧笔记。埃利亚斯可根据课件自学。</p><Timeline list={chapters}/>
      <Section title="文件清单"><ul className="references">{Object.entries(course.sources).map(([id,file])=><li key={id}>{id} · {file}</li>)}</ul></Section></>
      : <p>公开版的参考著作随章节列出。</p>}</>
}
type SearchResult = { to:string; title:string; meta:string; terms:string[] }
const searchIndex: SearchResult[] = [
  {to:'/past-exams',title:'往年题与预测',meta:'期末整卷复习',terms:['真题','2015','2023','参考答案','十五讲','历年试题']},
  {to:'/past-exams/2026',title:'2026 猜题',meta:'模拟预测',terms:['大纲','AI 语料','单本文献精读','理论对话']},
  {to:'/reading',title:'原著精读 · 日常生活中的自我呈现',meta:'戈夫曼 · 单本文献速通',terms:['前台','后台','剧班','印象管理','出版社','读书感想']},
  {to:'/map',title:'全课程知识图谱',meta:'全学期复习提纲',terms:['总体性','章节概括','基本观点','分论点','跨章节串讲']},
  ...chapters.map(ch=>({to:chapterUrl(ch.id),title:ch.title,meta:'章节 · '+ch.author,terms:[ch.school,ch.works,ch.problem,ch.bio,ch.background,ch.summary,ch.framework,ch.logic,ch.critique,...chapterGuides[ch.id].flatMap(part=>[part.title,part.explanation]),...(course?.lectureGuides?.[ch.id]?.map(part=>part.text) ?? [])]})),
  ...concepts.map(c=>({to:conceptUrl(c.id),title:c.name,meta:'概念 · '+c.en,terms:[c.definition,c.plain,c.example,c.keywords,c.distinction ?? '',chapterName(c.chapter)]})),
  ...topics.map((topic,i)=>({to:'/flow/'+i,title:topic,meta:'主题',terms:[]})),
  ...comparisons.map(c=>({to:'/compare/'+c.id,title:('title' in c && c.title) || c.chapters.map(chapterName).join(' × '),meta:'理论比较',terms:[c.problem,c.left,c.right,c.example]})),
]
function includes(query:string, terms:string[]) {
  const text=terms.join(' ').normalize('NFKC').toLowerCase()
  return query.toLowerCase().normalize('NFKC').trim().split(/\s+/).every(word=>text.includes(word))
}
function Search({ query }: { query:string }) {
  const list = query.trim() ? searchIndex.filter(result=>includes(query,[result.title])).concat(searchIndex.filter(result=>!includes(query,[result.title]) && includes(query,[result.meta,...result.terms]))) : []
  return <><Header eyebrow="全站检索" title="搜索" description={query ? `“${query}” · ${list.length} 条结果` : '输入理论家、概念、英文术语或关键词。'}/>
    {list.map(result=><Link className="search-result" key={result.to} to={result.to}><strong>{result.title}</strong><span>{result.meta}</span></Link>)}
    {query && list.length===0 && <p className="empty">没有找到相关结果。</p>}
  </>
}
function App() {
  const [path,setPath] = useState(readRoute)
  const [study,save] = useState(loadStudy)
  const [query,setQuery] = useState('')
  const [menu,setMenu] = useState(false)
  const [storageError,setStorageError] = useState(false)
  const [dark,setDark] = useState(()=>{try {return localStorage.getItem(key+':theme')==='dark'} catch{return false}})
  useEffect(()=>{
    function onHash() {setPath(readRoute());setMenu(false);window.scrollTo(0,0)}
    window.addEventListener('hashchange',onHash)
    return ()=>window.removeEventListener('hashchange',onHash)
  },[])
  useEffect(()=>{try {localStorage.setItem(key,JSON.stringify(study))} catch {setStorageError(true)}},[study])
  useEffect(()=>{
    document.documentElement.dataset.theme=dark ? 'dark' : 'light'
    try {localStorage.setItem(key+':theme',dark ? 'dark' : 'light')} catch {setStorageError(true)}
  },[dark])
  const [routePart,params] = path.split('?')
  const [,route,id] = routePart.split('/')
  const props={study,save}
  const chapter=chapterById[id], concept=conceptById[id]
  let page:ReactNode
  switch(route) {
    case '': page=<Home study={study}/>;break
    case 'chapter': page=chapter && <ChapterPage key={id} chapter={chapter}/>;break
    case 'map': page=(!id || chapter) && <CourseMap chapter={id} thread={new URLSearchParams(params).get('thread') ?? undefined}/>;break
    case 'flow': page=<Flow key={path} preselected={id}/>;break
    case 'concepts': page=<Glossary {...props}/>;break
    case 'concept': page=concept && <ConceptPage concept={concept} {...props}/>;break
    case 'compare': page=<Compare selected={id}/>;break
    case 'exam': page=<Exam {...props}/>;break
    case 'reading': page=<BookReading/>;break
    case 'past-exams': {
      const year = id ?? pastExams.at(-1)!.year
      if (pastExams.some(exam=>exam.year===year) || year===examPredictions.year) {
        page=<PastExams key={year} year={year} focus={new URLSearchParams(params).get('q') ?? undefined} {...props}/>
      }
      break
    }
    case 'cards': page=<Cards key={path} initial={id} {...props}/>;break
    case 'search': page=<Search query={new URLSearchParams(params).get('q') ?? ''}/>;break
    case 'sources': page=<Sources/>;break
  }
  return <div className="layout">
    <aside className={'sidebar'+(menu?' open':'')}>
      <Link className="brand" to="/"><span className="brand-symbol" aria-hidden="true">国</span><span><strong>国社下</strong><small>社会理论知识图谱</small></span></Link>
      <nav aria-label="复习模块">{nav.map(([to,label,icon])=><a href={url(to)} key={to} aria-current={routePart===to || (to!=='/' && routePart.startsWith(to+'/')) ? 'page' : undefined}><span aria-hidden="true">{icon}</span>{label}</a>)}</nav>
      <nav className="side-chapters" aria-label="课程章节"><h2>学期章节</h2>{chapters.map(ch=><a href={url(chapterUrl(ch.id))} key={ch.id} aria-current={id===ch.id && route==='chapter' ? 'page':undefined}>{ch.title}</a>)}</nav>
    </aside>
    <div className="main">
      <div className="topbar">
        <button className="mobile-menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'关闭目录':'课程目录'}</button>
        <form role="search" onSubmit={event=>{event.preventDefault();location.hash='/search?'+new URLSearchParams({q:query.trim()});setMenu(false)}}>
          <span aria-hidden="true">⌕</span><input type="search" aria-label="全站搜索" value={query} onChange={event=>setQuery(event.target.value)} placeholder="搜索理论家、概念或关键词"/><button type="submit">搜索</button>
        </form>
        <button className="theme" onClick={()=>setDark(!dark)} aria-label={dark?'切换到亮色':'切换到深色'} title={dark?'切换到亮色':'切换到深色'}>{dark?'☀':'◔'}</button>
      </div>
      <main>
        {storageError && <p role="status" className="empty">浏览器存储不可用，复习状态仅在当前页面有效。</p>}
        {page || <><Header eyebrow="页面不存在" title="找不到这一页"/><Link to="/">回到学期总览</Link></>}
      </main>
      <footer>国社下 · 社会理论知识图谱 <span>{course ? '本地课程版' : '公开复习版'}</span></footer>
    </div>
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
