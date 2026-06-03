// =========================================================
// STOICQUEST: NÚCLEO DE LA APLICACIÓN (CORE) - VERSIÓN ÉLITE 👑
// =========================================================

const StoicQuest = {
    db: null, auth: null, storage: null, analytics: null,
    userState: null, userListener: null, currentView: 'landing',
};

// 1. INICIALIZACIÓN DE FIREBASE
const firebaseConfig = { 
    apiKey: "AIzaSyAvi_1DZ5b2tSM0dCZIv2Lx-Gx7ATPEqug", 
    authDomain: "stoicquest-ea084.firebaseapp.com",
    projectId: "stoicquest-ea084",
    storageBucket: "stoicquest-ea084.firebasestorage.app",
    messagingSenderId: "661679436620", 
    appId: "1:661679436620:web:49949e1e899c267d3195e9"
};

try {
    firebase.initializeApp(firebaseConfig);
    StoicQuest.db = firebase.firestore();
    StoicQuest.auth = firebase.auth();
    StoicQuest.storage = firebase.storage();
    StoicQuest.analytics = firebase.analytics(); 
    
    // --- NUEVO: ACTIVAR MODO SIN INTERNET (OFFLINE PERSISTENCE) ---
    StoicQuest.db.enablePersistence()
      .catch(function(err) {
          if (err.code == 'failed-precondition') {
              console.warn("Múltiples pestañas abiertas, el modo offline solo funciona en una.");
          } else if (err.code == 'unimplemented') {
              console.warn("El navegador actual no soporta el modo offline.");
          }
      });
      
    console.log("🔥 Firebase inicializado. Modo Offline Activado.");
} catch (e) { 
    console.error("Error Firebase:", e); 
}

// =========================================================
// MOTOR DE EFECTOS VISUALES Y SONOROS (WEB AUDIO API)
// =========================================================
const RELIC_EFFECTS = {
    // Skins (Afectan el Búho y el resplandor)
    'skin_obsidian': { aura: 'aura-obsidian' },
    'skin_marble': { aura: 'aura-marble' },
    'skin_jade': { aura: 'aura-jade' },
    'skin_cosmos': { aura: 'aura-cosmos' },
    'skin_cyber': { aura: 'aura-cyber' },
    'skin_phoenix': { aura: 'aura-phoenix' },
    'skin_aether': { aura: 'aura-aether' },
    'skin_astral': { aura: 'aura-astral' },
    'skin_emperor': { aura: 'aura-emperor' },
    'skin_hologram': { aura: 'aura-hologram' },
    'skin_bloodmoon': { aura: 'aura-bloodmoon' },
    'skin_midas': { aura: 'aura-midas' }, 
    'skin_shadow': { aura: 'aura-shadow' }, 
    'skin_horus': { aura: 'aura-horus' }, // NUEVA
    
    // Skins Élite
    'skin_god_emperor': { aura: 'aura-god-emperor' }, 
    'skin_dragon_king': { aura: 'aura-dragon-king' }, 
    'skin_valkyrie': { aura: 'aura-valkyrie' }, // NUEVA

    // Bordes (Afectan el marco del avatar)
    'border_blood': { aura: 'border-blood' },
    'border_gold': { aura: 'border-gold' },
    'border_cyber': { aura: 'border-cyber' },
    'border_fire': { aura: 'border-fire' }, 
    'border_void': { aura: 'border-void' },
    'border_laurel': { aura: 'border-laurel' }, // NUEVA
    
    // Bordes Élite
    'border_olympus': { aura: 'border-olympus' },
    'border_celestial': { aura: 'border-celestial' },
    'border_poseidon': { aura: 'border-poseidon' }, // NUEVA

    // --- RECOMPENSAS EXCLUSIVAS (NUEVAS) ---
    'skin_immortal': { aura: 'aura-immortal' },
    'border_season_0': { aura: 'border-season-0' },
    'border_season_1': { aura: 'border-season-1' },
    'border_season_2': { aura: 'border-season-2' },
    'border_season_3': { aura: 'border-season-3' },
    'border_season_4': { aura: 'border-season-4' },
    'border_season_5': { aura: 'border-season-5' },
    'border_season_6': { aura: 'border-season-6' },
    'border_season_7': { aura: 'border-season-7' },
    'border_season_8': { aura: 'border-season-8' },
    'border_season_9': { aura: 'border-season-9' },
    'border_season_10': { aura: 'border-season-10' },
    'border_season_11': { aura: 'border-season-11' }
};

// BASE DE DATOS GLOBAL DE RELIQUIAS (Descripciones Explícitas y Nuevas Reliquias)
window.SHOP_ITEMS =[
    // --- BÁSICOS Y ÉPICOS (PH) ---
    { id: 'skin_obsidian', type: 'skin', name: 'Búho de Obsidiana', price: 500, desc: 'Efecto: Búho negro con aura morada. Sonido: Impacto profundo.', icon: '🌑' },
    { id: 'skin_marble', type: 'skin', name: 'Mármol de Epicteto', price: 800, desc: 'Efecto: Búho blanco puro. Sonido: Cincel en piedra.', icon: '🏛️' },
    { id: 'border_blood', type: 'border', name: 'Marco de Sangre', price: 300, desc: 'Efecto: Borde rojo oscuro estático en tu foto de perfil.', icon: '🩸' },
    { id: 'title_wanderer', type: 'title', name: 'El Errante', price: 150, desc: 'Efecto: Añade el título "El Errante" bajo tu nombre.', icon: '🚶' },
    { id: 'skin_jade', type: 'skin', name: 'Dragón de Jade', price: 1500, desc: 'Efecto: Búho verde esmeralda. Sonido: Cuenco tibetano.', icon: '🐉' },
    { id: 'border_laurel', type: 'border', name: 'Corona de Laurel', price: 1200, desc: 'Efecto: Borde verde bosque con brillo sutil en tu perfil.', icon: '🌿' },
    { id: 'skin_bloodmoon', type: 'skin', name: 'Luna de Sangre', price: 1800, desc: 'Efecto: Búho rojo oscuro. Aura que late como un corazón.', icon: '🌘' },
    { id: 'border_gold', type: 'border', name: 'Marco Divino', price: 1000, desc: 'Efecto: Borde dorado clásico y elegante en tu perfil.', icon: '✨' },
    { id: 'title_titan', type: 'title', name: 'Titán de Acero', price: 2000, desc: 'Efecto: Añade el título "Titán de Acero" bajo tu nombre.', icon: '⚔️' },
    
    // --- LEGENDARIOS (PH) ---
    { id: 'skin_cosmos', type: 'skin', name: 'Vacío Cósmico', price: 3000, desc: 'Efecto: Búho morado. Aura que gira como galaxia. Sonido: Espacial.', icon: '🌌' },
    { id: 'skin_astral', type: 'skin', name: 'Guardián Astral', price: 3500, desc: 'Efecto: Búho azul brillante con destellos blancos.', icon: '☄️' },
    { id: 'skin_horus', type: 'skin', name: 'Ojo de Horus', price: 4000, desc: 'Efecto: Búho dorado y azul. Sonido: Místico y agudo.', icon: '👁️' },
    { id: 'border_cyber', type: 'border', name: 'Marco Matrix', price: 2500, desc: 'Efecto: Marco cian punteado que gira rápido. Sonido: Glitch.', icon: '🖧' },
    { id: 'border_fire', type: 'border', name: 'Marco Infernal', price: 2800, desc: 'Efecto: Marco naranja que emula llamas en tu foto.', icon: '🔥' }, 
    { id: 'title_stoic', type: 'title', name: 'EL SABIO', price: 3000, desc: 'Efecto: Añade el título "EL SABIO" bajo tu nombre.', icon: '🧠' },
    { id: 'title_god', type: 'title', name: 'DEUS EX MACHINA', price: 5000, desc: 'Efecto: Título supremo. (Premio de Arena).', icon: '⚡' },
    
    // --- MÍTICOS (PH) ---
    { id: 'skin_emperor', type: 'skin', name: 'Emperador Aurelio', price: 6000, desc: 'Efecto: Búho de oro puro brillante. Sonido: Acorde mayor.', icon: '👑' },
    { id: 'skin_cyber', type: 'skin', name: 'Cyber-Zenón', price: 7500, desc: 'Efecto: Búho negro con neón cian. Aura cian brillante.', icon: '🤖' },
    { id: 'skin_shadow', type: 'skin', name: 'Asesino de Sombras', price: 8500, desc: 'Efecto: Búho negro invisible. Aura gris que respira.', icon: '🥷' }, 
    { id: 'skin_hologram', type: 'skin', name: 'Holograma Akáshico', price: 10000, desc: 'Efecto: Búho cian transparente.', icon: '💠' },
    { id: 'border_void', type: 'border', name: 'Marco del Abismo', price: 12000, desc: 'Efecto: Marco morado que gira erráticamente. Sonido: Agujero negro.', icon: '🕳️' }, 
    { id: 'skin_phoenix', type: 'skin', name: 'Alma de Fénix', price: 15000, desc: 'Efecto: Búho rojo fuego. Aura en llamas. Sonido: Rugido.', icon: '🦚' },
    { id: 'skin_midas', type: 'skin', name: 'Toque de Midas', price: 25000, desc: 'Efecto: Oro extremo. Aura pulsa en amarillo. Sonido: Monedas.', icon: '🪙' }, 
    { id: 'skin_aether', type: 'skin', name: 'Aetherius (Divino)', price: 50000, desc: 'Efecto: Búho blanco diamante. Aura blanca pulsante.', icon: '♾️' },

    // --- ÉLITE (SOLO DINERO REAL) ---
    { id: 'skin_god_emperor', type: 'skin', name: 'Emperador Divino', price: 'PREMIUM', desc: 'Efecto ÉLITE: Anillo de oro sólido girando alrededor de tu foto en el Ágora. Búho blanco cegador.', icon: '👑' },
    { id: 'border_olympus', type: 'border', name: 'Marco del Olimpo', price: 'PREMIUM', desc: 'Efecto ÉLITE: Relámpago blanco estalla en tu foto cada 4 segundos.', icon: '⚡' },
    { id: 'skin_dragon_king', type: 'skin', name: 'Rey Dragón', price: 'PREMIUM', desc: 'Efecto ÉLITE: Tu foto respira fuego rojo intenso. Búho rojo y oro.', icon: '🐉' },
    { id: 'border_celestial', type: 'border', name: 'Aro Celestial', price: 'PREMIUM', desc: 'Efecto ÉLITE: Galaxia morada girando alrededor de tu foto.', icon: '🌌' },
    { id: 'skin_valkyrie', type: 'skin', name: 'Alas de Valquiria', price: 'PREMIUM', desc: 'Efecto ÉLITE: Tu foto levita con un brillo blanco/cian divino.', icon: '🕊️' },
    { id: 'border_poseidon', type: 'border', name: 'Tridente de Poseidón', price: 'PREMIUM', desc: 'Efecto ÉLITE: Ondas de agua azul se expanden desde tu foto.', icon: '🔱' },
    { id: 'title_founder', type: 'title', name: 'MECENAS FUNDADOR', price: 'PREMIUM', desc: 'Efecto ÉLITE: Tu nombre brilla en oro', icon: '🏛️' },

    // --- RECOMPENSAS EXCLUSIVAS (NO SE PUEDEN COMPRAR) ---
    { id: 'skin_immortal', type: 'skin', name: 'El Inmortal', price: 'ÚNICA', desc: 'Recompensa por completar las 100 misiones. Búho de energía pura.', icon: '👁️‍🗨️' },
    { id: 'border_season_0', type: 'border', name: 'Corona del Origen', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada I.', icon: '❄️' },
    { id: 'border_season_1', type: 'border', name: 'Corona de la Forja', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada II.', icon: '🌋' },
    { id: 'border_season_2', type: 'border', name: 'Corona del Despertar', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada III.', icon: '🌱' },
    { id: 'border_season_3', type: 'border', name: 'Corona del Fénix', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada IV.', icon: '🔥' },
    { id: 'border_season_4', type: 'border', name: 'Corona de Tormenta', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada V.', icon: '🌩️' },
    { id: 'border_season_5', type: 'border', name: 'Corona del Titán', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada VI.', icon: '🪨' },
    { id: 'border_season_6', type: 'border', name: 'Corona del Eclipse', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada VII.', icon: '🌑' },
    { id: 'border_season_7', type: 'border', name: 'Corona del Lobo', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada VIII.', icon: '🐺' },
    { id: 'border_season_8', type: 'border', name: 'Corona del Oráculo', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada IX.', icon: '🔮' },
    { id: 'border_season_9', type: 'border', name: 'Corona de Sangre', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada X.', icon: '🩸' },
    { id: 'border_season_10', type: 'border', name: 'Corona del Abismo', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada XI.', icon: '🌌' },
    { id: 'border_season_11', type: 'border', name: 'Corona de Apoteosis', price: 'ÚNICA', desc: 'Otorgada al 1er lugar de la Temporada XII.', icon: '👑' }
];

// =========================================================
// DETECTOR DE EFECTOS ULTRA-ÉLITE (PERFILES)
// =========================================================
window.getEliteFXClass = function(equippedData) {
    if (!equippedData) return '';
    let fxClass = '';
    
    // Skins Élite
    if (equippedData.skin === 'skin_god_emperor') fxClass = 'fx-emperor';
    else if (equippedData.skin === 'skin_dragon_king') fxClass = 'fx-dragon';
    else if (equippedData.skin === 'skin_valkyrie') fxClass = 'fx-valkyrie';
    
    // Bordes Élite (Sobrescriben a las skins si se combinan)
    if (equippedData.border === 'border_olympus') fxClass = 'fx-olympus';
    else if (equippedData.border === 'border_celestial') fxClass = 'fx-celestial';
    else if (equippedData.border === 'border_poseidon') fxClass = 'fx-poseidon';
    
    return fxClass ? `elite-fx-wrapper ${fxClass}` : '';
};

const FX_ENGINE = (function() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let ctx;

    function playTone(freq, type, duration, vol=0.1) {
        if (!ctx) ctx = new AudioContext();
        if (ctx.state === 'suspended') ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    }

    return {
        playSound: function(itemId) {
            // Sonidos únicos por reliquia
            if(itemId.includes('obsidian') || itemId.includes('shadow') || itemId.includes('void')) { playTone(80, 'sine', 1.5, 0.5); }
            else if(itemId.includes('jade') || itemId.includes('laurel')) { playTone(800, 'sine', 2, 0.2); playTone(1200, 'sine', 2, 0.1); }
            else if(itemId.includes('cyber') || itemId.includes('hologram')) { playTone(150, 'square', 0.1, 0.1); setTimeout(()=>playTone(300, 'square', 0.2, 0.1), 100); }
            else if(itemId.includes('phoenix') || itemId.includes('fire') || itemId.includes('dragon')) { playTone(150, 'sawtooth', 2, 0.2); playTone(300, 'sawtooth', 2, 0.1); }
            else if(itemId.includes('emperor') || itemId.includes('midas')) { playTone(440, 'sine', 1.5, 0.2); playTone(554, 'sine', 1.5, 0.2); playTone(659, 'sine', 1.5, 0.2); }
            else if(itemId.includes('cosmos') || itemId.includes('astral') || itemId.includes('celestial')) { playTone(880, 'sine', 2, 0.1); playTone(1760, 'sine', 2, 0.05); }
            else if(itemId.includes('olympus') || itemId.includes('god')) { playTone(100, 'sawtooth', 3, 0.4); setTimeout(()=>playTone(50, 'square', 1, 0.5), 500); }
            else if(itemId.includes('valkyrie') || itemId.includes('poseidon') || itemId.includes('horus')) { playTone(1200, 'triangle', 2, 0.2); playTone(600, 'sine', 2, 0.3); }
            else { playTone(440, 'sine', 0.5, 0.1); } // Default
        },
        triggerVisual: function(itemId) {
            const flash = document.createElement('div');
            flash.className = 'screen-effect flash-gold'; 
            if(itemId.includes('blood') || itemId.includes('phoenix') || itemId.includes('fire') || itemId.includes('dragon')) flash.className = 'screen-effect flash-red';
            if(itemId.includes('cyber') || itemId.includes('cosmos') || itemId.includes('void') || itemId.includes('celestial')) flash.className = 'screen-effect flash-purple';
            if(itemId.includes('jade') || itemId.includes('laurel')) flash.className = 'screen-effect flash-green';
            if(itemId.includes('shadow') || itemId.includes('obsidian')) flash.className = 'screen-effect flash-dark';
            if(itemId.includes('god_emperor') || itemId.includes('olympus') || itemId.includes('valkyrie')) flash.className = 'screen-effect flash-white';
            if(itemId.includes('poseidon') || itemId.includes('horus')) flash.className = 'screen-effect flash-blue';
            document.body.appendChild(flash);
            setTimeout(() => flash.remove(), 1000);
        }
    };
})();

// =========================================================
// 3. LA VOZ DEL ORÁCULO (NOTIFICACIONES PUSH)
// =========================================================
function requestPushPermissions() {
    if (!('Notification' in window) || !firebase.messaging.isSupported()) {
        console.log("Este navegador no soporta notificaciones push.");
        return;
    }

    const messaging = firebase.messaging();
    
    messaging.requestPermission().then(() => {
        console.log("Permiso de notificaciones concedido.");
        // ⚠️ RECUERDA CAMBIAR ESTO POR TU VAPID KEY REAL DE FIREBASE
        return messaging.getToken({ vapidKey: 'TU_CLAVE_VAPID_AQUI' }); 
    }).then((token) => {
        if (token && StoicQuest.auth.currentUser) {
            StoicQuest.db.collection('usuarios').doc(StoicQuest.auth.currentUser.uid).update({
                pushToken: token
            });
        }
    }).catch((err) => {
        console.log("El usuario rechazó la voz del Oráculo.", err);
    });

    messaging.onMessage((payload) => {
        alert(`📢 DECRETO URGENTE:\n\n${payload.notification.title}\n${payload.notification.body}`);
    });
}

// =========================================================
// 4. EL CEREBRO: ACTUALIZACIÓN DE ESTADO DEL USUARIO
// =========================================================
function onUserStateChange(userData) {
    if (!userData) return;

    StoicQuest.userState = userData;
    localStorage.setItem('stoic_user_cache', JSON.stringify(userData));
    
    // Sincronizar UI General
    if (StoicQuest.UI && typeof StoicQuest.UI.syncAll === 'function') {
        StoicQuest.UI.syncAll(userData);
    }
    
    // Sincronizar Misiones
    if (StoicQuest.Missions) {
        StoicQuest.Missions.updateRankUI(userData.completedMissions?.length || 0);
        StoicQuest.Missions.renderMissions(); 
    }
    
    // Mostrar recompensa de la Arena si tiene una pendiente
    if (userData.pendingReward && !window.isRewardModalOpen) {
        window.isRewardModalOpen = true; 
        if(typeof window.showSeasonReward === 'function') {
            window.showSeasonReward(userData.pendingReward);
        }
    }

    // --- LÓGICA DEL TAMAGOTCHI (SALUD Y SKINS) ---
    
    // Actualizar Nombre en el HUD
    const petNameEl = document.getElementById('pet-name-display');
    if (petNameEl) petNameEl.innerText = "777";

    // Mantener el tamaño adulto fijo
    if (typeof window.updateMascotEvolution === 'function') {
        window.updateMascotEvolution();
    }
    
    // Aplicar la Skin equipada
    if (typeof window.setMascotSkin === 'function') {
        window.setMascotSkin(userData.equipped?.skin);
    }

    // Calcular salud (Óxido)
    if (typeof window.updateMascotHealth === 'function') {
        const lastActiveDate = userData.lastActive ? userData.lastActive.toDate() : new Date();
        const now = new Date();
        const diffTime = now - lastActiveDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        window.updateMascotHealth(diffDays);
    }

    // Pedir permisos de notificaciones
    if(typeof requestPushPermissions === 'function') requestPushPermissions();

    // Encender la Inteligencia del Búho
    if (typeof window.startPetAI === 'function' && userData.displayName) {
        window.startPetAI(userData.displayName);
    }
}

function attachUserListener(uid) {
    if (StoicQuest.userListener) StoicQuest.userListener();
    const userDocRef = StoicQuest.db.collection('usuarios').doc(uid);
    
    StoicQuest.userListener = userDocRef.onSnapshot(doc => {
        if (doc.exists) {
            onUserStateChange(doc.data());
        } else {
            if(StoicQuest.auth) StoicQuest.auth.signOut();
        }
    }, console.error);
}

// =========================================================
// 5. NAVEGACIÓN PRINCIPAL (RUTEO)
// =========================================================
StoicQuest.showView = function(viewId) {
    // El 3D ahora está activo en Landing Y en Settings (Control)
    window.is3DActive = (viewId === 'landing' || viewId === 'settings');
    StoicQuest.currentView = viewId;
    
    // Mover el búho a la posición correcta
    if (typeof window.update3DView === 'function') {
        window.update3DView(viewId);
    }

    // Animación de cascada en el Landing
    if (viewId === 'landing') {
        const ecoItems = document.querySelectorAll('.eco-item');
        ecoItems.forEach(item => {
            item.classList.remove('animate-cascade');
            void item.offsetWidth; 
            item.classList.add('animate-cascade');
        });
    }

    // Ocultar todas las vistas y mostrar la seleccionada
    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    window.scrollTo(0, 0);

    const targetView = document.getElementById('view-' + viewId);
    if (targetView) targetView.style.display = 'block';

    // Actualizar botones del menú
    document.querySelectorAll('.nav-link').forEach(btn => btn.classList.remove('active'));
    const navId = viewId === 'today' ? 'reflection' : viewId;
    const navButton = document.getElementById(`nav-${navId === 'landing' ? 'home' : navId}`);
    if (navButton) navButton.classList.add('active');

    // Cargar datos específicos de la vista
    switch (viewId) {
        case 'missions': if (StoicQuest.Missions) StoicQuest.Missions.renderMissions(); break;
        case 'reflection': if (StoicQuest.Codex) StoicQuest.Codex.render(); break;
        case 'arena': if (StoicQuest.Arena) StoicQuest.Arena.init(); break;
        case 'armory': if (StoicQuest.Armory) StoicQuest.Armory.render(); break;
        case 'arsenal': if (StoicQuest.Armory) StoicQuest.Armory.renderArsenal(); break;
        case 'community': if (StoicQuest.Agora) StoicQuest.Agora.render(); break;
        case 'settings': if (StoicQuest.UI) StoicQuest.UI.renderAvatarSelector(); break;
        case 'history': if (StoicQuest.Vault) StoicQuest.Vault.load(); break;
    }
};

// =========================================================
// 6. ARRANQUE DE LA APLICACIÓN
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM listo. Iniciando secuencia de arranque...");
    
    if (StoicQuest.Codex) StoicQuest.Codex.init();
    if (StoicQuest.UI) StoicQuest.UI.init();
    if (StoicQuest.Missions) StoicQuest.Missions.init(); 

    if (StoicQuest.Auth) {
        StoicQuest.Auth.init();
    } else {
        console.error("Módulo de Autenticación no encontrado.");
        const splash = document.getElementById('splash-screen');
        if (splash) splash.style.display = 'none';
    }
});


// =========================================================
// 7. MÓDULO DE PAGOS Y OFRENDAS (PAYPAL) - BLINDADO 🛡️
// =========================================================
(function() {
    let currentPaymentType = ""; 

    // 🔒 FUNCIÓN PRIVADA: Invisible e inaccesible para los hackers en la consola
    async function deliverReward(type, amountPaid, transactionId) {
        if (!transactionId) {
            console.error("Intento de fraude detectado.");
            return;
        }

        const uid = StoicQuest.auth.currentUser.uid;
        const userRef = StoicQuest.db.collection('usuarios').doc(uid);
        
        const sound = document.getElementById('stone-seal-audio');
        if(sound) { sound.currentTime = 0; sound.play(); }

        try {
            let updateData = {};
            let alertMessage = "¡Gracias por tu apoyo!";
            let grantEliteAccess = false; 

            // Guardamos TODAS las compras en una bóveda segura para tu auditoría
            await StoicQuest.db.collection('purchases').doc(transactionId).set({
                uid: uid, name: StoicQuest.userState.displayName, type: type, amount: amountPaid,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });

            // --- DONACIONES (Solo dan PH, NUNCA WhatsApp) ---
            if (type === 'libation') {
                updateData.totalPH = firebase.firestore.FieldValue.increment(100);
                alertMessage = "🍷 ¡Ofrenda aceptada! Los dioses sonríen. +100 PH.";
            } 
            else if (type === 'sympatheia') {
                const msg = document.getElementById('custom-message').value || "Ayuda Humanitaria General";
                const amountNum = parseFloat(amountPaid);
                
                await StoicQuest.db.collection('donations').doc(transactionId).set({
                    uid: uid, name: StoicQuest.userState.displayName, amount: amountNum, purpose: msg, type: 'sympatheia',
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });

                updateData.badges = firebase.firestore.FieldValue.arrayUnion('guardian_humanidad');
                updateData.totalPH = firebase.firestore.FieldValue.increment(amountNum * 100); 
                alertMessage = `🌍 Tu generosidad cambia el mundo. Has donado $${amountNum} USD y sido reconocido como un Guardián de la Humanidad (+${amountNum * 100} PH).`;
            }
            else if (type === 'free_donation') {
                const msg = document.getElementById('custom-message').value || "Sin propósito especificado";
                const amountNum = parseFloat(amountPaid);
                
                await StoicQuest.db.collection('donations').doc(transactionId).set({
                    uid: uid, name: StoicQuest.userState.displayName, amount: amountNum, purpose: msg, type: 'free_donation',
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                updateData.isVIP = true;
                updateData.totalPH = firebase.firestore.FieldValue.increment(amountNum * 100); 
                alertMessage = `🔥 Tu ofrenda de $${amountNum} ha sido recibida por el Templo. Has ganado +${amountNum * 100} PH.`;
            }
            
            // --- MENTORÍA 1 A 1 (Solo agendamiento, NUNCA WhatsApp grupal) ---
            else if (type === 'mentorship') {
                const mType = document.getElementById('mentor-type').value;
                const topic = document.getElementById('mentor-topic').value.trim();
                const contact = document.getElementById('mentor-contact').value.trim();
                const modalityName = mType === 'chat_45' ? 'Chat Táctico (45m)' : 'Videollamada Élite (60m)';

                await StoicQuest.db.collection('mentorships').doc(transactionId).set({
                    uid: uid, clientName: StoicQuest.userState.displayName, modality: modalityName,
                    topic: topic, contactInfo: contact, amountPaid: amountPaid, status: 'pending',
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                updateData.isVIP = true;
                updateData.totalPH = firebase.firestore.FieldValue.increment(5000); 
                alertMessage = `🧠 ¡AUDIENCIA CONFIRMADA!\n\nTu pago de $${amountPaid} USD fue exitoso. El equipo del Mentor te contactará al (${contact}) para agendar la sesión.\n\nHas ganado +5000 PH.`;
            }
            
            // --- RELIQUIAS ÉLITE (Solo dan estatus visual, NUNCA WhatsApp) ---
            else if (type === 'elite_skin_god_emperor') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('skin_god_emperor');
                alertMessage = "👑 ¡TRANSACCIÓN DIVINA! Has adquirido la Skin 'Emperador Divino'.";
            }
            else if (type === 'elite_border_olympus') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('border_olympus');
                alertMessage = "⚡ ¡TRANSACCIÓN DIVINA! Has adquirido el 'Marco del Olimpo'.";
            }
            else if (type === 'elite_skin_dragon_king') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('skin_dragon_king');
                alertMessage = "🐉 ¡LA BESTIA DESPIERTA! Has adquirido la Skin 'Rey Dragón'.";
            }
            else if (type === 'elite_border_celestial') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('border_celestial');
                alertMessage = "🌌 ¡EL COSMOS ES TUYO! Has adquirido el 'Aro Celestial'.";
            }
            else if (type === 'elite_skin_valkyrie') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('skin_valkyrie');
                alertMessage = "🕊️ ¡LUZ PURA! Has adquirido las 'Alas de Valquiria'.";
            }
            else if (type === 'elite_border_poseidon') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('border_poseidon');
                alertMessage = "🔱 ¡PODER DEL OCÉANO! Has adquirido el 'Tridente de Poseidón'.";
            }
            else if (type === 'elite_bundle_founder') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('title_founder');
                updateData.isVIP = true;
                alertMessage = "🏛️ ¡ERES UN MECENAS FUNDADOR! Tu título ha sido añadido a tu inventario.";
            }
            
            // --- 👁️‍🗨️ LA COPA SECRETA (LA ÚNICA FORMA DE ENTRAR AL WHATSAPP) ---
            else if (type === 'elite_mastermind') {
                updateData.inventory = firebase.firestore.FieldValue.arrayUnion('title_founder'); 
                updateData.isVIP = true;
                updateData.totalPH = firebase.firestore.FieldValue.increment(10000); 
                alertMessage = "👁️‍🗨️ ¡BIENVENIDO AL CÓNCLAVE! Tu vida está a punto de cambiar. Únete al grupo ahora.";
                grantEliteAccess = true; 
            }
            
            await userRef.update(updateData);
            
            const flash = document.createElement('div');
            flash.className = 'screen-effect flash-gold';
            document.body.appendChild(flash);
            setTimeout(() => flash.remove(), 1500);

            if (grantEliteAccess) window.showEliteWelcomeModal();
            else alert(alertMessage);
            
            if (StoicQuest.Armory) StoicQuest.Armory.render();
            
        } catch(e) {
            console.error("Error entregando recompensa:", e);
            alert("Pago recibido, pero hubo un error al registrar tu recompensa. Por favor, contacta a ghost2.7@outlook.com.");
        }
    }

    // 🌐 FUNCIONES PÚBLICAS: Expuestas para que el HTML pueda usarlas
    window.initiateOffering = (type, price, title, desc) => {
        if (!StoicQuest.auth || !StoicQuest.auth.currentUser) return alert("Debes iniciar sesión para realizar una transacción.");
        
        currentPaymentType = type;
        const isCustom = (type === 'free_donation' || type === 'sympatheia');
        const isMentorship = (type === 'mentorship'); 
        
        const paymentModal = document.getElementById('payment-modal');
        document.getElementById('pay-title').innerText = title;
        document.getElementById('pay-desc').innerText = desc;
        
        const customFields = document.getElementById('custom-donation-fields');
        const mentorFields = document.getElementById('mentorship-fields');
        if(customFields) customFields.style.display = isCustom ? 'block' : 'none';
        if(mentorFields) mentorFields.style.display = isMentorship ? 'block' : 'none';

        if (type === 'sympatheia') {
            document.getElementById('custom-amount').value = 20;
            document.getElementById('custom-message').placeholder = "Ej: Para los niños, reforestación, etc.";
        } else if (type === 'free_donation') {
            document.getElementById('custom-amount').value = 10;
            document.getElementById('custom-message').placeholder = "Ej: Para mejorar los servidores...";
        }

        paymentModal.classList.add('active');
        
        const paypalContainer = document.getElementById('paypal-button-container');
        paypalContainer.innerHTML = ""; 

        paypal.Buttons({
            style: { shape: 'rect', color: 'gold', layout: 'vertical', label: 'pay' },
            createOrder: function(data, actions) {
                let finalPrice = price;
                if (isCustom) {
                    finalPrice = document.getElementById('custom-amount').value;
                    const minAmount = type === 'sympatheia' ? 20 : 1;
                    if (!finalPrice || finalPrice < minAmount) { 
                        alert(`El monto mínimo para esta ofrenda es $${minAmount} USD.`); 
                        return actions.reject(); 
                    }
                }
                if (isMentorship) {
                    const mType = document.getElementById('mentor-type').value;
                    const topic = document.getElementById('mentor-topic').value.trim();
                    const contact = document.getElementById('mentor-contact').value.trim();
                    if (!topic || !contact) { alert("Llena el tema y tu contacto para agendar la sesión."); return actions.reject(); }
                    finalPrice = mType === 'chat_45' ? '29.99' : '79.99'; 
                }
                return actions.order.create({ purchase_units:[{ description: title, amount: { value: finalPrice } }] });
            },
            onApprove: function(data, actions) {
                return actions.order.capture().then(function(details) {
                    let finalPrice = price;
                    if (isCustom) finalPrice = document.getElementById('custom-amount').value;
                    if (isMentorship) finalPrice = document.getElementById('mentor-type').value === 'chat_45' ? '29.99' : '79.99';
                    
                    closePaymentModal();
                    deliverReward(currentPaymentType, finalPrice, details.id); // Llama a la función privada de forma segura
                });
            },
            onError: function (err) {
                console.error("Error de PayPal:", err);
                alert("Hubo un error con el proceso de pago. Inténtalo de nuevo.");
            }
        }).render('#paypal-button-container');
    };

    window.closePaymentModal = () => { document.getElementById('payment-modal').classList.remove('active'); };
    window.showEliteWelcomeModal = () => { const modal = document.getElementById('elite-welcome-modal'); if(modal) modal.classList.add('active'); };

})(); // Cierre de la burbuja de seguridad

// =========================================================
// 8. LÓGICA DE RECLAMO DE RECOMPENSA DE LA ARENA
// =========================================================
window.showSeasonReward = function(rewardData) {
    const modal = document.getElementById('season-reward-modal');
    if(!modal) return;
    
    document.getElementById('reward-rank-text').innerText = rewardData.rank === 1 ? '1ER LUGAR 🥇' : (rewardData.rank === 2 ? '2DO LUGAR 🥈' : '3ER LUGAR 🥉');
    document.getElementById('reward-ph').innerHTML = `<strong style="color:var(--gold);">💰 BOTÍN:</strong> +${rewardData.ph} PH`;
    document.getElementById('reward-title').innerHTML = `<strong style="color:var(--gold);">📜 TÍTULO:</strong> ${rewardData.titleName}`;
    
    modal.classList.add('active');
};

window.claimSeasonReward = async function() {
    const uid = StoicQuest.auth.currentUser.uid;
    const reward = StoicQuest.userState.pendingReward;
    try {
        let updates = { pendingReward: firebase.firestore.FieldValue.delete() };
        // Si es el 1er lugar, le damos la reliquia de temporada
        if (reward && reward.extraRelic) {
            updates.inventory = firebase.firestore.FieldValue.arrayUnion(reward.extraRelic);
        }
        await StoicQuest.db.collection('usuarios').doc(uid).update(updates);
        
        document.getElementById('season-reward-modal').classList.remove('active');
        alert("¡Recompensa reclamada! Tu legado crece.");
        if (StoicQuest.Armory) StoicQuest.Armory.render();
    } catch(e) {
        console.error(e); alert("Error al reclamar la recompensa.");
    }
};

// =========================================================
// 9. FUNCIONES GLOBALES DE LA VISTA DE AUTENTICACIÓN
// =========================================================
window.togglePasswordVisibility = function() {
    const passInput = document.getElementById('auth-pass');
    const icon = document.getElementById('toggle-pass');
    if (passInput.type === "password") {
        passInput.type = "text";
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
        icon.style.color = "var(--gold)";
    } else {
        passInput.type = "password";
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
        icon.style.color = "#888";
    }
};

window.openLegalModal = function() {
    const modal = document.getElementById('legal-modal');
    if (!modal) return;
    
    modal.innerHTML = `
        <div class="glass-panel" style="max-width: 600px; text-align: left; max-height: 80vh; overflow-y: auto; position: relative;">
            <h2 class="marble-title" style="color:var(--gold); text-align:center; margin-bottom: 20px;">EL PACTO DE LA LEGIÓN</h2>
            <h4 style="color:#fff; font-family:'Orbitron'; margin-bottom:5px;">1. TU PRIVACIDAD</h4>
            <p style="color:#aaa; font-size:0.85rem; line-height:1.5; margin-bottom:15px;">Tus reflexiones en el Diario son estrictamente tuyas. El Templo guarda tus registros con encriptación estándar de Firebase. No vendemos tu alma ni tus datos a mercaderes.</p>
            <h4 style="color:#fff; font-family:'Orbitron'; margin-bottom:5px;">2. HONOR EN EL ÁGORA</h4>
            <p style="color:#aaa; font-size:0.85rem; line-height:1.5; margin-bottom:15px;">Al entrar, te comprometes a actuar con virtud (Sabiduría, Coraje, Justicia, Templanza). Cero tolerancia a la toxicidad. Los dioses (administradores) pueden exiliarte si rompes la paz de la comunidad.</p>
            <h4 style="color:#fff; font-family:'Orbitron'; margin-bottom:5px;">3. EL CAMINO ES TUYO</h4>
            <p style="color:#aaa; font-size:0.85rem; line-height:1.5; margin-bottom:20px;">Esta plataforma es una herramienta forjada para tu crecimiento. Tu progreso, tu racha y tu honor dependen única y exclusivamente de tu propia disciplina.</p>
            <div style="text-align:center; margin-top:30px;">
                <button onclick="document.getElementById('legal-modal').classList.remove('active')" class="cta-solid-gold" style="padding: 12px 30px; font-size: 0.9rem;">ACEPTO EL PACTO</button>
            </div>
        </div>
    `;
    modal.classList.add('active');
};

// =========================================================
// 10. MÓDULO DE LA BÓVEDA (HISTORIAL Y LEGADO)
// =========================================================
StoicQuest.Vault = (function() {
    let currentFilter = 'all';
    let allLogs =[];

    async function load() {
        const grid = document.getElementById('vault-grid');
        const empty = document.getElementById('vault-empty');
        if (!grid || !StoicQuest.auth.currentUser) return;

        grid.innerHTML = '<div style="text-align:center; grid-column: 1/-1; padding: 40px;"><i class="fas fa-circle-notch fa-spin" style="color:var(--gold); font-size:2rem;"></i><p style="color:#888; margin-top:10px;">Desenterrando pergaminos...</p></div>';
        
        try {
            const uid = StoicQuest.auth.currentUser.uid;
            const snapshot = await StoicQuest.db.collection('usuarios').doc(uid).collection('logs')
                .orderBy('timestamp', 'desc').get();

            allLogs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            render();
        } catch (e) {
            console.error("Error cargando la bóveda:", e);
            grid.innerHTML = '<p style="color:#ff4444; text-align:center; grid-column: 1/-1;">Los dioses han bloqueado el acceso a la Bóveda.</p>';
        }
    }

    function render() {
        const grid = document.getElementById('vault-grid');
        const empty = document.getElementById('vault-empty');
        const searchTerm = document.getElementById('vault-search').value.toLowerCase();

        const filteredLogs = allLogs.filter(log => {
            const matchesType = currentFilter === 'all' || log.type === currentFilter;
            const textToSearch = (log.text + " " + (log.missionTitle || "") + " " + (log.quote || "")).toLowerCase();
            const matchesSearch = textToSearch.includes(searchTerm);
            return matchesType && matchesSearch;
        });

        if (filteredLogs.length === 0) {
            grid.innerHTML = "";
            empty.style.display = "block";
            return;
        }

        empty.style.display = "none";
        grid.innerHTML = filteredLogs.map(log => {
            const dateStr = log.timestamp ? new Date(log.timestamp.toDate()).toLocaleDateString() : 'Fecha desconocida';
            
            if (log.type === 'mission_journal') {
                return `
                <div class="vault-card">
                    <div class="vault-meta">
                        <span class="vault-type">⚔️ MISIÓN</span>
                        <span>${dateStr}</span>
                    </div>
                    <h4 class="vault-title">${log.missionTitle}</h4>
                    <p class="vault-text">"${log.text}"</p>
                    <button class="vault-delete" onclick="StoicQuest.Vault.deleteLog('${log.id}')" title="Quemar pergamino"><i class="fas fa-fire"></i></button>
                </div>`;
            } else {
                return `
                <div class="vault-card">
                    <div class="vault-meta">
                        <span class="vault-type">📖 REFLEXIÓN</span>
                        <span>${dateStr}</span>
                    </div>
                    <div class="vault-quote">"${log.quote}" <br><strong style="color:var(--gold)">${log.author}</strong></div>
                    <p class="vault-text">"${log.text}"</p>
                    <button class="vault-delete" onclick="StoicQuest.Vault.deleteLog('${log.id}')" title="Quemar pergamino"><i class="fas fa-fire"></i></button>
                </div>`;
            }
        }).join('');
    }

    function setFilter(type, btnElement) {
        currentFilter = type;
        document.querySelectorAll('.vault-filters .tab-btn').forEach(btn => btn.classList.remove('active'));
        btnElement.classList.add('active');
        render();
    }

    async function deleteLog(logId) {
        if (!confirm("🔥 ¿Estás seguro de quemar este pergamino? Se perderá en las cenizas del tiempo.")) return;
        try {
            const uid = StoicQuest.auth.currentUser.uid;
            await StoicQuest.db.collection('usuarios').doc(uid).collection('logs').doc(logId).delete();
            allLogs = allLogs.filter(log => log.id !== logId); 
            render(); 
        } catch (e) {
            alert("Error al quemar el pergamino: " + e.message);
        }
    }

    function exportData() {
        if (allLogs.length === 0) return alert("No hay memorias para exportar. Escribe primero en tu diario.");
        
        let content = "=========================================\n";
        content += "        MI LEGADO ESTOICO\n";
        content += "=========================================\n\n";
        
        allLogs.forEach(log => {
            const dateStr = log.timestamp ? new Date(log.timestamp.toDate()).toLocaleDateString() : 'Fecha desconocida';
            if (log.type === 'mission_journal') {
                content += `[${dateStr}] ⚔️ MISIÓN: ${log.missionTitle}\n`;
                content += `Reflexión: "${log.text}"\n`;
                content += `-----------------------------------------\n\n`;
            } else {
                content += `[${dateStr}] 📖 SABIDURÍA: "${log.quote}" (${log.author})\n`;
                content += `Reflexión: "${log.text}"\n`;
                content += `-----------------------------------------\n\n`;
            }
        });

        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `Legado_Estoico_${new Date().toLocaleDateString().replace(/\//g, '-')}.txt`;
        link.click();
    }

    return { load, render, setFilter, filter: render, deleteLog, export: exportData };
})();

// =========================================================
// 11. LÓGICA DE LA GUÍA DE INICIO (ONBOARDING)
// =========================================================
let currentGuideStep = 0;
const totalGuideSteps = 4;

window.openGuide = function() {
    currentGuideStep = 0;
    updateGuideUI();
    document.getElementById('guide-modal').classList.add('active');
};

window.closeGuide = function() {
    document.getElementById('guide-modal').classList.remove('active');
    localStorage.setItem('stoic_has_seen_guide', 'true');
};

window.nextGuideStep = function() {
    if (currentGuideStep < totalGuideSteps - 1) {
        currentGuideStep++;
        updateGuideUI();
    } else {
        closeGuide(); 
    }
};

function updateGuideUI() {
    const slider = document.getElementById('guide-slider');
    if(slider) slider.style.transform = `translateX(-${currentGuideStep * 25}%)`;
    
    const dots = document.querySelectorAll('.guide-dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentGuideStep);
    });

    const btn = document.getElementById('btn-guide-next');
    if(btn) {
        if (currentGuideStep === totalGuideSteps - 1) {
            btn.innerHTML = 'ENTRAR AL TEMPLO <i class="fas fa-door-open"></i>';
        } else {
            btn.innerHTML = 'SIGUIENTE <i class="fas fa-arrow-right"></i>';
        }
    }
}

// =========================================================
// INSTALACIÓN DE LA APP (PWA)
// =========================================================
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = document.getElementById('btn-install-app');
    if (installBtn) {
        installBtn.style.display = 'block';
        installBtn.addEventListener('click', () => {
            installBtn.style.display = 'none';
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') console.log('Usuario instaló la App');
                deferredPrompt = null;
            });
        });
    }
});