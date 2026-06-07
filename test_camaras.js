const robot = require('robotjs');

console.log("===============================================================");
console.log("Activando prueba de coordenadas en 3 segundos.");
console.log("Por favor, pon la ventana de FNaF en foco...");
console.log("===============================================================\n");

const COORDS = {
    puertaIzq: { x: 86, y: 507 },
    luzIzq: { x: 86, y: 692 },
    puertaDer: { x: 1829, y: 507 },
    luzDer: { x: 1829, y: 692 },
    camara: { x: 842, y: 995 },
    centro: { x: 965, y: 535 }
};

const CAMERAS_MAP = {
    '1a': { x: 1472, y: 542 },
    '1b': { x: 1452, y: 609 },
    '1c': { x: 1394, y: 732 },
    '2a': { x: 1470, y: 905 },
    '2b': { x: 1470, y: 962 },
    '3': { x: 1346, y: 876 },
    '4a': { x: 1620, y: 905 },
    '4b': { x: 1620, y: 965 },
    '5': { x: 1295, y: 645 },
    '6': { x: 1778, y: 852 },
    '7': { x: 1793, y: 656 }
};

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
    await delay(9000); // Darle tiempo al admin para volver al juego

    console.log("1️⃣ Probando Puerta Izquierda...");
    robot.moveMouse(COORDS.puertaIzq.x, COORDS.puertaIzq.y);
    await delay(2000);
    robot.mouseClick();
    await delay(1000);

    console.log("2️⃣ Probando Puerta Derecha...");
    robot.moveMouse(COORDS.puertaDer.x, COORDS.puertaDer.y);
    await delay(2000);
    robot.mouseClick();
    await delay(1000);

    console.log("3️⃣ Probando Secuencia de Cámara (!cam1a)...");

    // 1. Abrir panel con arrastre suave
    console.log(`📍 -> Moviendo a botón CÁMARAS (abrir): X=${COORDS.camara.x}, Y=${COORDS.camara.y}`);
    robot.moveMouseSmooth(COORDS.camara.x, COORDS.camara.y);
    await delay(600); // Tiempo asegurado para la animación

    // 2. Clic inter-cámara
    const camCoords = CAMERAS_MAP['1a'];
    console.log(`📍 -> Clic inter-cámara [1a]: X=${camCoords.x}, Y=${camCoords.y}`);
    robot.moveMouse(camCoords.x, camCoords.y);
    robot.mouseClick();

    // 3. Ventana para mirar la cámara simulada
    await delay(3000);

    // 4. Bajar tableta
    console.log(`📍 -> Cerrando cámaras (hover): X=${COORDS.camara.x}, Y=${COORDS.camara.y}`);
    robot.moveMouseSmooth(COORDS.camara.x, COORDS.camara.y);
    await delay(600);

    // 5. Mover el cursor al centro
    console.log(`📍 -> De vuelta al neutro: X=${COORDS.centro.x}, Y=${COORDS.centro.y}`);
    robot.moveMouseSmooth(COORDS.centro.x, COORDS.centro.y);

    console.log("\n✅ Prueba terminada de forma segura.");
}

runTest();
