// Lo que más se cambia: teléfono, mensajes y productos de la escena de la obra.
export const WHATSAPP = '5491166078111'
export const MENSAJES = {
  cotizar: 'Hola, quiero pedir una cotización para mi ferretería.',
  lista: 'Hola, quiero pedir la lista de precios mayorista.',
}
// Cajas de «Elegí la tuya»: solo las que tienen foto real (public/img/caja-NUMERO.webp). alto = alto de la foto con 1240 de ancho.
// Las medidas salen de catalogo.json.
export const CAJAS = [
  { n: 5, alto: 375 }, { n: 7, alto: 538 }, { n: 11, alto: 773 }, { n: 12, alto: 803 },
  { n: 14, alto: 795 }, { n: 16, alto: 1019 }, { n: 17, alto: 608 },
]
export const CAJA_INICIAL = 14
// x = desde la izquierda, ancho = tamaño, y = cuánto sube desde el borde del piso (en una escena de 1440 x 810).
// apoyos = puntos donde toca el piso, en % de la foto: [x, y, ancho de la sombra]
export const PRODUCTOS = [
  { cat: 'hormigoneras', nombre: 'Hormigonera naranja', img: 'hormigonera', x: 40, ancho: 446, prop: 1377 / 974, y: 0,
    apoyos: [[16, 92, 22], [43, 78, 18], [54.5, 99, 9], [67, 89, 9]] },
  { cat: 'carretillas', nombre: 'Carretilla verde', img: 'carretilla', x: 484, ancho: 382, prop: 1903 / 904, y: 2, giro: -5,
    apoyos: [[17, 87, 24], [47, 99, 16], [48, 80, 14]] },
  { cat: 'palas', nombre: 'Pala ancha', img: 'pala', x: 890, ancho: 74, prop: 289 / 1275, y: 40, pared: true,
    apoyos: [[50, 99.4, 108]] },
  { cat: 'escaleras', nombre: 'Escalera de 4 escalones', img: 'escalera', x: 988, ancho: 208, prop: 531 / 998, y: 4,
    apoyos: [[53, 99.3, 16], [96, 93.6, 15], [3, 86, 13], [42, 82, 13]] },
  { cat: 'porta-bultos', nombre: 'Porta bultos', img: 'portabultos', x: 1212, ancho: 190, prop: 736 / 1512, y: 6,
    apoyos: [[40, 96, 74], [85, 92.6, 30], [46, 77, 22]] },
]
