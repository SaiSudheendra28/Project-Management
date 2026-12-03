import { spawn } from 'child_process'
import http from 'http'

const get = (path) =>
  new Promise((resolve, reject) => {
    http
      .get('http://localhost:5173' + path, (r) => {
        let d = ''
        r.on('data', (c) => (d += c))
        r.on('end', () => resolve({ status: r.statusCode, body: d }))
      })
      .on('error', reject)
  })

;(async () => {
  const server = spawn('cmd', ['/c', 'npx', 'vite'], {
    cwd: process.cwd(),
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  let log = ''
  server.stdout.on('data', (c) => (log += c.toString()))
  server.stderr.on('data', (c) => (log += c.toString()))

  const ready = await new Promise((resolve) => {
    const check = () => {
      if (log.includes('ready in')) resolve(true)
      else setTimeout(check, 100)
    }
    setTimeout(check, 100)
  })

  if (!ready) {
    console.log('Vite did not become ready:\n', log.slice(-2000))
    server.kill()
    process.exit(1)
  }

  console.log('Vite dev server ready')

  const html = await get('/login')
  console.log('/login status:', html.status)

  const loginModule = await get('/src/pages/auth/Login.tsx')
  console.log('/src/pages/auth/Login.tsx status:', loginModule.status)

  const contentChecks = [
    ['Login module transforms (valid TSX)', loginModule.status === 200],
    ['Sign in headline', loginModule.body.includes('Sign in to MindfulAI Flow')],
    ['Welcome back', loginModule.body.includes('Welcome back!')],
    ['Branding headline', loginModule.body.includes('Bring every project into')],
    ['Remember me', loginModule.body.includes('Remember me')],
    ['Forgot password?', loginModule.body.includes('Forgot password?')],
    ['Continue with Google', loginModule.body.includes('Continue with Google')],
    ['Terms of Service', loginModule.body.includes('Terms of Service')],
    ['Privacy Policy', loginModule.body.includes('Privacy Policy')],
    ['Company image import', loginModule.body.includes('mindfulai-company')],
    ['Loading state text', loginModule.body.includes('Signing in...')],
    ['No Tailwind CDN in module', !loginModule.body.includes('cdn.tailwindcss.com')],
    ['No inline base64 image', !loginModule.body.includes('data:image/jpeg;base64')],
    ['Password toggle aria-label', loginModule.body.includes('Show password')],
  ]

  const root = await get('/')
  console.log('/ status:', root.status)

  let failed = 0
  contentChecks.forEach(([name, ok]) => {
    console.log((ok ? 'PASS' : 'FAIL') + ': ' + name)
    if (!ok) failed++
  })

  server.kill()
  console.log(failed === 0 ? '\nALL CHECKS PASSED' : '\nSOME CHECKS FAILED')
  process.exit(failed === 0 ? 0 : 1)
})()
