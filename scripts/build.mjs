import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { buildSync } from 'esbuild'
const read = (name) => readFileSync(name, 'utf8')
const faces = ['pico', 'rollo', 'ember'].map(
  (name) =>
    'data:image/png;base64,' + readFileSync('src/portraits/' + name + '.png').toString('base64'),
)
const result = buildSync({
  entryPoints: ['src/view.js'],
  bundle: true,
  minify: true,
  write: false,
  charset: 'utf8',
  define: {
    __FACES__: JSON.stringify(faces),
    __PAPER__: JSON.stringify(read('examples/index.html')),
    __SPEC__: JSON.stringify(read('examples/SPEC.md')),
  },
})
// Inline all assets so the demo works from file:// with no network or local server.
const html = read('src/shell.html')
  .replace('__CSS__', () => read('src/theme.css'))
  .replace('__JS__', () =>
    result.outputFiles[0].text.replaceAll('</script', '<' + String.fromCharCode(92) + '/script'),
  )
mkdirSync('dist', { recursive: true })
writeFileSync('dist/index.html', html + '\n<!-- Three.js\n' + read('licenses/three.txt') + '-->\n')
console.log('Built dist/index.html')
