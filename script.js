"use strict";

/* ============================================================
   ✏️ TUS FOTOS
   Pon aquí el nombre de cada foto, entre comillas y con coma.
   Las fotos tienen que estar dentro de la carpeta "fotos".
   Puedes agregar o quitar las que quieras.
   ============================================================ */
const FOTOS = [
  "fotos/foto1.jpeg",
  "fotos/foto2.jpeg",
  "fotos/foto3.jpeg",
  "fotos/foto4.jpeg",
  "fotos/foto5.jpeg",
  "fotos/foto6.jpeg"
];

/* ============================================================
   De aquí para abajo no hace falta tocar nada
   ============================================================ */
const escena = document.getElementById("escena");
const sobre = document.getElementById("sobre");
const carrusel = document.getElementById("carrusel");
const flechaIzq = document.getElementById("flechaIzq");
const flechaDer = document.getElementById("flechaDer");
const visor = document.getElementById("visor");
const visorImg = document.getElementById("visorImg");
const visorCerrar = document.getElementById("visorCerrar");

const fotos = [];

/* Dibujo de relleno por si todavía no pusiste una foto */
function marcador(n) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#B58BE0"/><stop offset="1" stop-color="#5B2A86"/>' +
    '</linearGradient></defs>' +
    '<rect width="600" height="800" fill="url(#g)"/>' +
    '<text x="300" y="420" text-anchor="middle" font-family="sans-serif" font-size="44" fill="#fff">Foto ' + n + '</text>' +
    '</svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* Crear las fotos del carrusel */
FOTOS.forEach(function (ruta, i) {
  const caja = document.createElement("div");
  caja.className = "foto";
  caja.style.setProperty("--i", i);

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "foto__btn";
  boton.style.setProperty("--rot", (i % 2 === 0 ? -2 : 2) + "deg");
  boton.setAttribute("aria-label", "Ampliar la foto " + (i + 1));

  const img = document.createElement("img");
  img.alt = "Foto " + (i + 1);
  img.draggable = false;
  img.addEventListener("error", function () { img.src = marcador(i + 1); }, { once: true });
  img.src = ruta;

  boton.appendChild(img);
  caja.appendChild(boton);
  carrusel.appendChild(caja);
  boton.addEventListener("click", function () { abrirVisor(img); });

  fotos.push({ caja: caja, boton: boton });
});

/* La foto del medio se ve más grande que las de los lados */
function actualizarEscala() {
  const centro = carrusel.scrollLeft + carrusel.clientWidth / 2;
  fotos.forEach(function (f) {
    const c = f.caja.offsetLeft + f.caja.offsetWidth / 2;
    const d = Math.min(Math.abs(c - centro) / (f.caja.offsetWidth * 1.1), 1);
    f.boton.style.setProperty("--esc", (1 - d * 0.16).toFixed(3));
    f.boton.style.setProperty("--op", (1 - d * 0.35).toFixed(3));
  });
}

/* Deja la primera y la última foto centradas */
function ajustar() {
  if (!fotos.length) return;
  const margen = Math.max(0, (carrusel.clientWidth - fotos[0].caja.offsetWidth) / 2);
  fotos[0].caja.style.marginLeft = margen + "px";
  fotos[fotos.length - 1].caja.style.marginRight = margen + "px";
  actualizarEscala();
}

/* Cada foto empieza en el centro (donde está el sobre) y vuela a su sitio */
function prepararVuelo() {
  fotos.forEach(function (f) {
    const centroFoto = f.caja.offsetLeft - carrusel.scrollLeft + f.caja.offsetWidth / 2;
    const dx = carrusel.clientWidth / 2 - centroFoto;
    f.caja.style.setProperty("--dx", dx + "px");
  });
}

/* Abrir la carta */
function abrirCarta() {
  if (escena.classList.contains("abierta")) return;
  ajustar();
  prepararVuelo();
  escena.classList.add("abierta");
  sobre.setAttribute("aria-label", "Carta abierta");
  sobre.tabIndex = -1;
}
sobre.addEventListener("click", abrirCarta);

/* Flechas para ordenador */
function mover(direccion) {
  if (!fotos.length) return;
  const hueco = parseFloat(getComputedStyle(carrusel).columnGap) || 12;
  carrusel.scrollBy({ left: direccion * (fotos[0].caja.offsetWidth + hueco), behavior: "smooth" });
}
flechaIzq.addEventListener("click", function () { mover(-1); });
flechaDer.addEventListener("click", function () { mover(1); });

/* Foto ampliada */
function abrirVisor(img) {
  visorImg.src = img.currentSrc || img.src;
  visorImg.alt = img.alt;
  visor.classList.add("on");
  visor.setAttribute("aria-hidden", "false");
}
function cerrarVisor() {
  visor.classList.remove("on");
  visor.setAttribute("aria-hidden", "true");
}
visor.addEventListener("click", cerrarVisor);
visorCerrar.addEventListener("click", cerrarVisor);
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") cerrarVisor();
});

/* Mantener todo bien colocado */
let esperando = false;
carrusel.addEventListener("scroll", function () {
  if (esperando) return;
  esperando = true;
  requestAnimationFrame(function () {
    actualizarEscala();
    esperando = false;
  });
}, { passive: true });
window.addEventListener("resize", ajustar);
window.addEventListener("load", ajustar);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
ajustar();
