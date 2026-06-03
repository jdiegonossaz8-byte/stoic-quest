// =========================================================
// MÓDULO DE INTERFAZ DE USUARIO (UI) Y CONTROL - FINAL
// =========================================================

// 1. BASE DE DATOS DE AVATARES (Global para que otras vistas la usen)
window.AVATAR_DB =[
    { id: 'av_1', name: 'Zenón', img: 'assets/avatars/zenon.jpg' },
    { id: 'av_2', name: 'Marco Aurelio', img: 'assets/avatars/Marco aurelio.jpg' },
    { id: 'av_3', name: 'Atenea', img: 'assets/avatars/athea.png' },
    { id: 'av_4', name: 'Atlas', img: 'assets/avatars/atlas.jpg' },
    { id: 'av_5', name: 'Artemisa', img: 'assets/avatars/artemisa.jpg' },
    { id: 'av_6', name: 'Cornelia', img: 'assets/avatars/cornelia.jpg' },
    { id: 'av_7', name: 'Hermes', img: 'assets/avatars/hermes.jpg' },
    { id: 'av_8', name: 'Hestia', img: 'assets/avatars/hestia.jpg' },
    { id: 'av_9', name: 'Hipatia', img: 'assets/avatars/hypatia.jpg' },
    { id: 'av_10', name: 'Leónidas', img: 'assets/avatars/leonidas.jpg' },
    { id: 'av_11', name: 'Prometeo', img: 'assets/avatars/prometheus.jpg' },
    { id: 'av_12', name: 'Pythia', img: 'assets/avatars/pythia.jpg' },
    { id: 'av_13', name: 'Búho (Sabiduría)', img: 'https://images.unsplash.com/photo-1549849171-09f62448709e?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_14', name: 'León (Coraje)', img: 'https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_15', name: 'Águila (Perspectiva)', img: 'https://images.unsplash.com/photo-1611689342806-0863700ce1e4?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_16', name: 'Lobo (Resistencia)', img: 'https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_17', name: 'Oso (Introspección)', img: 'https://images.unsplash.com/photo-1560331470-74c11f1c2ccc?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_18', name: 'Cuervo (Memento Mori)', img: 'https://images.unsplash.com/photo-1550853024-fae8cd4be47f?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_19', name: 'Ciervo (Nobleza)', img: 'https://images.unsplash.com/photo-1480044965905-02098d419e96?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_20', name: 'Pantera (Silencio)', img: 'https://images.unsplash.com/photo-1615963244664-8284dd8b0b17?q=80&w=400&auto=format&fit=crop' },
    { id: 'av_21', name: 'Serpiente (Renacimiento)', img: 'https://images.unsplash.com/photo-1531386151447-fd76ad50012f?q=80&w=400&auto=format&fit=crop' }
];

StoicQuest.UI = (function() {
    let arenaSoundMuted = false;

    function getEquippedTitle(equippedData) {
        const titleId = equippedData?.title;
        if (titleId && typeof window.SHOP_ITEMS !== 'undefined') {
            const titleItem = window.SHOP_ITEMS.find(item => item.id === titleId);
            return titleItem ? titleItem.name : null;
        }
        return null;
    }

    function getMaterialClass(totalPH) {
        if (totalPH >= 10000) return { cls: 'mat-diamond', name: 'DIAMANTE', min: 10000, next: null };
        if (totalPH >= 5000)  return { cls: 'mat-gold',    name: 'ORO',      min: 5000,  next: 10000 };
        if (totalPH >= 2500)  return { cls: 'mat-bronze',  name: 'BRONCE',   min: 2500,  next: 5000 };
        if (totalPH >= 1000)  return { cls: 'mat-silver',  name: 'PLATA',    min: 1000,  next: 2500 };
        return { cls: 'mat-clay', name: 'BARRO', min: 0, next: 1000 };
    }

    function updateUserAvatar(userData) {
        const imgEl = document.getElementById('hud-user-avatar');
        const nameEl = document.getElementById('hud-user-name');
        const wrapper = document.querySelector('.hud-avatar-wrapper');
        
        if (!imgEl || !nameEl || !wrapper) return;

        // 1. Nombre y Título (CON RESPLANDOR)
        let currentName = userData.displayName || "GUERRERO";
        const equippedTitleId = userData.equipped?.title;
        const titleObj = window.SHOP_ITEMS ? window.SHOP_ITEMS.find(i => i.id === equippedTitleId) : null;
        
        if (titleObj) {
            // Si tiene título, el nombre brilla
            currentName = `<span style="font-size: 0.7rem; color: #00ffff; display: block; font-family: 'Cinzel'; text-shadow: 0 0 5px #00ffff;">${titleObj.name}</span><span style="text-shadow: 0 0 10px var(--gold); color: #fff;">${currentName}</span>`;
        }
        nameEl.innerHTML = currentName;

        // 2. Imagen de Avatar
        const avatarObj = window.AVATAR_DB.find(a => a.id === userData.avatarId) || window.AVATAR_DB[0];
        imgEl.src = avatarObj.img;

        // 3. Material Base
        const material = getMaterialClass(userData.totalPH);
        // 3. Material Base y EFECTOS ULTRA-ÉLITE
        const eliteFX = window.getEliteFXClass(userData.equipped);
        wrapper.className = `hud-avatar-wrapper avatar-layered ${material.cls} ${eliteFX}`;
        
        // 4. Contenedor de Almas (Reliquias Flotantes)
        let artifactContainer = document.getElementById('avatar-artifact');
        if (!artifactContainer) {
            artifactContainer = document.createElement('div');
            artifactContainer.id = 'avatar-artifact';
            wrapper.appendChild(artifactContainer);
        }
        artifactContainer.className = 'artifact-badge-container'; 
        
        let soulsHTML = '';
        const eqSkin = userData.equipped?.skin;
        const eqBorder = userData.equipped?.border;

        const createSoul = (itemId, colorHex) => {
            const item = window.SHOP_ITEMS ? window.SHOP_ITEMS.find(i => i.id === itemId) : null;
            if (!item) return '';
            return `<div class="artifact-soul" style="border-color: ${colorHex}; box-shadow: 0 0 15px ${colorHex}; color: #fff;" title="${item.name}">${item.icon}</div>`;
        };

        if (typeof window.setMascotSkin === 'function') window.setMascotSkin(eqSkin);
        if (eqSkin && typeof RELIC_EFFECTS !== 'undefined' && RELIC_EFFECTS[eqSkin]) {
            wrapper.classList.add(RELIC_EFFECTS[eqSkin].aura);
            soulsHTML += createSoul(eqSkin, '#00ffff'); 
        }

        if (eqBorder && typeof RELIC_EFFECTS !== 'undefined' && RELIC_EFFECTS[eqBorder]) {
            wrapper.classList.add(RELIC_EFFECTS[eqBorder].aura);
            soulsHTML += createSoul(eqBorder, '#ff4500'); 
        }

        // --- GAME FEEL: AURA DE DISCIPLINA ---
        // Si el usuario tiene más de 7 días de racha, su avatar arde en llamas
        if (userData.streak && userData.streak > 7) {
            wrapper.classList.add('aura-racha');
        } else {
            wrapper.classList.remove('aura-racha');
        }

        artifactContainer.innerHTML = soulsHTML;
    }

    function updateLandingDynamicContent(displayName) {
        const greetingEl = document.getElementById('dynamic-greeting');
        if (greetingEl) {
            const hour = new Date().getHours();
            let greetingText = "";
            const name = displayName ? displayName.split(' ')[0] : "GUERRERO"; 

            if (hour >= 5 && hour < 12) greetingText = `CONQUISTA EL DÍA,`;
            else if (hour >= 12 && hour < 19) greetingText = `MANTÉN EL FOCO,`;
            else greetingText = `REFLEXIONA,`;

            greetingEl.innerHTML = `${greetingText}<br><span class="text-stroke">${name}</span>`;
        }

        const quoteEl = document.getElementById('landing-daily-quote');
        const authorEl = document.getElementById('landing-daily-author');
        if (quoteEl && authorEl && typeof REFLECTIONS_DB !== 'undefined') {
            const now = new Date();
            const start = new Date(now.getFullYear(), 0, 0);
            const diff = now - start;
            const oneDay = 1000 * 60 * 60 * 24;
            const dayOfYear = Math.floor(diff / oneDay);
            
            const quoteIndex = dayOfYear % REFLECTIONS_DB.length;
            const dailyQuote = REFLECTIONS_DB[quoteIndex];

            quoteEl.innerText = dailyQuote.quote;
            authorEl.innerText = dailyQuote.author;
        }
    }

    function updateHUD(userData) {
        // Racha y Puntos
        const streakEls =[document.getElementById('hud-streak-landing'), document.getElementById('widget-streak-val')];
        streakEls.forEach(el => { if(el) el.innerText = userData.streak || 0; });

        const phLanding = document.getElementById('hud-ph-landing');
        if (phLanding) phLanding.innerText = userData.totalPH || 0;
        
        const rankLanding = document.getElementById('hud-rank-landing');
        if (rankLanding) rankLanding.innerText = userData.rankTitle || 'INICIADO';

        // Anillo de progreso lateral
        const ph = userData.totalPH || 0;
        const ring = document.getElementById('progress-circle');
        if (ring) {
            const circumference = 2 * Math.PI * 36;
            const progress = (ph % 200) / 200;
            ring.style.strokeDashoffset = circumference - (progress * circumference);
        }

        updateLandingDynamicContent(userData.displayName);

        // =========================================================
        // --- LÓGICA DEL FAMILIAR ESTOICO (NOMBRE FIJO 777) ---
        // =========================================================
        const petNameEl = document.getElementById('pet-name-display');
        const petEditIcon = document.getElementById('pet-edit-icon');
        
        // 1. Forzamos a que SIEMPRE diga 777
        if (petNameEl) {
            petNameEl.innerText = "777"; 
        }
        // 2. Ocultamos el lápiz para siempre
        if (petEditIcon) {
            petEditIcon.style.display = 'none'; 
        }

        // 3. Evolución y Skins
        if (typeof window.updateMascotEvolution === 'function') window.updateMascotEvolution();
        if (typeof window.setMascotSkin === 'function') window.setMascotSkin(userData.equipped?.skin);

        // 4. Mensaje de Bienvenida Automático (Solo una vez por sesión)
        if (!window.hasWelcomedPet && userData.displayName) {
            window.hasWelcomedPet = true;
            setTimeout(() => {
                const name = userData.displayName.split(' ')[0];
                const streak = userData.streak || 0;
                let welcomeMsg = `Saludos, ${name}. `;
                if (streak > 0) welcomeMsg += `Tu racha de ${streak} días arde con fuerza.`;
                else welcomeMsg += `Es hora de encender la forja.`;
                
                if (typeof window.showPetMessage === 'function') {
                    window.showPetMessage(welcomeMsg, 5000);
                }
            }, 1500); 
        }

        // --- LÓGICA DEL TRIBUTO DIARIO ---
        const tributeBtn = document.getElementById('btn-daily-tribute');
        if (tributeBtn) {
            const today = new Date().toDateString();
            // Si no tiene fecha de tributo, o la fecha no es hoy, mostramos el botón
            if (userData.lastTributeDate !== today) {
                tributeBtn.style.display = 'block';
            } else {
                tributeBtn.style.display = 'none'; // Ya lo reclamó hoy
            }
        }
    }
    
    function updateVisualLegacy(userData) {
        const auraEl = document.getElementById('avatar-aura');
        if (!auraEl) return;

        const streak = userData.streak || 0;
        const missions = userData.completedMissions ||[];
        const isBroken = (streak === 0 && missions.length > 5);

        auraEl.className = 'aura-ring';
        if (isBroken) auraEl.classList.add('aura-glitch');
        else if (streak >= 30) auraEl.classList.add('aura-gold');
        else if (streak >= 7) auraEl.classList.add('aura-bronze');
        else auraEl.classList.add('aura-basic');
    }

    function renderAvatarSelector() {
        const grid = document.getElementById('avatar-grid');
        if (!grid || !StoicQuest.userState) return;

        const { avatarId, totalPH } = StoicQuest.userState;
        const material = getMaterialClass(totalPH || 0);

        const matNameEl = document.getElementById('mat-name');
        const matProgressEl = document.getElementById('material-progress');
        const matNextEl = document.getElementById('material-next');

        if (matNameEl) {
            matNameEl.innerText = material.name;
            matNameEl.className = material.cls;
        }

        if (matProgressEl && matNextEl) {
            if (material.next === null) {
                matProgressEl.style.width = '100%';
                matProgressEl.style.background = '#00ffff'; 
                matNextEl.innerText = "Has alcanzado la pureza máxima. Eres Diamante.";
            } else {
                const pointsInCurrentTier = (totalPH || 0) - material.min;
                const pointsNeededForTier = material.next - material.min;
                const percentage = (pointsInCurrentTier / pointsNeededForTier) * 100;
                
                matProgressEl.style.width = `${percentage}%`;
                matNextEl.innerText = `Faltan ${material.next - (totalPH || 0)} PH para el material ${getMaterialClass(material.next).name}`;
            }
        }

        grid.innerHTML = window.AVATAR_DB.map(av => `
            <div class="avatar-item ${material.cls} ${av.id === avatarId ? 'selected' : ''}" 
                 onclick="StoicQuest.UI.selectAvatar('${av.id}')" 
                 title="${av.name}">
                <img src="${av.img}" alt="${av.name}" onerror="this.src='https://ui-avatars.com/api/?name=${av.name}&background=111&color=FFD700&bold=true'">
            </div>
        `).join('');
    }

    async function selectAvatar(avatarId) {
        const sound = document.getElementById('stone-seal-audio');
        if(sound) { sound.currentTime=0; sound.play(); }

        try {
            const userRef = StoicQuest.db.collection('usuarios').doc(StoicQuest.auth.currentUser.uid);
            await userRef.update({ avatarId: avatarId });
            renderAvatarSelector(); 
        } catch (e) {
            console.error("Error al seleccionar avatar:", e);
            alert("No se pudo guardar el avatar.");
        }
    }

    window.saveIdentity = async function() {
        const newName = document.getElementById('settings-name').value.trim().toUpperCase();
        if (!newName) return alert("El nombre no puede estar vacío.");

        const user = StoicQuest.userState;
        
        // VALIDACIÓN: Solo 1 vez cada 30 días
        if (user.lastNameChange) {
            const lastChange = user.lastNameChange.toDate();
            const now = new Date();
            const diffTime = Math.abs(now - lastChange);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays < 30) {
                return alert(`⚖️ Los dioses exigen paciencia. Solo puedes cambiar tu nombre una vez al mes. Faltan ${30 - diffDays} días para tu próximo cambio.`);
            }
        }

        try {
            const uid = StoicQuest.auth.currentUser.uid;
            await StoicQuest.auth.currentUser.updateProfile({ displayName: newName });
            await StoicQuest.db.collection('usuarios').doc(uid).update({ 
                displayName: newName,
                lastNameChange: firebase.firestore.FieldValue.serverTimestamp() // Guardamos la fecha del cambio
            });
            alert(`Tu nombre ha sido forjado en piedra: ${newName}`);
        } catch (e) {
            console.error("Error al guardar identidad:", e);
            alert("No se pudo guardar el nombre.");
        }
    };

    function syncAll(userData) {
        if (!userData) return;
        updateUserAvatar(userData);
        updateHUD(userData);
        updateVisualLegacy(userData);
    }

    function toggleArenaSound(btn) {
        arenaSoundMuted = !arenaSoundMuted;
        btn.style.opacity = arenaSoundMuted ? 0.5 : 1;
        const introSound = document.getElementById('heroic-intro');
        if (introSound) introSound.muted = arenaSoundMuted;
    }

    let isImmersionActive = false;
    function toggleImmersion() {
        isImmersionActive = !isImmersionActive;
        const drone = document.getElementById('ambience-drone');
        const codexCard = document.getElementById('codex-card');
        const header = document.querySelector('.header-premium');
        const widget = document.getElementById('side-widget');

        if (isImmersionActive) {
            if(drone) { drone.volume = 0.4; drone.play(); }
            document.body.style.background = "#000"; 
            if(header) header.style.opacity = "0"; 
            if(widget) widget.style.opacity = "0"; 
            if(codexCard) {
                codexCard.style.boxShadow = "0 0 100px rgba(255,215,0,0.15)";
                codexCard.style.transform = "scale(1.02)";
                codexCard.style.borderColor = "rgba(255,215,0,0.5)";
            }
        } else {
            if(drone) { drone.pause(); }
            document.body.style.background = ""; 
            if(header) header.style.opacity = "1";
            if(widget) widget.style.opacity = "1";
            if(codexCard) {
                codexCard.style.boxShadow = "";
                codexCard.style.transform = "scale(1)";
                codexCard.style.borderColor = "var(--gold)";
            }
        }
    }

    function init() {
        const cachedUser = JSON.parse(localStorage.getItem('stoic_user_cache'));
        if (cachedUser) {
            const nameInput = document.getElementById('settings-name');
            if (nameInput) nameInput.value = cachedUser.displayName;
        }
    }

    // ¡AQUÍ ESTÁ EL CIERRE CORRECTO DEL MÓDULO UI!
    return {
        init, syncAll, renderAvatarSelector, selectAvatar, saveIdentity, toggleArenaSound, toggleImmersion
    };
})(); // <--- ESTA ES LA LLAVE QUE FALTABA Y ROMPÍA TODO

// =========================================================
// MOTOR DEL FAMILIAR ESTOICO (GLOBAL)
// =========================================================
let isPetRusted = false;

window.updateMascotHealth = function(daysInactive) {
    isPetRusted = (daysInactive > 3);
    if (typeof window.setMascotSkin === 'function') {
        window.setMascotSkin(StoicQuest.userState?.equipped?.skin);
    }
};

window.setMascotSkin = function(skinName) {
        const root = document.documentElement;
        const sprite = document.getElementById('dom-pet-sprite');
        if (!sprite) return;

        const cleanSkin = skinName ? skinName.replace('skin_', '') : 'gold';

        const skinMap = {
            'gold': { glow: '#FFD700', filter: 'sepia(0.5) hue-rotate(10deg) saturate(2) brightness(1.1)' },
            'obsidian': { glow: '#8a2be2', filter: 'grayscale(1) brightness(0.4) contrast(1.5)' }, 
            'jade': { glow: '#00ff88', filter: 'sepia(1) hue-rotate(90deg) saturate(2) brightness(0.9)' }, 
            'phoenix': { glow: '#ff4500', filter: 'sepia(1) hue-rotate(-30deg) saturate(3) brightness(0.8)' }, 
            'dragon_king': { glow: '#ff0000', filter: 'sepia(1) hue-rotate(-30deg) saturate(4) brightness(0.7)' }, 
            'god_emperor': { glow: '#ffffff', filter: 'grayscale(1) brightness(1.5) contrast(1.2)' }, 
            'cyber': { glow: '#00ffff', filter: 'sepia(1) hue-rotate(150deg) saturate(3) brightness(1.2)' }, 
            'cosmos': { glow: '#a020f0', filter: 'sepia(1) hue-rotate(250deg) saturate(2) brightness(0.8)' },
            
            // NUEVA: SKIN INMORTAL (Luz pura cian y blanca)
            'immortal': { glow: '#00ffff', filter: 'grayscale(1) brightness(2) drop-shadow(0 0 20px #00ffff)' }
        };

        const skinData = skinMap[cleanSkin] || skinMap['gold'];

        if (typeof isPetRusted !== 'undefined' && isPetRusted) {
            root.style.setProperty('--pet-glow', '#553311');
            sprite.style.filter = 'grayscale(100%) brightness(0.4) drop-shadow(0 0 5px #553311)';
        } else {
            root.style.setProperty('--pet-glow', skinData.glow);
            sprite.style.filter = `${skinData.filter} drop-shadow(0 0 15px ${skinData.glow})`;
        }
    };

window.updateMascotEvolution = function() {
    const container = document.getElementById('dom-pet-container');
    if (!container) return;
    container.style.transform = `scale(1.2)`;
};

// Función desactivada: El nombre del Guardián es inmutable.
    window.namePet = async function(event) {
        return; // No hace absolutamente nada
    };

window.showPetMessage = function(text, duration = 5000) {
    const bubble = document.getElementById('pet-speech-bubble');
    if (!bubble) return;
    
    bubble.innerText = text;
    bubble.classList.add('active'); 
    
    if (window.petMessageTimeout) clearTimeout(window.petMessageTimeout);
    window.petMessageTimeout = setTimeout(() => {
        bubble.classList.remove('active');
    }, duration);
};

window.interactWithPet = async function() {
    const container = document.getElementById('dom-pet-container');
    if (!container) return;

    // 1. Animación de Salto
    container.classList.remove('jumping');
    void container.offsetWidth; 
    container.classList.add('jumping');
    setTimeout(() => container.classList.remove('jumping'), 600);
    
    // 2. Sonido Local
    const owlSound = document.getElementById('owl-real-sound');
    if(owlSound) {
        owlSound.currentTime = 0;
        owlSound.play().catch(e => console.log("Audio bloqueado por el navegador."));
    }
    if(navigator.vibrate) navigator.vibrate([50, 50, 50]);

    // 3. OBTENER NOTICIAS REALES DE LA BASE DE DATOS
    let newsMsg = "La Legión te observa. Mantén el foco.";
    
    try {
        const rand = Math.random();
        
        if (rand < 0.33) {
            const arenaSnap = await StoicQuest.db.collection('usuarios').orderBy('seasonPH', 'desc').limit(1).get();
            if (!arenaSnap.empty) {
                const topUser = arenaSnap.docs[0].data();
                newsMsg = `🏆 ${topUser.displayName} lidera la Arena con ${topUser.seasonPH} PH. ¡Supéralo!`;
            }
        } else if (rand < 0.66) {
            const agoraSnap = await StoicQuest.db.collection('public_reflections').where('status', '==', 'approved').orderBy('timestamp', 'desc').limit(1).get();
            if (!agoraSnap.empty) {
                const latestPost = agoraSnap.docs[0].data();
                newsMsg = `📜 ${latestPost.author} acaba de hablar en el Ágora. Ve a escuchar.`;
            }
        } else {
            const streak = StoicQuest.userState?.streak || 0;
            newsMsg = `🔥 Tu racha es de ${streak} días. No dejes que el fuego muera.`;
        }
    } catch (e) {
        console.log("Error obteniendo noticias del búho:", e);
    }

    window.showPetMessage(newsMsg, 5000);
};

// =========================================================
// FUNCIONES GLOBALES DE LA ZONA DE ENTROPÍA Y PAPIRO
// =========================================================

window.exportParchment = async function() {
    const btn = document.getElementById('btn-export');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Forjando Papiro...';
    btn.disabled = true;

    try {
        const user = StoicQuest.userState;
        if(!user) throw new Error("No hay datos de usuario.");

        document.getElementById('sc-username').innerText = user.displayName || 'GUERRERO';
        document.getElementById('sc-rank').innerText = user.rankTitle || 'INICIADO';
        document.getElementById('sc-streak').innerText = user.streak || 0;

        const shareCard = document.getElementById('share-card-container');
        shareCard.style.left = '0'; 
        shareCard.style.zIndex = '-1000';

        const canvas = await html2canvas(document.getElementById('share-card'), {
            backgroundColor: '#050505',
            scale: 2, 
            useCORS: true
        });

        shareCard.style.left = '-9999px'; 

        const link = document.createElement('a');
        link.download = `Legado_${user.displayName}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (e) {
        console.error(e);
        alert("Error al forjar el papiro. Asegúrate de estar conectado.");
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
};

// =========================================================
// 1. RENACIMIENTO (Soft Reset - Conserva PH y Reliquias)
// =========================================================
window.softReset = async function() {
    if(!confirm("⚠️ RENACIMIENTO: ¿Estás seguro de reiniciar tus misiones y tu racha? \n\nConservarás todo tu Honor (PH) y tus Reliquias intactas.")) return;
    
    try {
        await StoicQuest.db.collection('usuarios').doc(StoicQuest.auth.currentUser.uid).update({
            completedMissions:[],
            streak: 0,
            rankTitle: 'INICIADO'
        });
        alert("Has renacido. Tus misiones y racha vuelven a cero, pero tu Honor perdura.");
        location.reload();
    } catch(e) { 
        alert("Error: " + e.message); 
    }
};

// =========================================================
// 2. QUEMAR DIARIO
// =========================================================
window.resetReflectionsOnly = async function() {
    if(!confirm("🔥 ¿Quemar tu diario? Esto borrará todas tus reflexiones guardadas para siempre.")) return;
    try {
        const logsRef = StoicQuest.db.collection('usuarios').doc(StoicQuest.auth.currentUser.uid).collection('logs');
        const snapshot = await logsRef.get();
        const batch = StoicQuest.db.batch();
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
        alert("Tu diario ha sido reducido a cenizas.");
    } catch(e) { alert("Error: " + e.message); }
};

// =========================================================
// 3. JUICIO FINAL (Hard Reset - Borra PH, Conserva Reliquias)
// =========================================================
window.fullReset = async function() {
    if(!confirm("💀 JUICIO FINAL: ¿Estás seguro de borrar tu progreso Y TUS PUNTOS (PH)? \n\n(Tus reliquias, compras y estatus VIP se conservarán para siempre).")) return;
    if(!confirm("Última advertencia. Perderás todo tu Honor (PH) acumulado. ¿Proceder?")) return;
    
    try {
        await StoicQuest.db.collection('usuarios').doc(StoicQuest.auth.currentUser.uid).update({
            totalPH: 0, 
            seasonPH: 0, 
            spentPH: 0, 
            streak: 0,
            completedMissions:[], 
            // ELIMINAMOS inventory y equipped de aquí para que NUNCA se borren
            rankTitle: 'INICIADO'
        });
        alert("Has renacido. Tu progreso ha sido borrado, pero tus reliquias perduran.");
        location.reload(); 
    } catch(e) { 
        alert("Error: " + e.message); 
    }
};

// =========================================================
    // 1. CENTRADO PERFECTO (AHORA TE ACOMPAÑA A LA TIENDA)
    // =========================================================
    window.update3DView = function(viewId) {
        const pet = document.getElementById('dom-pet-container');
        if (!pet) return;
        const w = window.innerWidth;
        
        // Ahora el búho es visible en Inicio, Control, Armería y Arsenal
        if (['landing', 'settings', 'armory', 'arsenal'].includes(viewId)) {
            pet.style.display = 'flex';
            
            if (viewId === 'settings') {
                pet.style.top = '15%'; pet.style.left = '50%'; pet.style.transform = 'translateX(-50%) scale(1.2)';
            } else if (viewId === 'armory' || viewId === 'arsenal') {
                // En la tienda, flota a la derecha para que veas cómo le quedan las skins
                if (w > 900) {
                    pet.style.top = '30%'; pet.style.left = '85%'; pet.style.transform = 'translate(-50%, -50%) scale(1.2)'; 
                } else {
                    pet.style.top = '10%'; pet.style.left = '80%'; pet.style.transform = 'translateX(-50%) scale(0.8)';
                }
            } else {
                // INICIO
                if (w > 900) {
                    pet.style.top = '50%'; pet.style.left = '75%'; pet.style.transform = 'translate(-50%, -50%) scale(1.5)'; 
                } else {
                    pet.style.top = '15%'; pet.style.left = '50%'; pet.style.transform = 'translateX(-50%) scale(1.1)';
                }
            }
        } else {
            pet.style.display = 'none';
        }
    };

    // =========================================================
    // PREVISUALIZACIÓN DE RELIQUIAS (HOVER)
    // =========================================================
    window.previewRelic = function(itemId, type) {
        if (type === 'skin' && typeof window.setMascotSkin === 'function') {
            window.setMascotSkin(itemId); // Le pone la skin temporalmente
        }
    };

    window.clearPreview = function() {
        if (typeof window.setMascotSkin === 'function') {
            // Le devuelve la skin que realmente tiene equipada
            window.setMascotSkin(StoicQuest.userState?.equipped?.skin); 
        }
    };

// =========================================================
// 2. GLOBO DE DIÁLOGO ANIMADO
// =========================================================
window.showPetMessage = function(text, duration = 5000) {
    const bubble = document.getElementById('pet-speech-bubble');
    if (!bubble) return;
    
    bubble.innerText = text;
    bubble.classList.add('active'); 
    
    if (window.petMessageTimeout) clearTimeout(window.petMessageTimeout);
    window.petMessageTimeout = setTimeout(() => {
        bubble.classList.remove('active');
    }, duration);
};

// =========================================================
// 3. INTERACCIÓN (CLIC, SALTO Y SONIDO)
// =========================================================
window.interactWithPet = function() {
    const container = document.getElementById('dom-pet-container');
    if (!container) return;

    // 1. Animación de Salto
    container.classList.remove('jumping');
    void container.offsetWidth; 
    container.classList.add('jumping');
    setTimeout(() => container.classList.remove('jumping'), 600);
    
    // 2. Sonido Local (assets/buho.mp3)
    const owlSound = document.getElementById('owl-real-sound');
    if(owlSound) {
        owlSound.currentTime = 0;
        owlSound.play().catch(e => console.log("Audio bloqueado por el navegador."));
    }
    if(navigator.vibrate) navigator.vibrate([50, 50, 50]);

    // 3. Mensaje de Estado al tocarlo
    const user = StoicQuest.userState;
    const rank = user?.rankTitle || 'INICIADO';
    const ph = user?.totalPH || 0;
    window.showPetMessage(`Rango: ${rank}\nHonor: ${ph} PH\nSigue forjando tu legado.`, 4000);
};

// =========================================================
    // 4. EL INFORMANTE (INTELIGENCIA Y NOTIFICACIONES)
    // =========================================================
    window.startPetAI = function(userName) {
        if (window.petAIStarted) return;
        window.petAIStarted = true;

        setTimeout(() => {
            window.showPetMessage(`Bienvenido a la Corte, ${userName.split(' ')[0]}.`, 5000);
        }, 1500);

        if (StoicQuest.db) {
            // Escuchar los últimos 5 posts para notificaciones
            StoicQuest.db.collection('public_reflections')
                .where('status', '==', 'approved')
                .orderBy('timestamp', 'desc')
                .limit(5)
                .onSnapshot(snap => {
                    if (snap.empty) return;
                    
                    // Lógica del Globo Rojo (Badge)
                    const lastVisit = localStorage.getItem('lastAgoraVisit') || 0;
                    let unreadCount = 0;
                    let latestImportantPost = null;

                    snap.docs.forEach(doc => {
                        const post = doc.data();
                        const postTime = post.timestamp ? post.timestamp.toMillis() : Date.now();
                        
                        if (postTime > lastVisit && post.uid !== StoicQuest.auth.currentUser?.uid) {
                            unreadCount++;
                            // Guardar el post más reciente si es importante (Debate, Decreto o Ad)
                            if (post.tag === 'DEBATE' || post.tag === 'DECRETO' || post.tag === 'PUBLICIDAD') {
                                if (!latestImportantPost || postTime > latestImportantPost.time) {
                                    latestImportantPost = { ...post, time: postTime };
                                }
                            }
                        }
                    });

                    // Actualizar el Badge en el menú
                    const badge = document.getElementById('agora-badge');
                    if (badge) {
                        if (unreadCount > 0) {
                            badge.innerText = unreadCount;
                            badge.classList.add('active');
                        } else {
                            badge.classList.remove('active');
                        }
                    }

                    // El Búho anuncia el post importante
                    if (latestImportantPost) {
                        setTimeout(() => {
                            let msg = "";
                            if (latestImportantPost.tag === 'DEBATE') msg = `⚖️ ${latestImportantPost.author} ha convocado al Tribunal.`;
                            else if (latestImportantPost.tag === 'DECRETO') msg = `📢 El Mentor ha emitido un Decreto Oficial.`;
                            else if (latestImportantPost.tag === 'PUBLICIDAD') msg = `💎 Nueva recomendación en la Corte.`;
                            
                            if (typeof window.showPetMessage === 'function') window.showPetMessage(msg, 6000);
                            if (window.FX_ENGINE) window.FX_ENGINE.playSound('border_gold');
                        }, 5000); // Espera 5 segundos para no asustar al usuario
                    }
                });
        }
    };

// =========================================================
// RECLAMAR TRIBUTO DIARIO
// =========================================================
window.claimDailyTribute = async function(event) {
    if (event) event.stopPropagation(); // Evita que el búho salte al hacer clic en el botón
    
    if (!StoicQuest.auth.currentUser) return;
    const uid = StoicQuest.auth.currentUser.uid;
    const btn = document.getElementById('btn-daily-tribute');
    
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> RECLAMANDO...';

    try {
        const today = new Date().toDateString();
        
        // Sumar 10 PH y guardar la fecha de hoy
        await StoicQuest.db.collection('usuarios').doc(uid).update({
            totalPH: firebase.firestore.FieldValue.increment(10),
            seasonPH: firebase.firestore.FieldValue.increment(10),
            lastTributeDate: today
        });
        
        // Efectos visuales de victoria
        if(window.FX_ENGINE) window.FX_ENGINE.playSound('border_gold');
        if(window.showPetMessage) window.showPetMessage("Tributo aceptado. +10 PH añadidos a tu legado.", 4000);
        
        // Ocultar el botón hasta mañana
        btn.style.display = 'none';
        
    } catch (e) {
        console.error("Error al reclamar tributo:", e);
        alert("Los dioses están ocupados. Intenta de nuevo.");
        btn.disabled = false;
        btn.innerHTML = '🎁 RECLAMAR TRIBUTO (+10 PH)';
    }
};