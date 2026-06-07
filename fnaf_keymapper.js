const { uIOhook, UiohookKey } = require('uiohook-napi');
const robot = require('robotjs');

console.log("=========================================");
console.log("🎮 FNAF KEYMAPPER (ACTIVO GLOBALMENTE)");
console.log("Presiona A -> Puerta Izquierda");
console.log("Presiona D -> Puerta Derecha");
console.log("Presiona Q -> Luz Izquierda");
console.log("Presiona E -> Luz Derecha");
console.log("Presiona S -> ABRIR Cámaras");
console.log("Presiona W -> CERRAR Cámaras");
console.log("Presiona C -> Continue (Menú)");
console.log("Presiona ESC para salir");
console.log("=========================================\n");

// Rescatamos tus últimas coordenadas afinadas
const COORDS = {
    puertaIzq: { x: 86, y: 507 },
    luzIzq: { x: 86, y: 692 },
    puertaDer: { x: 1829, y: 507 },
    luzDer: { x: 1829, y: 692 },
    camara: { x: 842, y: 995 },
    cerrar_cam: { x: 842, y: 1078 },
    centro: { x: 965, y: 535 },
    continue: { x: 384, y: 722 }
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

let isBusy = false;

async function clickAt(x, y, panDelaySec = 0, holdSec = 0) {
    if (isBusy) return;
    isBusy = true;

    // 1. Desplazar el mouse a la posición (orilla de la pantalla)
    robot.moveMouse(x, y);

    // 2. Darle tiempo al juego para que panee la cámara antes del botón
    if (panDelaySec > 0) {
        await new Promise(resolve => setTimeout(resolve, panDelaySec * 1000));
    }

    // 3. Ejecutar el clic (instantáneo o mantenido)
    if (holdSec > 0) {
        robot.mouseToggle("down");
        await new Promise(resolve => setTimeout(resolve, holdSec * 1000));
        robot.mouseToggle("up");
    } else {
        robot.mouseClick(); // Volviendo al clic limpio e instantáneo si no hay hold
    }

    // No regresamos el mouse. Se queda en su última ubicación.

    isBusy = false;
}

// Lógica centralizada de acciones
function handleAction(key) {
    key = key.toLowerCase();

    switch (key) {
        case 'q': clickAt(COORDS.luzIzq.x, COORDS.luzIzq.y); break;
        case 'a': clickAt(COORDS.puertaIzq.x, COORDS.puertaIzq.y); break;
        case 'e': clickAt(COORDS.luzDer.x, COORDS.luzDer.y); break;
        case 'd': clickAt(COORDS.puertaDer.x, COORDS.puertaDer.y); break;
        case 'c': clickAt(COORDS.continue.x, COORDS.continue.y); break;
        case 's':
            if (!isBusy) {
                isBusy = true;
                robot.moveMouse(COORDS.camara.x, COORDS.camara.y);
                setTimeout(() => {
                    robot.moveMouse(COORDS.camara.x, COORDS.camara.y - 150);
                    isBusy = false;
                }, 50);
            }
            break;
        case 'w':
            if (!isBusy) {
                isBusy = true;
                robot.moveMouse(COORDS.cerrar_cam.x, COORDS.cerrar_cam.y);
                setTimeout(() => {
                    robot.moveMouse(COORDS.cerrar_cam.x, COORDS.cerrar_cam.y - 150);
                    isBusy = false;
                }, 50);
            }
            break;
        case '1': clickAt(CAMERAS_MAP['1a'].x, CAMERAS_MAP['1a'].y); break;
        case '2': clickAt(CAMERAS_MAP['1b'].x, CAMERAS_MAP['1b'].y); break;
        case '3': clickAt(CAMERAS_MAP['1c'].x, CAMERAS_MAP['1c'].y); break;
        case '4': clickAt(CAMERAS_MAP['2a'].x, CAMERAS_MAP['2a'].y); break;
        case '5': clickAt(CAMERAS_MAP['2b'].x, CAMERAS_MAP['2b'].y); break;
        case '6': clickAt(CAMERAS_MAP['3'].x, CAMERAS_MAP['3'].y); break;
        case '7': clickAt(CAMERAS_MAP['4a'].x, CAMERAS_MAP['4a'].y); break;
        case '8': clickAt(CAMERAS_MAP['4b'].x, CAMERAS_MAP['4b'].y); break;
        case '9': clickAt(CAMERAS_MAP['5'].x, CAMERAS_MAP['5'].y); break;
        case '0': clickAt(CAMERAS_MAP['6'].x, CAMERAS_MAP['6'].y); break;
        case 'm': clickAt(CAMERAS_MAP['7'].x, CAMERAS_MAP['7'].y); break;
    }
}

// Escuchar eventos globales de teclado (Incluso si estás dentro del juego)
uIOhook.on('keydown', (e) => {
    switch (e.keycode) {
        case UiohookKey.Q: handleAction('q'); break;
        case UiohookKey.A: handleAction('a'); break;
        case UiohookKey.E: handleAction('e'); break;
        case UiohookKey.D: handleAction('d'); break;
        case UiohookKey.C: handleAction('c'); break;
        case UiohookKey.S: handleAction('s'); break;
        case UiohookKey.W: handleAction('w'); break;
        case UiohookKey['1']: handleAction('1'); break;
        case UiohookKey['2']: handleAction('2'); break;
        case UiohookKey['3']: handleAction('3'); break;
        case UiohookKey['4']: handleAction('4'); break;
        case UiohookKey['5']: handleAction('5'); break;
        case UiohookKey['6']: handleAction('6'); break;
        case UiohookKey['7']: handleAction('7'); break;
        case UiohookKey['8']: handleAction('8'); break;
        case UiohookKey['9']: handleAction('9'); break;
        case UiohookKey['0']: handleAction('0'); break;
        case UiohookKey.M: handleAction('m'); break;

        case UiohookKey.Escape:
            console.log("Saliendo del Keymapper...");
            uIOhook.stop();
            process.exit(0);
            break;
    }
});

// Servidor puente UDP ultrarrápido (1ms) para recibir órdenes del Sentinel
const dgram = require('dgram');
const udpServer = dgram.createSocket('udp4');
udpServer.on('message', (msg) => {
    const key = msg.toString().trim().toLowerCase();
    handleAction(key);
});
udpServer.bind(8009, () => {
    console.log("📡 [UDP] Servidor puente escuchando en 8009 para LILFY SENTINEL");
});

uIOhook.start();
