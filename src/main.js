import '@fontsource-variable/archivo/wdth.css'
import './estilo.css'
import catalogo from './catalogo.json'
import { WHATSAPP, MENSAJES, PRODUCTOS, CAJAS, CAJA_INICIAL, ARTICULOS } from './contenido.js'
import { creaChapa } from './chapa.js'

const BASE = import.meta.env.BASE_URL
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)]
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = t => 1 - (1 - t) ** 3
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.toggle('quieto', quieto)

const wa = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`
$$('[data-wa]').forEach(a => { a.href = wa(MENSAJES[a.dataset.wa]) })

// ventana con los modelos
const dlg = $('.modelos')
function abre(cat) {
  const c = catalogo[cat]; $('h2', dlg).textContent = c.titulo
  $('ul', dlg).replaceChildren(...c.modelos.map(([n, d]) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = n; s.textContent = d; li.append(b, s); return li }))
  $('.lleno', dlg).href = wa(`Hola, quiero cotizar ${c.titulo.toLowerCase()} para mi ferretería.`)
  dlg.showModal(); $('ul', dlg).scrollTop = 0
}
$('.cerrar', dlg).onclick = () => dlg.close()
dlg.onclick = e => { if (e.target === dlg) dlg.close() }
$$('[data-cat]').forEach(b => { b.onclick = () => abre(b.dataset.cat) })

// menú del celular: todos los productos, con la cantidad de modelos
const nav = $('.nav')
$('ul', nav).append(...Object.entries(catalogo).map(([cat, c]) => {
  const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('span')
  n.textContent = c.modelos.length === 1 ? '1 modelo' : `${c.modelos.length} modelos`; b.append(c.titulo, n); b.onclick = () => abre(cat); li.append(b); return li
}))
$('.abre-menu').onclick = () => { nav.showModal(); nav.scrollTop = 0 }
$('.cerrar', nav).onclick = () => nav.close()
$$('a', nav).forEach(a => { a.onclick = () => nav.close() })

// todos los artículos
const lista = $('.articulos ul')
lista.append(...ARTICULOS.map(({ cat, img }) => {
  const c = catalogo[cat], li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), k = document.createElement('span'), f = document.createElement('div'), im = new Image()
  n.textContent = c.titulo; k.textContent = c.modelos.length === 1 ? '1 modelo' : `${c.modelos.length} modelos`; f.className = 'foto'; li.className = cat; im.alt = ''
  if (img) { im.loading = 'lazy'; im.src = `${BASE}img/${img}.webp` }
  f.append(im); b.append(f, n, k); b.onclick = () => abre(cat); li.append(b); return li
}))
{ const li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('b'), k = document.createElement('span'); li.className = 'precios'; a.href = wa(MENSAJES.lista); a.target = '_blank'; a.rel = 'noopener'; n.textContent = 'Lista de precios mayorista'; k.textContent = 'Pedila por WhatsApp'; a.append(n, k); li.append(a); lista.append(li) }
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { lista.classList.add('ve'); o.disconnect() } }, { rootMargin: '0px 0px -12% 0px' }).observe(lista)
const enTarjeta = $('.cajas-de-herramientas img')

// portada: la caja se elige con los números, arrastrando la foto, tocando la próxima o con las flechas del teclado
const elegir = $('.elegir'), muestra = $('.muestra'), sigue = $('.sigue'), cotas = $('.cotas'), articulos = $('.articulos')
const cajas = CAJAS.map(({ n, alto, luz, fondo, manija }, i) => {
  const [med, extra] = catalogo['cajas-de-herramientas'].modelos.find(m => m[0] === `Caja N° ${n}`)[1].split(' · ')
  const im = new Image(1240, alto), b = document.createElement('button')
  im.alt = `Caja N° ${n}`; im.style.setProperty('--r', 1240 / alto); im.className = 'espera'; im.ariaHidden = true; im.draggable = false; im.dataset.src = `${BASE}img/caja-${n}.webp`
  b.textContent = n; b.setAttribute('aria-label', `Caja N° ${n}`); b.onclick = () => elige(i)
  muestra.append(im); $('.numeros').append(b); return { n, med: med.match(/\d+/g).map(Number), extra, manija, r: 1240 / alto, im, b, luz, fondo }
})
const viajera = new Image(); viajera.className = 'viajera'; viajera.alt = ''; document.body.append(viajera)
const carga = c => { if (!c.im.src) c.im.src = c.im.dataset.src }
let cual = -1, midiendo = false
function elige(i, lado = i > cual ? 1 : -1) {
  if (i === cual) return
  const va = cajas[i], deja = cajas[cual], prox = cajas[(i + 1) % cajas.length]; carga(va); carga(prox)
  // la próxima espera chiquita en la esquina: crece hasta el centro y la que estaba se va hacia arriba. Para atrás, al revés.
  const pon = (c, clase) => { c.im.style.transition = 'none'; c.im.className = clase; c.im.offsetWidth; c.im.style.transition = '' }
  if (va.im.className !== 'proxima') pon(va, !deja ? 'va' : lado > 0 ? 'proxima' : 'fue')
  if (prox !== deja) pon(prox, 'espera')
  cajas.forEach(c => { if (c !== va && c !== prox && c !== deja && c.im.className === 'proxima') c.im.className = 'espera' })
  if (deja && deja !== prox) deja.im.className = lado > 0 ? 'fue' : 'espera'
  va.im.className = 'va'; prox.im.className = 'proxima'
  cual = i; cajas.forEach(c => { c.im.ariaHidden = c !== va; c.b.setAttribute('aria-pressed', c === va) })
  elegir.style.setProperty('--luz', va.luz); elegir.style.setProperty('--fondo', va.fondo)
  sigue.setAttribute('aria-label', `Pasar a la caja N° ${prox.n}`)
  viajera.src = enTarjeta.src = va.im.dataset.src
  const t = document.createElement('b'), d = document.createElement('span')
  t.textContent = `Caja N° ${va.n}`; d.textContent = va.med.join(' × ') + ' mm'; $('.ficha').replaceChildren(t, d)
  $$('.gigante').forEach(g => { g.textContent = va.n })
  // descripción completa
  $('.detalle h2').textContent = `Caja N° ${va.n}`
  $('.detalle dl').replaceChildren(...[['Ancho', va.med[0] + ' mm'], ['Profundidad', va.med[1] + ' mm'], ['Alto', va.med[2] + ' mm'], ['Material', 'Chapa 24'], va.extra ? ['Modelo', va.extra[0].toUpperCase() + va.extra.slice(1)] : ['Cierre', 'Traba niquelada']].map(([a, b]) => { const f = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; f.append(dt, dd); return f }))
  $$('.cotiza').forEach(a => { a.href = wa(`Hola, quiero cotizar la caja N° ${va.n} para mi ferretería.`); a.setAttribute('aria-label', `Cotizar la caja N° ${va.n} por WhatsApp`) })
  cotas.style.setProperty('--r', va.r); cotas.style.setProperty('--manija', va.manija); $('.seña b').textContent = va.extra === 'tipo fuelle' ? 'Tipo fuelle' : 'Chapa 24'
  if (deja && !quieto) {
    [t, d, ...$$('.detalle dd')].forEach((el, k) => el.animate([{ translate: `${lado * 40}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 420, delay: 160 + k * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }))
    $$('.gigante').forEach(g => g.animate([{ scale: .8, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 700, delay: 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }))
  }
  if (midiendo) dibuja(520)
}
// las medidas se dibujan alrededor de la caja y los números suben hasta la medida real
let vuelta = 0
function dibuja(espera = 0) {
  const yo = ++vuelta, m = cajas[cual].med, ns = ['.ancho b', '.hondo b', '.alto b'].map(q => $(q, cotas)), pone = k => ns.forEach((el, j) => { el.textContent = Math.round(m[j] * k) + ' mm' })
  cotas.classList.remove('traza')
  if (quieto) { pone(1); cotas.classList.add('traza'); return }
  pone(0); setTimeout(() => {
    if (yo !== vuelta) return; cotas.classList.add('traza'); const t0 = performance.now()
    const paso = t => { if (yo !== vuelta) return; const k = lim((t - t0) / 800); pone(suave(k)); if (k < 1) requestAnimationFrame(paso) }; requestAnimationFrame(paso)
  }, espera)
}
const pasa = l => elige((cual + l + cajas.length) % cajas.length, l)
sigue.onclick = () => pasa(1)
elige(cajas.findIndex(c => c.n === CAJA_INICIAL))
addEventListener('load', () => cajas.forEach(carga))
addEventListener('keydown', e => { const l = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (l && !$('dialog[open]') && scrollY < innerHeight * 1.7) { e.preventDefault(); pasa(l) } })
let desde = null
muestra.onpointerdown = e => { desde = e.clientX; muestra.setPointerCapture(e.pointerId) }
muestra.onpointerup = e => { const dx = e.clientX - desde; if (desde !== null && Math.abs(dx) > 36) pasa(dx < 0 ? 1 : -1); desde = null }
muestra.onpointercancel = () => { desde = null }

// la misma caja baja de la portada a la descripción y de ahí a su tarjeta
function baja(H) {
  const b = elegir.getBoundingClientRect(); if (b.bottom < -H) { viajera.style.display = 'none'; return }
  const cel = innerWidth / H < .9, k0 = lim(-b.top / H), k = quieto ? Math.round(k0) : k0
  const e = k * k * (3 - 2 * k), piso = cel ? .385 : .74, esc = Math.min(cel ? .66 : .74, (piso * H - 100) / cotas.offsetHeight), abajo = muestra.offsetTop + muestra.offsetHeight
  elegir.style.setProperty('--k', k); $('.detalle').style.translate = `0 ${(1 - k) * 100}%`
  muestra.style.transform = `translate(${e * (cel ? 0 : .165) * innerWidth}px,${e * (piso * H - abajo)}px) scale(${1 + e * (esc - 1)})`
  elegir.style.setProperty('--esc', esc); elegir.dataset.tono = k > .92 ? 'claro' : 'oscuro'
  const ta = articulos.getBoundingClientRect().top, t = lim((H - ta) / (H * .72)), viaja = t > 0
  const ya = k > .97 && !viaja; if (ya !== midiendo) { midiendo = ya; ya ? dibuja() : (vuelta++, cotas.classList.remove('traza')) }
  elegir.classList.toggle('viaja', viaja && !quieto)
  const vuela = viaja && t < 1 && !quieto; viajera.style.display = vuela ? 'block' : 'none'; enTarjeta.style.visibility = quieto || t >= 1 ? 'visible' : 'hidden'
  if (vuela) {
    const a = cotas.getBoundingClientRect(), d = enTarjeta.getBoundingClientRect(), r = cajas[cual].r, w = Math.min(d.width, d.height * r), q = t * t * (3 - 2 * t), m = (x, y) => x + (y - x) * q
    viajera.style.width = m(a.width, w) + 'px'; viajera.style.transform = `translate(${m(a.left, d.left + (d.width - w) / 2)}px,${m(a.top, d.bottom - w / r)}px)`
  }
}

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
  baja(H)
  if (bp.bottom > 0 && bp.top < H * 1.5) {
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
  let tono = 'claro'; for (const s of [elegir, articulos, proceso, pintura, obra, $('.pedido')]) if (s.getBoundingClientRect().top <= 50) tono = s.dataset.tono
  if (menu.dataset.tono !== tono) menu.dataset.tono = tono
  const ar = articulos.getBoundingClientRect(); menu.classList.toggle('solido', ar.top < -40 && ar.bottom > 70)
  sucio = false; requestAnimationFrame(cuadro)
}
addEventListener('resize', mide); mide(); requestAnimationFrame(cuadro)
