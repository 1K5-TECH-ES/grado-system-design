// Ayudas para publicar una versión. Sin dependencias.
//   node scripts/release.mjs check 0.4.0   comprueba que los tres paquetes y sus dependencias internas
//                                          están en esa versión y que el CHANGELOG tiene su sección, con fecha
//   node scripts/release.mjs notes 0.4.0   imprime las notas de esa versión sacadas de CHANGELOG.md
// Una versión candidata (0.11.0-rc.1) usa la sección de su versión final (0.11.0), cuyo título la nombra.
import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const PACKAGES = ['grado', 'grado-react', 'grado-vue', 'grado-elements']
const [command, version] = process.argv.slice(2)
// 0.11.0-rc.1 → 0.11.0: la candidata no tiene sección propia en el CHANGELOG.
const section = version?.replace(/-.*$/, '')

if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version ?? '')) {
  console.error('Uso: node scripts/release.mjs check|notes <versión>, p. ej. 0.4.0')
  process.exit(1)
}

/** La sección «## <versión> · …» de CHANGELOG.md, sin el título. */
export function changelogSection(changelog, wanted) {
  const lines = changelog.split('\n')
  const start = lines.findIndex((line) => line.startsWith(`## ${wanted} `) || line === `## ${wanted}`)
  if (start < 0) return null
  const end = lines.findIndex((line, i) => i > start && line.startsWith('## '))
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .join('\n')
    .trim()
}

if (command === 'check') {
  const problems = []
  for (const name of PACKAGES) {
    const pkg = JSON.parse(read(`packages/${name}/package.json`))
    if (pkg.version !== version) problems.push(`${pkg.name} está en ${pkg.version}`)
    const internal = pkg.dependencies?.['@1k5-tech-es/grado']
    if (internal && internal !== `^${version}`) problems.push(`${pkg.name} depende de @1k5-tech-es/grado ${internal}`)
  }
  // La skill de Claude Code se actualiza en las apps cuando cambia esta versión.
  const plugin = JSON.parse(read('plugins/grado/.claude-plugin/plugin.json'))
  if (plugin.version !== version) problems.push(`plugins/grado/.claude-plugin/plugin.json está en ${plugin.version}`)
  const changelog = read('CHANGELOG.md')
  if (!changelogSection(changelog, section)) problems.push(`CHANGELOG.md no tiene la sección ${section}`)
  // La web y la release enseñan el título tal cual: «sin publicar» se quedaría para siempre (pasó con 0.3.0).
  const heading = changelog.split('\n').find((line) => line.startsWith(`## ${section} `))
  if (heading && /sin publicar/i.test(heading)) problems.push(`el título de ${section} en CHANGELOG.md dice «sin publicar»: pon la fecha`)
  if (heading && section !== version && !heading.includes(version))
    problems.push(`el título de ${section} en CHANGELOG.md no nombra la candidata ${version}`)
  if (problems.length) {
    console.error(`No se puede publicar ${version}:\n- ${problems.join('\n- ')}`)
    process.exit(1)
  }
  console.log(`Todo listo para publicar ${version}.`)
} else if (command === 'notes') {
  console.log(changelogSection(read('CHANGELOG.md'), section) ?? '')
} else {
  console.error(`Orden desconocida: ${command}`)
  process.exit(1)
}
