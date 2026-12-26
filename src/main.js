import '@fontsource-variable/archivo/wdth.css'
import './estilo.css'
import catalogo from './catalogo.json'
import { WHATSAPP, MENSAJES, PRODUCTOS } from './contenido.js'
import { creaChapa } from './chapa.js'

const BASE = import.meta.env.BASE_URL
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)]
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => 1 - (1 - t) ** 3
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.toggle('quieto', quieto)

const wa = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`
$$('[data-wa]').forEach(a => { a.href = wa(MENSAJES[a.dataset.wa]) })

// ventana con los modelos
const dlg = $('dialog')
function abre(cat) {
  const c = catalogo[cat]; $('h2', dlg).textContent = c.titulo
  $('ul', dlg).replaceChildren(...c.modelos.map(([n, d]) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = n; s.textContent = d; li.append(b, s); return li }))
  $('.lleno', dlg).href = wa(`Hola, quiero cotizar ${c.titulo.toLowerCase()} para mi ferretería.`)
  dlg.showModal(); $('ul', dlg).scrollTop = 0
}
$('.cerrar').onclick = () => dlg.close()
dlg.onclick = e => { if (e.target === dlg) dlg.close() }
$$('[data-cat]').forEach(b => { b.onclick = () => abre(b.dataset.cat) })

// productos de la obra
const fila = $('.fila')
const items = PRODUCTOS.map(p => {
  const b = document.createElement('button'); b.className = 'prod' + (p.pared ? ' apoyado' : ''); b.setAttribute('aria-label', `${p.nombre}: ver modelos`)
  b.style.cssText = `--x:${p.x};--w:${p.ancho};--y:${p.y};aspect-ratio:${p.prop}`
  b.innerHTML = p.apoyos.map(([x, y, w]) => `<i style="left:${x}%;top:${y}%;width:${w}%"></i>`).join('') + (p.pared ? `<img class="sombra" src="${BASE}img/${p.img}.webp" alt="">` : '') + `<img src="${BASE}img/${p.img}.webp" alt="" style="rotate:${p.giro || 0}deg">`
  b.onclick = () => abre(p.cat); fila.append(b); return b
})

// chapa en 3D
const canvas = $('canvas'); let chapa = null
try { chapa = creaChapa(canvas, { quieto }) } catch (e) { document.documentElement.classList.add('sin3d') }

const proceso = $('.proceso'), pintura = $('.pintura'), obra = $('.obra'), menu = $('.menu')
const pasos = $$('.paso').map(el => ({ el, de: +el.dataset.de, a: +el.dataset.a }))
const avance = s => { const b = s.getBoundingClientRect(); return lim(-b.top / (b.height - innerHeight)) }
let U = 1, corre = 0
function mide() {
  const cel = innerWidth / innerHeight < 0.9
  U = cel ? innerHeight * 0.5 / 400 : Math.min(innerWidth / 1440, innerHeight / 720)
  corre = Math.max(0, 1440 * U - innerWidth)
  obra.style.setProperty('--u', U + 'px'); obra.style.setProperty('--ini', (cel ? 0 : (innerWidth - 1440 * U) / 2) + 'px')
  obra.classList.toggle('corre', corre > 0); chapa?.mide(); sucio = true
}
let sucio = true, p3 = -1, antes = 0
function cuadro(t) {
  const dt = Math.min(0.05, (t - antes) / 1000); antes = t
  // 1 a 3: chapa. La última pantalla de recorrido la tapa la sección siguiente.
  const bp = proceso.getBoundingClientRect(), H = innerHeight
  if (bp.bottom > 0) {
    let p = lim(-bp.top / (bp.height - 2 * H)); if (quieto) p = p < 0.24 ? 0.12 : p < 0.62 ? 0.52 : 0.8
    const era = p3; p3 = p3 < 0 || quieto ? p : p3 + (p - p3) * (1 - Math.exp(-dt * 8)); if (Math.abs(p3 - p) < 0.0002) p3 = p
    if (chapa && (sucio || era !== p3 || (p3 > 0.62 && !quieto && bp.bottom > H * 0.1))) chapa.dibuja(p3, dt)
    pasos.forEach(q => { const o = lim((p3 - q.de) / 0.035) * lim((q.a - p3) / 0.035); q.el.style.opacity = o; q.el.style.visibility = o ? 'visible' : 'hidden'; q.el.style.translate = `0 ${(1 - suave(lim((p3 - q.de) / 0.05))) * 5 - (1 - lim((q.a - p3) / 0.05)) * 4}vh` })
    proceso.dataset.tono = p3 > 0.63 ? 'oscuro' : 'claro'
  }
  // 4: pintura
  const bq = pintura.getBoundingClientRect()
  if (bq.top < H && bq.bottom > 0) {
    const p = quieto ? 1 : lim(-bq.top / (bq.height - 2 * H))
    pintura.style.setProperty('--corte', 112 - 128 * lim((p - 0.08) / 0.66) + '%'); pintura.classList.toggle('lista', p > 0.8)
  }
  // 5: obra
  const bo = obra.getBoundingClientRect()
  if (bo.top < H && bo.bottom > 0) {
    const p = avance(obra)
    if (corre) fila.parentElement.style.translate = `${-corre * lim((p - 0.06) / 0.86)}px 0`
    else fila.parentElement.style.translate = ''
    items.forEach((el, i) => { const k = quieto || corre ? 1 : suave(lim((p - 0.02 - i * 0.12) / 0.26)); el.style.translate = `${(1 - k) * 110}vw 0` })
  }
  // color del menú según lo que tiene detrás
  let tono = 'claro'; for (const s of [proceso, pintura, obra, $('.pedido')]) if (s.getBoundingClientRect().top <= 50) tono = s.dataset.tono
  if (menu.dataset.tono !== tono) menu.dataset.tono = tono
  sucio = false; requestAnimationFrame(cuadro)
}
addEventListener('resize', mide); mide(); requestAnimationFrame(cuadro)
