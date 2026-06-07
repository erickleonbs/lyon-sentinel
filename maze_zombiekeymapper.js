const { uIOhook, UiohookKey } = require('uiohook-napi');
const robot = require('robotjs');
const dgram = require('dgram');

console.log("=========================================");
console.log("🧟 MAZE ZOMBIE KEYMAPPER (GARRY'S MOD)");
console.log("Escuchando comandos por UDP en el puerto 8010");
console.log("Presiona F8 en el Teclado para spawnear Manualmente");
console.log("Presiona ESC para salir");
console.log("=========================================\n");

// Función que dispara el evento físico
function spawnZombie() {
    console.log("💥 [ACCIÓN] Spawneando Zombie (Presionando F8)...");
    robot.keyTap('f8');
}

// Escuchar eventos manuales de teclado
uIOhook.on('keydown', (e) => {
    switch (e.keycode) {
        case UiohookKey.F8: 
            spawnZombie(); 
            break;
            
        case UiohookKey.Escape:
            console.log("Saliendo del Zombie Mapper...");
            uIOhook.stop();
            process.exit(0);
            break;
    }
});

// Servidor puente UDP para recibir órdenes desde el Python (Lilfy)
const udpServer = dgram.createSocket('udp4');

udpServer.on('message', (msg) => {
    const orden = msg.toString().trim().toLowerCase();
    if (orden === 'spawn_zombie') {
        spawnZombie();
    }
});

udpServer.on('error', (err) => {
    console.error(`Error en servidor UDP: ${err.stack}`);
    udpServer.close();
});

udpServer.bind(8010, () => {
    console.log("📡 [UDP] Servidor Zombie escuchando en 8010");
});

// Arrancar el 'listener' del teclado físico de nivel bajo
try {
    uIOhook.start();
} catch (e) {
    console.log("Nota: uIOhook ya estaba activo o hubo un error al iniciarlo: " + e.message);
}
