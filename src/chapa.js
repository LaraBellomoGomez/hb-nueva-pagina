import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const L = 5, A = 1.7, H = 1.4, G = 0.035
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const tramo = (p, a, b) => { const t = lim((p - a) / (b - a)); return t * t * (3 - 2 * t) }
const mez = (a, b, t) => a + (b - a) * t

function vetas() {
  const c = document.createElement('canvas'); c.width = c.height = 1024
  const x = c.getContext('2d'); x.fillStyle = '#a4abae'; x.fillRect(0, 0, 1024, 1024)
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 5200; i++) {
    const v = r() > 0.5 ? 255 : 70
    x.fillStyle = `rgba(${v},${v},${v + 4},${0.02 + r() * 0.07})`
    const y = r() * 1024, w = 120 + r() * 900, px = r() * 1024
    x.fillRect(px, y, w, 1); x.fillRect(px - 1024, y, w, 1)
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
function brillo() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,236,196,.95)')
  g.addColorStop(0.32, 'rgba(255,150,50,.32)'); g.addColorStop(1, 'rgba(255,110,20,0)')
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c)
}

export function creaChapa(canvas, { quieto = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true })
  r.toneMapping = THREE.ACESFilmicToneMapping
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 200)
  const pm = new THREE.PMREMGenerator(r); escena.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture
  const papel = new THREE.Color('#eceeee'), negro = new THREE.Color('#0c0e0f'); escena.background = new THREE.Color()
  const sol = new THREE.DirectionalLight('#fff', 2.2); sol.position.set(-6, 9, 5); escena.add(sol)

  const tex = vetas()
  const acero = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.92, roughness: 0.36, anisotropy: 0.7 })
  const marco = acero.clone(); marco.transparent = true
  const uv = (g, dx, dz) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + dx) / 7, (p.getZ(i) + dz) / 7); return g }

  const todo = new THREE.Group(); escena.add(todo)
  const caja = new THREE.Group(); todo.add(caja)
  const placa = (w, d, ox, oz, px, pz) => {
    const g = new THREE.BoxGeometry(w, G, d); g.translate(ox, -G / 2, oz); uv(g, px, pz)
    const m = new THREE.Mesh(g, acero), b = new THREE.Group(); b.position.set(px, 0, pz); b.add(m); caja.add(b); return b
  }
  placa(L, A, 0, 0, 0, 0)
  const frente = placa(L, H, 0, H / 2, 0, A / 2), fondo = placa(L, H, 0, -H / 2, 0, -A / 2)
  const der = placa(H, A, H / 2, 0, L / 2, 0), izq = placa(H, A, -H / 2, 0, -L / 2, 0)

  // plancha grande con el hueco de la caja
  const x1 = L / 2, x2 = L / 2 + H, z1 = A / 2, z2 = A / 2 + H
  const contorno = [[-x2, z1], [-x1, z1], [-x1, z2], [x1, z2], [x1, z1], [x2, z1], [x2, -z1], [x1, -z1], [x1, -z2], [-x1, -z2], [-x1, -z1], [-x2, -z1]]
  const pl = new THREE.Shape([[-40, -40], [40, -40], [40, 40], [-40, 40]].map(v => new THREE.Vector2(...v)))
  pl.holes.push(new THREE.Path(contorno.map(([x, z]) => new THREE.Vector2(x, -z))))
  const gp = new THREE.ShapeGeometry(pl); gp.rotateX(-Math.PI / 2); uv(gp, 0, 0)
  const plancha = new THREE.Mesh(gp, marco); todo.add(plancha)

  // líneas del plano
  const v3 = ([x, z]) => new THREE.Vector3(x, 0.012, z)
  const tinta = new THREE.LineBasicMaterial({ color: '#141617', transparent: true })
  const plano = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(contorno.map(v3)), tinta)
  const gu = new THREE.LineDashedMaterial({ color: '#141617', dashSize: 0.13, gapSize: 0.09, transparent: true })
  const pliegues = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[-x1, z1], [x1, z1], [x1, z1], [x1, -z1], [x1, -z1], [-x1, -z1], [-x1, -z1], [-x1, z1]].map(v3)), gu)
  pliegues.computeLineDistances(); todo.add(plano, pliegues)

  // corte rojo
  const rojo = new THREE.MeshBasicMaterial({ color: '#c40f17', toneMapped: false, transparent: true })
  const corte = new THREE.Group(); todo.add(corte)
  const lados = contorno.map((a, i) => { const b = contorno[(i + 1) % 12]; return { a, b, l: Math.hypot(b[0] - a[0], b[1] - a[1]) } })
  const total = lados.reduce((s, q) => s + q.l, 0)
  lados.forEach(q => { q.m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.012, 1), rojo); corte.add(q.m) })
  const punta = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 24), rojo); corte.add(punta)

  // soldadura
  const esquinas = [[-x1, z1], [x1, z1], [x1, -z1]]
  const frio = new THREE.Color('#5a2413'), calor = new THREE.Color('#ff8a2b')
  const costuras = esquinas.map(([x, z]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 10), new THREE.MeshBasicMaterial({ toneMapped: false })); m.position.set(x, 0, z); caja.add(m); return m
  })
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo(), blending: THREE.AdditiveBlending, depthTest: false, transparent: true })); caja.add(halo)
  const arco = new THREE.PointLight('#ffab5e', 0, 14, 1.6); caja.add(arco)
  const N = 190, pos = new Float32Array(N * 6), col = new Float32Array(N * 6), ch = Array.from({ length: N }, () => ({ v: 9, d: 1 }))
  const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gc.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const chispas = new THREE.LineSegments(gc, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, toneMapped: false })); chispas.frustumCulled = false; todo.add(chispas)

  let W = 1, Hh = 1, cel = false
  function mide() {
    W = canvas.clientWidth; Hh = canvas.clientHeight; cel = W / Hh < 0.9
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix()
  }
  const p0 = new THREE.Vector3()
  function dibuja(p, dt) {
    const sale = tramo(p, 0.24, 0.36), gira = tramo(p, 0.24, 0.44), noche = tramo(p, 0.58, 0.68), sol3 = tramo(p, 0.64, 0.74)
    // cámara: de arriba a tres cuartos
    const vis = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect
    const lejos = 7.9 / ((cel ? 0.84 : 0.42) * vis), cerca = mez(7.2, 5.9, sol3) / ((cel ? 0.92 : 0.55) * vis)
    const d = mez(lejos, cerca, gira), inc = mez(Math.PI / 2 - 0.0001, mez(0.62, 0.5, sol3), gira)
    cam.position.set(0, Math.sin(inc) * d, Math.cos(inc) * d); cam.up.set(0, gira < 0.02 ? 0 : 1, gira < 0.02 ? -1 : 0); cam.lookAt(0, gira * 0.45, 0)
    cam.setViewOffset(W, Hh, cel ? 0 : -W * mez(0.23, 0.17, gira), cel ? -Hh * mez(0.17, 0.12, gira) : -Hh * mez(0.04, 0.06, gira), W, Hh)
    todo.rotation.y = mez(0, mez(0.42, mez(0.5, -0.62, tramo(p, 0.7, 0.96)), sol3), gira)

    // corte
    let falta = lim((p - 0.015) / 0.215) * total; corte.visible = falta > 0 && sale < 1
    lados.forEach(q => {
      const l = lim(falta, 0, q.l); falta -= q.l; q.m.visible = l > 0.001
      const k = l / q.l, bx = mez(q.a[0], q.b[0], k), bz = mez(q.a[1], q.b[1], k)
      q.m.position.set((q.a[0] + bx) / 2, 0.02, (q.a[1] + bz) / 2); q.m.scale.set(Math.abs(bx - q.a[0]) + 0.045, 1, Math.abs(bz - q.a[1]) + 0.045)
      if (l > 0.001) punta.position.set(bx, 0.03, bz)
    })
    rojo.opacity = 1 - sale; tinta.opacity = 0.9 * (1 - sale); gu.opacity = 0.75 * (1 - tramo(p, 0.36, 0.42)); plano.visible = sale < 1; pliegues.visible = gu.opacity > 0
    plancha.visible = sale < 1; plancha.position.y = -sale * 3.2; marco.opacity = 1 - tramo(p, 0.255, 0.34)

    // plegado
    const f1 = tramo(p, 0.4, 0.5) * Math.PI / 2, f2 = tramo(p, 0.46, 0.57) * Math.PI / 2
    izq.rotation.z = -f1; der.rotation.z = f1; frente.rotation.x = -f2; fondo.rotation.x = f2

    escena.background.lerpColors(papel, negro, noche); escena.environmentIntensity = mez(mez(0.62, 0.8, gira), 0.1, noche); sol.intensity = mez(mez(0.5, 1.5, gira), 0.12, noche)
    r.toneMappingExposure = 1

    // soldadura: una esquina por vez
    const s = lim((p - 0.7) / 0.25) * 3, n = Math.min(2, Math.floor(s)), activa = p > 0.7 && s < 3
    costuras.forEach((m, i) => {
      const k = lim(s - i); m.visible = p > 0.7 && k > 0; m.scale.y = Math.max(0.001, k * H); m.position.y = k * H / 2
      m.material.color.lerpColors(calor, frio, lim((s - i - 1) * 1.1))
    })
    const [ex, ez] = esquinas[n], ey = lim(s - n) * H, tit = quieto ? 1 : 0.8 + Math.random() * 0.4
    halo.visible = activa; halo.position.set(ex * 1.01, ey, ez * 1.01); halo.scale.setScalar(2.1 * tit)
    arco.position.set(ex * 1.2, ey + 0.3, ez * 1.7); arco.intensity = activa ? 11 * tit : 0

    chispas.visible = noche > 0.5 && !quieto
    if (chispas.visible) {
      p0.set(ex, ey, ez).applyAxisAngle(THREE.Object3D.DEFAULT_UP, todo.rotation.y); const c = todo.rotation.y
      chispas.rotation.y = -c
      ch.forEach((q, i) => {
        q.v += dt
        if (q.v > q.d) {
          if (activa && Math.random() < 0.5) { const a = Math.random() * 6.283, f = 1 + Math.random() * 3.6; q.x = p0.x; q.y = p0.y; q.z = p0.z; q.vx = Math.cos(a) * f; q.vz = Math.sin(a) * f * 0.7 + 0.8; q.vy = 0.6 + Math.random() * 3.4; q.v = 0; q.d = 0.25 + Math.random() * 0.75 }
          else { pos.fill(0, i * 6, i * 6 + 6); col.fill(0, i * 6, i * 6 + 6); return }
        }
        q.vy -= 8.5 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt
        if (q.y < 0) { q.y = 0; q.vy *= -0.35 }
        const o = i * 6, e = 0.035, b = 1 - q.v / q.d
        pos[o] = q.x; pos[o + 1] = q.y; pos[o + 2] = q.z; pos[o + 3] = q.x - q.vx * e; pos[o + 4] = q.y - q.vy * e; pos[o + 5] = q.z - q.vz * e
        col[o] = 1.6 * b; col[o + 1] = 1.1 * b * b; col[o + 2] = 0.5 * b * b * b; col[o + 3] = 0.7 * b; col[o + 4] = 0.2 * b; col[o + 5] = 0
      })
      gc.attributes.position.needsUpdate = gc.attributes.color.needsUpdate = true
    }
    r.render(escena, cam)
  }
  return { mide, dibuja }
}
