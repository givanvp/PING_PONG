// -----------------------------
// Configuración y estado
// -----------------------------
const MAX_PUNTOS = 5;

let juegoIniciado = false;   // pantalla de inicio vs jugando
let juegoTerminado = false;  // indica si alguien ya ganó
let ganador = null;          // "J1" o "J2"
let enPausa = false;         // pausa de 2 s entre puntos

// -----------------------------
// Raquetas
// -----------------------------
let raqueta1Y = 150;
let raqueta2Y = 150;
let raquetaAncho = 10;
let raquetaAlto = 80;
let velocidadRaqueta = 6;

// -----------------------------
// Pelota
// -----------------------------
let pelotaX = 300;
let pelotaY = 200;
let diametro = 20;
let velocidadPelotaX = 4;
let velocidadPelotaY = 4;

// -----------------------------
// Marcador
// -----------------------------
let puntosJugador1 = 0;
let puntosJugador2 = 0;

// -----------------------------
// p5: setup y draw
// -----------------------------
function setup() {
  createCanvas(600, 400);
  textAlign(CENTER, CENTER);
}

function draw() {
  background(0);
  fill(255);

  // Pantalla de inicio
  if (!juegoIniciado && !juegoTerminado) {
    textSize(30);
    text("PONG", width / 2, height / 2 - 50);
    textSize(18);
    text("Presiona la tecla ESPACIO para comenzar", width / 2, height / 2);
    return;
  }

  // Pantalla de fin
  if (juegoTerminado) {
    textSize(26);
    if (ganador === "J1") {
      text("Ganó el Jugador 1", width / 2, height / 2 - 20);
    } else if (ganador === "J2") {
      text("Ganó el Jugador 2", width / 2, height / 2 - 20);
    }
    textSize(18);
    text("Presiona la tecla ESPACIO para reiniciar", width / 2, height / 2 + 20);
    return;
  }

  // Dibujo de raquetas y pelota
  rect(30, raqueta1Y, raquetaAncho, raquetaAlto);
  rect(width - 40, raqueta2Y, raquetaAncho, raquetaAlto);
  circle(pelotaX, pelotaY, diametro);

  // Marcador
  textSize(20);
  text(puntosJugador1, 250, 30);
  text(puntosJugador2, 350, 30);

  // Pausa entre puntos
  if (enPausa) {
    textSize(16);
    text("Esperando el siguiente punto...", width / 2, height / 2);
    return; // no mover pelota ni checar colisiones
  }

  // Movimiento de la pelota
  pelotaX = pelotaX + velocidadPelotaX;
  pelotaY = pelotaY + velocidadPelotaY;

  // Rebote en bordes superior/inferior
  if (pelotaY < 0 || pelotaY > height) {
    velocidadPelotaY = velocidadPelotaY * -1;
  }

  // Colisiones con raquetas (p5.collide2D)
  let colisionRaqueta1 = collideRectCircle(
    30, raqueta1Y, raquetaAncho, raquetaAlto,
    pelotaX, pelotaY, diametro
  );
  let colisionRaqueta2 = collideRectCircle(
    width - 40, raqueta2Y, raquetaAncho, raquetaAlto,
    pelotaX, pelotaY, diametro
  );

  if (colisionRaqueta1) {
    velocidadPelotaX = velocidadPelotaX * -1;
    pelotaX = 40 + diametro / 2; // separarla un poco para evitar múltiples rebotes
  }

  if (colisionRaqueta2) {
    velocidadPelotaX = velocidadPelotaX * -1;
    pelotaX = width - 40 - diametro / 2;
  }

  // Puntos: sale por la izquierda (punto J2)
  if (pelotaX < 0) {
    puntosJugador2 = puntosJugador2 + 1;
    verificarGanador();
    if (!juegoTerminado) {
      reiniciarPelota();
    }
  }

  // Puntos: sale por la derecha (punto J1)
  if (pelotaX > width) {
    puntosJugador1 = puntosJugador1 + 1;
    verificarGanador();
    if (!juegoTerminado) {
      reiniciarPelota();
    }
  }

  // Movimiento de raquetas
  // Jugador 1: W (87) y S (83)
  if (keyIsDown(87)) {
    raqueta1Y = raqueta1Y - velocidadRaqueta;
  }
  if (keyIsDown(83)) {
    raqueta1Y = raqueta1Y + velocidadRaqueta;
  }

  // Jugador 2: flechas
  if (keyIsDown(UP_ARROW)) {
    raqueta2Y = raqueta2Y - velocidadRaqueta;
  }
  if (keyIsDown(DOWN_ARROW)) {
    raqueta2Y = raqueta2Y + velocidadRaqueta;
  }

  // Limitar raquetas al lienzo
  raqueta1Y = constrain(raqueta1Y, 0, height - raquetaAlto);
  raqueta2Y = constrain(raqueta2Y, 0, height - raquetaAlto);
}

// -----------------------------
// Lógica de fin de juego
// -----------------------------
function verificarGanador() {
  if (puntosJugador1 >= MAX_PUNTOS) {
    ganador = "J1";
    juegoTerminado = true;
    enPausa = false;
  } else if (puntosJugador2 >= MAX_PUNTOS) {
    ganador = "J2";
    juegoTerminado = true;
    enPausa = false;
  }
}

// -----------------------------
// Pausa de 2 segundos y relanzar pelota
// -----------------------------
function reiniciarPelota() {
  // centrar
  pelotaX = width / 2;
  pelotaY = height / 2;

  // guardar dirección actual
  let dirX = velocidadPelotaX;
  let dirY = velocidadPelotaY;

  // detener y pausar
  velocidadPelotaX = 0;
  velocidadPelotaY = 0;
  enPausa = true;

  // esperar 2 s y reanudar
  setTimeout(() => {
    velocidadPelotaX = -dirX; // salir hacia el lado contrario
    velocidadPelotaY = dirY;
    enPausa = false;
  }, 2000);
}

// -----------------------------
// Teclado: iniciar o reiniciar
// -----------------------------
function keyPressed() {
  if (keyCode === 32) { // ESPACIO
    if (!juegoIniciado && !juegoTerminado) {
      // pasar de inicio a jugando
      juegoIniciado = true;
      return false;
    }
    if (juegoTerminado) {
      reiniciarPartida();
      return false;
    }
  }
}

// -----------------------------
// Reiniciar partida completa
// -----------------------------
function reiniciarPartida() {
  puntosJugador1 = 0;
  puntosJugador2 = 0;
  ganador = null;
  juegoTerminado = false;
  enPausa = false;

  raqueta1Y = 150;
  raqueta2Y = 150;

  pelotaX = width / 2;
  pelotaY = height / 2;

  velocidadPelotaX = 4;
  velocidadPelotaY = 4;

  juegoIniciado = false; // volver a pantalla de inicio
}
