const { TikTokLiveConnection } = require('tiktok-live-connector');
const robot = require('robotjs');
const sound = require('sound-play');
const path = require('path');
const http = require('http');
const dgram = require('dgram');

const udpClient = dgram.createSocket('udp4');
// Función puente para mandar atajos a fnaf_keymapper.js sin fallos de robot.keyTap
function triggerHotkey(key) {
    const msg = Buffer.from(String(key));
    udpClient.send(msg, 0, msg.length, 8009, '127.0.0.1');
}

// Variable para identificar inactividad del chat (Autopilot IA)
let lastInteractionTime = Date.now();

// Activar o desactivar los archivos .mp3 reproducidos por regalos
const ENABLE_GIFT_SOUNDS = false;

// --- SERVIDOR OVERLAY OBS (VIDEOS GATA) Y API IA ---
let sseClients = [];
const sseServer = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.url === '/events') {
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
        });
        sseClients.push(res);
        req.on('close', () => sseClients = sseClients.filter(c => c !== res));
    } else if (req.url === '/api/status' && req.method === 'GET') {
        // Verificar inactividad
        const isIdle = (Date.now() - lastInteractionTime) > 15000; // 15 seg sin inputs
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ idle: isIdle }));
    } else if (req.url === '/api/action' && req.method === 'POST') {
        // Recibir orden de la IA
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                console.log(`\n🤖 [IA AUTOPILOT]: Acción decidida por LILFY -> ${data.action.toUpperCase()}`);
                const parts = data.action.split(' ');
                performMouseAction(parts[0], parts[1] || null);
                res.writeHead(200);
                res.end('OK');
            } catch (e) {
                res.writeHead(400);
                res.end('Error');
            }
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});
sseServer.listen(8080, () => console.log('🌐 [OVERLAY/API OBS]: Escuchando en el puerto 8080 para videos y Autopilot IA.'));

function sendVideoToOBS(videoName) {
    console.log(`🎬 [OVERLAY OBS]: Disparando comando al navegador para reproducir ${videoName}...`);
    sseClients.forEach(client => client.write(`data: ${JSON.stringify({ video: videoName })}\n\n`));
}


// Optimización: Configuración de delay mínimo para máxima velocidad de respuesta (i9 ready)
robot.setMouseDelay(1);

// Nombre de usuario de TikTok a monitorear
const tiktokUsername = 'erick.leon.bs';
// Inicializar conexión
let tiktokLiveConnection = null;

// --- NUEVOS ATAJOS DE KEYMAPPER ---
const HOTKEYS = {
    puertaIzq: 'a',
    luzIzq: 'q',
    puertaDer: 'd',
    luzDer: 'e',
    camaraAbierta: 's',
    camaraCerrada: 's',
    continuar: 'c',
    centro: { x: 965, y: 535 }
};

const CAM_HOTKEYS = {
    '1a': '1', '1b': '2', '1c': '3',
    '2a': '4', '2b': '5', '3': '6',
    '4a': '7', '4b': '8', '5': '9',
    '6': '0', '7': 'm'
};

// --- MOTOR DE CAOS INCREMENTAL ---
let commentsThisMinute = 0;
let isBusy = false; // Bloqueo para acciones largas (ej. ver cámaras)

setInterval(() => {
    commentsThisMinute = 0; // Reiniciar contador de mensajes cada minuto
}, 60000);

// Función asíncrona para retrasos (delay) sin bloquear el hilo
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function executeAction(actionType, arg = null) {
    let actionsCount = 1;
    let isPanic = false;

    if (commentsThisMinute > 30) {
        // Nivel 3. Pánico (+30 msg/min)
        actionsCount = 1; // Haremos un movimiento final luego del pánico
        isPanic = true;
    } else if (commentsThisMinute >= 11) {
        // Nivel 2. Alerta (11-30 msg/min)
        actionsCount = 2; // Doble clic rápido
    } else {
        // Nivel 1. Tranquilo (1-10 msg/min)
        actionsCount = 1;
    }

    if (isPanic) {
        // Nivel 3: Movimiento errático durante 1 segundo antes del clic
        for (let j = 0; j < 10; j++) {
            const randomX = Math.floor(Math.random() * 1920);
            const randomY = Math.floor(Math.random() * 1080);
            robot.moveMouse(randomX, randomY);
            await delay(100);
        }
    }

    for (let i = 0; i < actionsCount; i++) {
        await performMouseAction(actionType, arg);
        if (actionsCount > 1) await delay(50); // Breve espera entre clics dobles
    }
}

async function performMouseAction(actionType, arg = null) {
    try {
        const mousePos = robot.getMousePos();
        console.log(`\n🖱️ [ROBOTJS DEBUG]: Acceso al cursor OK. Pos actual: X=${mousePos.x}, Y=${mousePos.y}`);
    } catch (e) {
        console.error(`❌ [ROBOTJS ERROR FATAL]: Sin acceso al cursor:`, e.message);
    }

    if (actionType === 'puerta' || actionType === 'puertaizq') {
        console.log(`📍 -> Presionando Puerta Izquierda [${HOTKEYS.puertaIzq}]`);
        triggerHotkey(HOTKEYS.puertaIzq);
    } else if (actionType === 'puertader') {
        console.log(`📍 -> Presionando Puerta Derecha [${HOTKEYS.puertaDer}]`);
        triggerHotkey(HOTKEYS.puertaDer);
    } else if (actionType === 'luz' || actionType === 'luzizq') {
        console.log(`📍 -> Presionando Luz Izquierda [${HOTKEYS.luzIzq}]`);
        triggerHotkey(HOTKEYS.luzIzq);
    } else if (actionType === 'luz' || actionType === 'luzder') {
        console.log(`📍 -> Presionando Luz Derecha [${HOTKEYS.luzDer}]`);
        triggerHotkey(HOTKEYS.luzDer);
    } else if (actionType === 'centro') {
        console.log(`📍 -> Moviendo al Centro: X=${HOTKEYS.centro.x}, Y=${HOTKEYS.centro.y}`);
        robot.moveMouse(HOTKEYS.centro.x, HOTKEYS.centro.y);
    } else if (actionType === 'continuar') {
        console.log(`📍 -> Presionando Continuar [${HOTKEYS.continuar}]`);
        triggerHotkey(HOTKEYS.continuar);
    } else if (actionType === 'camara') {
        if (arg) {
            // Comando específico de cámara (!cam1a)
            const targetKey = CAM_HOTKEYS[arg] || CAM_HOTKEYS['1a'];
            console.log(`📍 -> Seleccionando cámara DIRECTAMENTE [${arg}] con la tecla [${targetKey}]`);
            triggerHotkey(targetKey);
        } else {
            // Activa/abrir cámara genérica (Abre o cierra según su estado en el juego simulando S)
            console.log(`📍 -> Alternando tableta de cámaras [${HOTKEYS.camaraAbierta}]`);
            triggerHotkey(HOTKEYS.camaraAbierta);
        }
    } else if (actionType === 'gata') {
        if (arg === '2') sendVideoToOBS('cat gaming 2.mp4');
        if (arg === '3') sendVideoToOBS('cat gaming 3.mp4');
    }
}

// Enviar Petición a Lilfy-Gamer
function sendEventToGamer(eventType, username, extraData = {}) {
    let isUrgent = false;
    
    // Si es suscripción o un regalo (para interrumpir a Lilfy instantáneamente)
    if (eventType === 'subscribe') isUrgent = true;
    if (eventType === 'gift') isUrgent = true;

    const data = JSON.stringify({ type: eventType, username: username, urgent: isUrgent, ...extraData });

    const req = http.request({
        hostname: '127.0.0.1',
        port: 8008,
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    });

    req.on('error', error => {
        console.error(`❌ [SENTINEL - WARN]: Lilfy-Gamer no está escuchando en el puerto 8008 (quizá no se ha ejecutado).`);
    });

    req.write(data);
    req.end();
}

// --- EMISIÓN Y RECEPCIÓN DE EVENTOS TIKTOK ---
function connectToLive() {
    console.log(`🔌 [SENTINEL]: Inicializando conexión limpia a @${tiktokUsername}...`);

    // Purga de conexión anterior si existía para evitar "Already Connected"
    if (tiktokLiveConnection) {
        try { tiktokLiveConnection.removeAllListeners(); } catch (e) { }
    }

    tiktokLiveConnection = new TikTokLiveConnection(tiktokUsername, {
        disableEulerFallbacks: true
    });

    // Adjuntar los eventos a la NUEVA instancia

    // Lógica: Filtro de Admisión en Chat
    tiktokLiveConnection.on('chat', async data => {
        // Prevención de @undefined por cambios en la librería de TikTok
        const user = data.uniqueId || data.nickname || data.userId || 'anon';
        console.log(`💬 [CHAT RAW]: @${user} -> ${data.comment}`);

        if (isBusy) return; // Se ignoran los comandos mientras una accion bloqueante (ej. ver cámaras) está activa

        // Normalizamos el mensaje: quitamos el "!" si lo tiene y eliminamos todos los espacios en blanco (ej. "!cam 1a" -> "cam1a")
        let rawMessage = data.comment.toLowerCase().trim();
        if (rawMessage.startsWith('!')) {
            rawMessage = rawMessage.substring(1).trim();
        }

        // El string compactado nos sirve para interpretar "puerta izq" como "puertaizq", y "cam 1a" como "cam1a"
        const noSpacesMsg = rawMessage.replace(/\s+/g, '');
        const isFollower = data.followRole >= 1;

        const validCommands = ['puerta', 'luz', 'puertaizq', 'luzizq', 'puertader', 'luzder', 'camara', 'centro', 'continuar'];
        const isCamCommandWithArg = noSpacesMsg.startsWith('cam') && noSpacesMsg.length >= 4 && !noSpacesMsg.startsWith('camara');
        const isGataCommandWithArg = noSpacesMsg.startsWith('gata');

        let isValid = false;
        let actionArg = null;
        let actionMain = '';

        if (validCommands.includes(noSpacesMsg)) {
            isValid = true;
            actionMain = noSpacesMsg; // ej: puertaizq
        } else if (isCamCommandWithArg) {
            const camId = noSpacesMsg.substring(3); // cam1a -> 1a
            if (CAM_HOTKEYS[camId]) {
                isValid = true;
                actionMain = 'camara';
                actionArg = camId;
            }
        } else if (isGataCommandWithArg) {
            const num = noSpacesMsg.substring(4); // gata2 -> 2
            if (['2', '3'].includes(num)) {
                isValid = true;
                actionMain = 'gata';
                actionArg = num;
            }
        }

        // Procesar solo si es un comando válido
        if (isValid) {
            console.log(`🛡️ [SENTINEL - CMD]: @${user} -> ${rawMessage} | Caos: ${commentsThisMinute}/min`);
            await executeAction(actionMain, actionArg);
        }
    });

    // Lógica: Sabotaje con Regalos
    tiktokLiveConnection.on('gift', async data => {
        if (isBusy) return;

        // Estructura anidada de la librería actual
        const userObj = data.user || {};
        const user = userObj.uniqueId || userObj.nickname || data.uniqueId || 'anon';

        const giftDetails = data.giftDetails || {};
        const rawName = giftDetails.giftName || data.giftName || '';
        const giftName = rawName.toLowerCase();

        const cost = giftDetails.diamondCount || data.diamondCount || 0;
        const totalCost = (cost * data.repeatCount) || cost;

        const giftType = giftDetails.giftType || data.giftType;
        const repeatEnd = data.repeatEnd === 1 || data.repeatEnd === true;

        console.log(`🎁 [DEBUG REGALOS]: Recibido de @${user}: ${giftName} (x${data.repeatCount || 1}), Tipo: ${giftType}, End: ${repeatEnd}`);

        if (giftType === 1 && !repeatEnd) {
            return;
        }

        lastInteractionTime = Date.now(); // REINICIAR TIMER DE INACTIVIDAD

        // Disparar a la API de Python para que él agregue el agradecimiento
        sendEventToGamer('gift', user, { giftName: rawName, amount: data.repeatCount || 1 });

        let audioFile = null;

        if (giftName === 'rose' || giftName === 'rosa') {
            audioFile = 'fah.mp3';
        } else if (giftName === 'ice cream' || giftName === 'helado') {
            audioFile = 'hello.mp3';
        } else if (giftName === 'doughnut' || giftName === 'dona') {
            audioFile = 'hallway.mp3';
        } else if (giftName === 'gg' || giftName === 'good game') {
            audioFile = 'yaay.mp3';
        } else if (totalCost >= 30) {
            audioFile = 'jumpscare.mp3';
        }

        if (audioFile && ENABLE_GIFT_SOUNDS) {
            console.log(`🔊 [SENTINEL - AUDIO]: @${user} envió ${rawName}. Reproduciendo ${audioFile}...`);
            const finalPath = path.join(__dirname, 'sounds', audioFile);

            sound.play(finalPath).catch(err => {
                console.error(`❌ [SENTINEL - WARN]: No se encontró "${audioFile}".\n `, err.message);
            });
        }

        // Cierre de emergencia físico
        if (giftName === 'cap' || giftName === 'gorra' || totalCost >= 99) {
            console.log(`🚨 [SENTINEL - CIERRE EMERGENCIA]: @${user} envi\u00f3 ${rawName}. \u00a1Cerrando puerta con atajos 3 veces!`);
            for (let i = 0; i < 3; i++) {
                triggerHotkey(HOTKEYS.puertaIzq);
                await delay(150);
            }
        }
    });

    tiktokLiveConnection.on('subscribe', data => {
        console.log(`⭐ [SENTINEL - SUBSCRIPCIÓN]: ¡@${data.uniqueId} se suscribió! Informando a Lilfy-Gamer...`);
        sendEventToGamer('subscribe', data.uniqueId);
    });

    tiktokLiveConnection.on('follow', data => {
        const user = data.uniqueId || data.userId || 'anon';
        console.log(`👤 [SENTINEL - FOLLOWER]: ¡@${user} nos empezó a seguir! Informando a Lilfy...`);
        sendEventToGamer('follow', user);
    });

    tiktokLiveConnection.on('share', data => {
        const user = data.uniqueId || data.userId || 'anon';
        console.log(`🔁 [SENTINEL - SHARE]: ¡@${user} acaba de compartir el directo! Informando a Lilfy...`);
        sendEventToGamer('share', user);
    });

    tiktokLiveConnection.on('member', data => {
        const user = data.uniqueId || data.userId || 'anon';
        console.log(`👋 [SENTINEL - JOIN]: ¡@${user} se ha unido al live! Informando a Lilfy...`);
        sendEventToGamer('join', user);
    });

    // Anti-crash de conexión
    tiktokLiveConnection.on('streamEnd', (actionId) => {
        console.log('🔴 [SENTINEL - DESCONECTADO]: Stream finalizado o cortado. Intentando reconectar en 10s...');
        setTimeout(connectToLive, 10000);
    });

    tiktokLiveConnection.on('error', err => {
        console.error('❌ [SENTINEL - ERROR TIKTOK]: Error de lectura vivo: ', err.message || err);
    });

    // Iniciar conexión física
    tiktokLiveConnection.connect().then(state => {
        let ownerDisplay = tiktokUsername;
        if (state && state.roomInfo && state.roomInfo.owner) {
            ownerDisplay = state.roomInfo.owner.display_id;
        }
        console.info(`✅ [SENTINEL - ACTIVO]: Conectado exitosamente en modo quirúrgico a la sala de ${ownerDisplay}`);
        console.info(`🛡️ [SENTINEL]: A la espera de comandos (!puerta, !luz, !camara, !camara 1...) o regalos. (Motor Anti-Crashes Activado)`);
    }).catch(err => {
        const errMsg = err.message || err.toString();
        console.error(`❌ [SENTINEL - ERROR]: Fallo al conectar con el Live: ${errMsg}`);
        console.log(`🔄 [SENTINEL - REINTENTO]: Reintentando conexión desde cero en 10 segundos...`);
        setTimeout(connectToLive, 10000);
    });
}

connectToLive();

// Prevenir terminar el proceso si ocurre un error no manejado (e.g., error tcp)
process.on('uncaughtException', (err) => {
    console.error('❌ [SENTINEL - FATAL ERROR]:', err);
});
