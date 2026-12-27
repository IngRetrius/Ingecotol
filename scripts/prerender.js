import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'

// Dirección, archivo que queda en dist/ y módulos de la página (para descargarlo desde el principio).
const PAGINAS = [
  ['/', 'index.html', 'src/components/layout/Layout.jsx'],
  ['/tienda', 'tienda.html', 'src/pages/Tienda.jsx'],
  ['/tienda/cotizar', 'tienda/cotizar.html', 'src/pages/Cotizar.jsx', 'src/components/tienda/Marco.jsx'],
  ['/tienda/paquetes', 'tienda/paquetes.html', 'src/pages/Paquetes.jsx', 'src/components/tienda/Marco.jsx'],
  ['/pagina-no-encontrada', '404.html', 'src/pages/NotFound.jsx'],
]

// Lo que diga la dirección (?c=, ?q=, ?lista=) se sabe antes de la primera pintada: tienda.css acomoda la página y no salta.
const AVISO = '<script>{const p=new URLSearchParams(location.search),v=p.get("lista")?"lista":p.get("c")||p.get("q")?"filtro":"";if(v)document.documentElement.dataset.llega=v}</script>'

// El navegador solo corre este código si su huella está en la política de seguridad (vercel.json). Si alguien lo cambia, se avisa aquí.
const HUELLA = `'sha256-${createHash('sha256').update(AVISO.slice(8, -9)).digest('base64')}'`

// Al terminar de construir, escribe cada página completa en su HTML. Así el texto y la imagen principal se ven
// sin esperar el JavaScript, y Google y WhatsApp leen el contenido y los datos de cada página.
export default function prerender() {
  let config
  return {
    name: 'prerender',
    apply: 'build',
    configResolved(final) {
      config = final
    },
    async writeBundle({ dir }, paquete) {
      if (!(await readFile(join(config.root, 'vercel.json'), 'utf8')).includes(HUELLA)) throw new Error(`Falta ${HUELLA} en Content-Security-Policy (vercel.json)`)
      const partes = Object.values(paquete).filter((parte) => parte.type === 'chunk')
      const entrada = partes.find((parte) => parte.isEntry)
      const plantilla = await readFile(join(dir, 'index.html'), 'utf8')
      const servidor = await createServer({
        root: config.root,
        configFile: false,
        mode: 'production',
        logLevel: 'error',
        appType: 'custom',
        server: { middlewareMode: true, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true },
        ssr: { noExternal: ['gsap', '@gsap/react', 'lenis'] },
        plugins: [react()],
      })
      try {
        const { escribir } = await servidor.ssrLoadModule('/src/prerender.jsx')
        for (const [direccion, archivo, ...modulos] of PAGINAS) {
          const html = await escribir(direccion)
          // React deja primero lo que va en el <head>: título, datos de la página y precarga de la imagen principal.
          const cabeza = html.match(/^(?:<title>[^<]*<\/title>|<(?:meta|link)\b[^>]*>)*/)[0]
          const suyas = partes.filter(({ facadeModuleId }) => modulos.some((modulo) => facadeModuleId?.endsWith(modulo)))
          const ya = new Set([entrada.fileName, ...entrada.imports])
          const necesarias = [...new Set(suyas.flatMap((parte) => [parte.fileName, ...parte.imports]))]
          const precargas = necesarias
            .filter((nombre) => !ya.has(nombre))
            .map((nombre) => `<link rel="modulepreload" crossorigin href="/${nombre}">`)
            .join('')
          // Los estilos propios de la página, para que no se vea un instante sin formato.
          const estilos = [...new Set(necesarias.flatMap((nombre) => [...(paquete[nombre]?.viteMetadata?.importedCss ?? [])]))]
            .filter((nombre) => !plantilla.includes(nombre))
            .map((nombre) => `<link rel="stylesheet" crossorigin href="/${nombre}">`)
            .join('')
          if (!cabeza.includes('<title>')) throw new Error(`${direccion}: la página quedó sin título`)
          await mkdir(dirname(join(dir, archivo)), { recursive: true })
          await writeFile(
            join(dir, archivo),
            plantilla
              .replace('<!--pagina-->', () => cabeza + (direccion === "/tienda/cotizar" ? AVISO : "") + estilos + precargas)
              .replace('<!--contenido-->', () => html.slice(cabeza.length)),
          )
        }
      } finally {
        await servidor.close()
      }
    },
  }
}
