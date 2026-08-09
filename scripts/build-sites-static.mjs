import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDir = path.join(rootDir, 'dist')
const clientDir = path.join(distDir, 'client')
const serverDir = path.join(distDir, 'server')
const stagingDir = path.join(distDir, '.sites-client')

const entries = await readdir(distDir)

if (!entries.includes('index.html')) {
  throw new Error('缺少 dist/index.html，请先完成 Vite 构建。')
}

await rm(stagingDir, { recursive: true, force: true })
await mkdir(stagingDir, { recursive: true })

for (const entry of entries) {
  await rename(path.join(distDir, entry), path.join(stagingDir, entry))
}

await rename(stagingDir, clientDir)
await mkdir(serverDir, { recursive: true })

await writeFile(
  path.join(serverDir, 'index.js'),
  `export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request)

    if (response.status !== 404) {
      return response
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return response
    }

    const accept = request.headers.get('Accept') ?? ''

    if (!accept.includes('text/html')) {
      return response
    }

    // 前端路由直接访问时回退到入口页，由 React 接管后续渲染。
    const url = new URL(request.url)
    url.pathname = '/index.html'
    url.search = ''

    return env.ASSETS.fetch(new Request(url, request))
  },
}
`,
)

await writeFile(
  path.join(serverDir, 'wrangler.json'),
  JSON.stringify(
    {
      name: 'little-artist',
      main: 'index.js',
      compatibility_date: '2026-05-15',
      rules: [{ type: 'ESModule', globs: ['**/*.js', '**/*.mjs'] }],
      assets: { directory: '../client' },
      no_bundle: true,
      observability: { enabled: true },
    },
    null,
    2,
  ),
)
