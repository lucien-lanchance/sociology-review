import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter(item => item.isFile())
assert(files.some(item => item.name === 'index.html'))
for (const item of files) {
  assert(/\.(html|js|css)$/.test(item.name), 'Unexpected build file: ' + item.name)
  const content = readFileSync(join(item.parentPath, item.name), 'utf8')
  assert(!/录音稿|课件＋转录|Foucault文字稿|教学大纲--北大|往年考试题15秋|国社下 李康 2023年秋 期末|追查解释时为什么总碰到下一层背景|stu\.pku\.edu\.cn/.test(content), 'Course source in ' + item.name)
}
assert(readFileSync('dist/index.html', 'utf8').includes('/sociology-review/assets/'))
console.log('Pages artifact passed path and classroom-material checks.')
