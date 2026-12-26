import { existsSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => {
  const publicBuild = mode === 'pages' || process.env.GITHUB_ACTIONS === 'true'
  const courseFile = new URL('./.local/course.json', import.meta.url)
  return {
    base: publicBuild ? '/sociology-review/' : '/',
    plugins: [{
      name: 'local-course-notes',
      resolveId(id) {
        if (id === 'virtual:course-notes') return '\0course-notes'
      },
      load(id) {
        if (id !== '\0course-notes') return
        const data = !publicBuild && existsSync(courseFile) ? readFileSync(courseFile, 'utf-8') : 'null'
        return 'export default ' + JSON.stringify(JSON.parse(data))
      },
    }],
  }
})