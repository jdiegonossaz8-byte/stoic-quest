// =========================================================
// MÓDULO DE LA ARENA - TEMPORADAS Y RANKING BLINDADO ⚔️
// =========================================================
StoicQuest.Arena = (function() {
    let arenaListener = null;
    let currentTop3 = []; 

    const SEASON_DATA =[
        { name: "TEMPORADA I: EL ORIGEN", color: "#cccccc", theme: "theme-0" },   
        { name: "TEMPORADA II: LA FORJA", color: "#ff4500", theme: "theme-1" },   
        { name: "TEMPORADA III: EL DESPERTAR", color: "#00ff88", theme: "theme-2" }, 
        { name: "TEMPORADA IV: EL FÉNIX", color: "#dc143c", theme: "theme-3" },   
        { name: "TEMPORADA V: LA TORMENTA", color: "#00bfff", theme: "theme-4" }, 
        { name: "TEMPORADA VI: EL TITÁN", color: "#a9a9a9", theme: "theme-5" },   
        { name: "TEMPORADA VII: EL ECLIPSE", color: "#8a2be2", theme: "theme-6" },
        { name: "TEMPORADA VIII: EL LOBO", color: "#add8e6", theme: "theme-7" },  
        { name: "TEMPORADA IX: EL ORÁCULO", color: "#48d1cc", theme: "theme-8" }, 
        { name: "TEMPORADA X: LA SANGRE", color: "#8b0000", theme: "theme-9" },   
        { name: "TEMPORADA XI: EL ABISMO", color: "#00ffff", theme: "theme-10" }, 
        { name: "TEMPORADA XII: LA APOTEOSIS", color: "#FFD700", theme: "theme-11" } 
    ];

    function getSoulsHTML(equippedData) {
        if (!equippedData) return '';
        let html = '';
        const SHOP = window.SHOP_ITEMS ||[];
        
        if (equippedData.skin) {
            const item = SHOP.find(i => i.id === equippedData.skin);
            if (item) html += `<div class="artifact-soul" style="width:20px; height:20px; font-size:0.6rem; border-color:#00ffff; box-shadow:0 0 10px #00ffff;" title="${item.name}">${item.icon}</div>`;
        }
        if (equippedData.border) {
            const item = SHOP.find(i => i.id === equippedData.border);
            if (item) html += `<div class="artifact-soul" style="width:20px; height:20px; font-size:0.6rem; border-color:#ff4500; box-shadow:0 0 10px #ff4500;" title="${item.name}">${item.icon}</div>`;
        }
        return html;
    }

    function podiumCardHTML(u, rank) {
        const rankData = {
            1: { icon: '👑', color: 'var(--gold)', height: '100%' },
            2: { icon: '🥈', color: '#C0C0C0', height: '85%' },
            3: { icon: '🥉', color: '#CD7F32', height: '75%' }
        };
        const { icon, color, height } = rankData[rank];
        
        const avatarObj = window.AVATAR_DB ? window.AVATAR_DB.find(a => a.id === u.avatarId) : null;
        const avatarUrl = avatarObj ? avatarObj.img : 'assets/avatars/zenon.jpg';
        
        const borderClass = (u.equipped?.border && typeof RELIC_EFFECTS !== 'undefined' && RELIC_EFFECTS[u.equipped.border]) ? RELIC_EFFECTS[u.equipped.border].aura : '';
        const titleObj = window.SHOP_ITEMS ? window.SHOP_ITEMS.find(i => i.id === u.equipped?.title) : null;
        const displayTitle = titleObj ? titleObj.name : (u.rankTitle || 'INICIADO');
        const soulsHTML = getSoulsHTML(u.equipped);

        const streak = u.streak || 0;
        const rachaClass = streak > 7 ? 'aura-racha' : ''; 
        const isElite = titleObj && titleObj.price === 'PREMIUM';
        const eliteClass = isElite ? 'post-elite' : ''; 

        const eliteFX = typeof window.getEliteFXClass === 'function' ? window.getEliteFXClass(u.equipped) : '';

        return `
        <div class="podium-card rank-${rank} ${eliteClass}" style="height: ${height};">
            <div class="rank-icon">${icon}</div>
            <div class="podium-avatar-box ${borderClass} ${rachaClass} ${eliteFX}" style="border-color: ${color}; box-shadow: 0 0 15px ${color}; position: relative; overflow: visible;">
                <img src="${avatarUrl}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;" alt="${u.displayName}" onerror="this.src='https://ui-avatars.com/api/?name=${u.displayName}&background=111&color=fff'">
                <div class="artifact-badge-container" style="bottom: -10px; right: -15px;">${soulsHTML}</div>
            </div>
            <div class="podium-name" style="margin-top: 10px;">${u.displayName}</div>
            <div class="legion-title" style="margin-bottom:5px; color: ${titleObj ? '#00ffff' : 'var(--gold)'};">${displayTitle}</div>
            <div class="podium-score" style="color: ${color};">${u.seasonPH || 0} PH</div>
        </div>`;
    }

    function renderLuxuryPodium(top3) {
        currentTop3 = top3; 
        const container = document.getElementById('podium-area');
        if (!container) return;
        
        if (top3.length === 0) {
            container.innerHTML = "<p style='color:#888; text-align:center;'>La Arena espera a sus primeros campeones.</p>";
            return;
        }

        const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean); 
        container.innerHTML = podiumOrder.map((u) => {
            const rank = u.id === top3[0].id ? 1 : (u.id === top3[1]?.id ? 2 : 3);
            return podiumCardHTML(u, rank);
        }).join('');
    }

    function renderLiveList(users) {
        const list = document.getElementById('leaderboard-list');
        if (!list) return;
        
        const currentUserId = StoicQuest.auth.currentUser?.uid;
        
        list.innerHTML = users.map((u, i) => {
            const isMe = u.id === currentUserId;
            const actualRank = i + 4; 
            const avatarObj = window.AVATAR_DB ? window.AVATAR_DB.find(a => a.id === u.avatarId) : null;
            const avatarUrl = avatarObj ? avatarObj.img : 'assets/avatars/zenon.jpg';

            const borderClass = (u.equipped?.border && typeof RELIC_EFFECTS !== 'undefined' && RELIC_EFFECTS[u.equipped.border]) ? RELIC_EFFECTS[u.equipped.border].aura : '';
            const titleObj = window.SHOP_ITEMS ? window.SHOP_ITEMS.find(item => item.id === u.equipped?.title) : null;
            const displayTitle = titleObj ? titleObj.name : (u.rankTitle || 'INICIADO');
            const soulsHTML = getSoulsHTML(u.equipped);

            const streak = u.streak || 0;
            const rachaClass = streak > 7 ? 'aura-racha' : ''; 
            const isElite = titleObj && titleObj.price === 'PREMIUM';
            const eliteClass = isElite ? 'post-elite' : ''; 

            const eliteFX = typeof window.getEliteFXClass === 'function' ? window.getEliteFXClass(u.equipped) : '';

            return `
            <div class="legion-row ${isMe ? 'is-me' : ''} ${eliteClass}">
                <div class="legion-rank-num">#${actualRank}</div>
                <div class="legion-user-info">
                    <div class="${borderClass} ${rachaClass} ${eliteFX}" style="width: 45px; height: 45px; border-radius: 50%; border: 2px solid ${isMe ? 'var(--gold)' : '#555'}; position: relative; overflow: visible;">
                        <img src="${avatarUrl}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;" onerror="this.src='https://ui-avatars.com/api/?name=${u.displayName}&background=111&color=fff'">
                        <div class="artifact-badge-container" style="bottom: -5px; right: -10px;">${soulsHTML}</div>
                    </div>
                    <div class="legion-name-box" style="margin-left: 15px;">
                        <span class="legion-name">${u.displayName} ${isMe ? '(TÚ)' : ''}</span>
                        <span class="legion-title" style="color: ${titleObj ? '#00ffff' : 'var(--gold)'};">${displayTitle}</span>
                    </div>
                </div>
                <div class="legion-score">${u.seasonPH || 0}</div>
            </div>`;
        }).join('');
    }

    function updateStickyFooter(users) {
        const me = StoicQuest.userState;
        if (!me || !StoicQuest.auth.currentUser) return;
        
        const myId = StoicQuest.auth.currentUser.uid;
        const myRankIndex = users.findIndex(u => u.id === myId);
        
        document.getElementById('my-position').innerText = myRankIndex !== -1 ? `#${myRankIndex + 1}` : '?';
        document.getElementById('my-points-display').innerText = `${me.seasonPH || 0} PH`;

        const rivalEl = document.getElementById('next-rival-gap');
        if (!rivalEl) return;

        if (myRankIndex > 0) {
            const rival = users[myRankIndex - 1];
            const diff = rival.seasonPH - (me.seasonPH || 0);
            rivalEl.innerHTML = `<span class="nemesis-label">OBJETIVO</span> Aplasta a <strong>${rival.displayName}</strong> (+${diff} PH)`;
        } else if (myRankIndex === 0) {
            rivalEl.innerHTML = `<span style="color:var(--gold); font-weight:bold;">👑 ERES EL REY DE LA LEGIÓN</span>`;
        } else {
            rivalEl.innerText = "Gana puntos para entrar al ranking.";
        }
    }

    // --- ANALIZADOR DE ALMAS (CORREGIDO Y SEGURO) ---
    function updateSoulAnalyzer() {
        const me = StoicQuest.userState;
        if (!me) return;

        const ph = me.totalPH || 0;
        const archetypeEl = document.getElementById('user-archetype');
        
        if (ph > 5000) archetypeEl.innerText = "TITÁN IMPARABLE";
        else if (ph > 2000) archetypeEl.innerText = "SABIO DE GUERRA";
        else if (ph > 500) archetypeEl.innerText = "ESPARTANO FÉRREO";
        else archetypeEl.innerText = "SANGRE NUEVA";

        const missionsCount = me.completedMissions ? me.completedMissions.length : 0;
        const actionPercent = Math.min(100, (missionsCount / 100) * 100 + 10); 
        const wisdomPercent = Math.min(100, (ph / 1000) * 100 + 10); 

        // Inyección segura mediante Variables CSS
        const actionBar = document.getElementById('bar-action');
        const wisdomBar = document.getElementById('bar-wisdom');
        
        if (actionBar) actionBar.style.setProperty('--bar-width', `${actionPercent}%`);
        if (wisdomBar) wisdomBar.style.setProperty('--bar-width', `${wisdomPercent}%`);
    }

    function startLiveTicker() {
        const ticker = document.getElementById('ticker-content');
        if (!ticker) return;
        const events =[
            "🔥 <b style='color:var(--gold)'>Marco</b> acaba de completar 'Bautismo Helado'.",
            "⚔️ <b style='color:var(--gold)'>Séneca</b> ha reclamado el 1er lugar en la Arena.",
            "📜 <b style='color:var(--gold)'>Atenea</b> compartió una reflexión profunda en el Ágora.",
            "💎 <b style='color:var(--gold)'>Leónidas</b> forjó su armadura a material Diamante.",
            "👁️ El Oráculo observa a la Legión. La disciplina es la única salida."
        ];
        ticker.innerHTML = [...events, ...events].map(e => `<span class="news-item">${e}</span>`).join('');
    }

    function updateSeasonTimer() {
        const timerEl = document.getElementById('season-timer');
        const titleEl = document.getElementById('season-title-display');
        const bgEl = document.querySelector('.colosseum-bg');
        
        const now = new Date();
        const currentMonth = now.getMonth(); 
        const seasonInfo = SEASON_DATA[currentMonth];
        
        if (titleEl) {
            titleEl.innerText = seasonInfo.name;
            titleEl.style.color = seasonInfo.color;
        }
        if (bgEl) {
            bgEl.className = `colosseum-bg ${seasonInfo.theme}`;
        }

        if (!timerEl) return;

        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
        const diff = endOfMonth - now;
        
        const adminBtn = document.getElementById('admin-end-season-btn');
        const currentUser = StoicQuest.auth.currentUser;
        const isAdmin = currentUser && currentUser.email === 'ghost2.7@outlook.com';

        if (diff <= 0) {
            timerEl.innerText = "TEMPORADA FINALIZADA";
            if (isAdmin && adminBtn) {
                adminBtn.style.display = 'block';
                adminBtn.innerHTML = "⚠️ REPARTIR PREMIOS Y REINICIAR ARENA ⚠️";
                adminBtn.style.animation = "pulseBadge 1s infinite";
                adminBtn.style.background = "#ff4444";
                adminBtn.style.padding = "15px 30px";
            }
        } else {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            timerEl.innerText = `${days} DÍAS y ${hours} HRS`;
            if (isAdmin && adminBtn) adminBtn.style.display = 'block';
        }
    }

    async function endSeason() {
        if (!confirm("⚠️ ADMIN: ¿Finalizar la temporada? \n\nSe dejarán los regalos pendientes para los ganadores, se anunciará en el Ágora y se reiniciará la Arena.")) return;
        
        const btn = document.getElementById('admin-end-season-btn');
        btn.innerText = "FORJANDO PREMIOS...";
        btn.disabled = true;

        try {
            const seasonName = document.getElementById('season-title-display').innerText || "LA TEMPORADA";

            let winner1 = currentTop3[0] ? currentTop3[0].displayName : 'Nadie';
            let winner2 = currentTop3[1] ? currentTop3[1].displayName : 'Nadie';
            let winner3 = currentTop3[2] ? currentTop3[2].displayName : 'Nadie';

            // 1. Dejar el "Regalo Pendiente" en la base de datos de los ganadores
            const currentMonth = new Date().getMonth(); // 0 a 11
            const seasonalRelicId = `border_season_${currentMonth}`;

            if (currentTop3[0]) {
                await StoicQuest.db.collection('usuarios').doc(currentTop3[0].id).update({ 
                    pendingReward: { rank: 1, title: 'title_god', titleName: 'DEUS EX MACHINA', ph: 5000, season: seasonName, extraRelic: seasonalRelicId } 
                }); 
            }
            if (currentTop3[1]) {
                await StoicQuest.db.collection('usuarios').doc(currentTop3[1].id).update({ 
                    pendingReward: { rank: 2, title: 'title_titan', titleName: 'Titán de Acero', ph: 2500, season: seasonName } 
                }); 
            }
            if (currentTop3[2]) {
                await StoicQuest.db.collection('usuarios').doc(currentTop3[2].id).update({ 
                    pendingReward: { rank: 3, title: 'title_wanderer', titleName: 'El Errante', ph: 1000, season: seasonName } 
                }); 
            }

            const mensajeAgora = `🏆 ¡LA TEMPORADA HA CONCLUIDO! 🏆\n\nLos dioses han hablado. Honor y gloria a los campeones:\n\n🥇 1er Lugar: ${winner1}\n🥈 2do Lugar: ${winner2}\n🥉 3er Lugar: ${winner3}\n\nSus recompensas los esperan. La Arena ha sido limpiada. ¡Que comience la nueva guerra!`;
            
            await StoicQuest.db.collection('public_reflections').add({
                uid: StoicQuest.auth.currentUser.uid,
                author: '📜 EL ORÁCULO (SISTEMA)',
                text: mensajeAgora,
                tag: 'DESTINO',
                status: 'approved',
                reactions: { fire: [], mind: [], shield:[] }, // <-- AQUÍ ESTABA EL CORTE
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });

            // 3. Reiniciar seasonPH de TODOS los usuarios a 0 (Procesamiento en bloques de 400)
            const allUsers = await StoicQuest.db.collection('usuarios').get();
            const usersArray = allUsers.docs;
            const chunkSize = 400;

            for (let i = 0; i < usersArray.length; i += chunkSize) {
                const chunk = usersArray.slice(i, i + chunkSize);
                const chunkBatch = StoicQuest.db.batch();
                
                chunk.forEach(doc => {
                    chunkBatch.update(doc.ref, { seasonPH: 0 });
                });
                
                await chunkBatch.commit();
            }
            
            // 4. Generar texto para Redes Sociales
            const textoRedes = `🏆 ¡TENEMOS CAMPEONES EN STOICQUEST! 🏆\n\n🥇 ${winner1}\n🥈 ${winner2}\n🥉 ${winner3}\n\nLa nueva temporada acaba de empezar. ¿Tienes la disciplina para ser el próximo Rey de la Arena? Únete a la Legión en el link de mi bio. ⚔️🔥 #Estoicismo #Disciplina #StoicQuest`;
            
            navigator.clipboard.writeText(textoRedes);

            alert("✅ ¡Temporada finalizada!\n\n1. Premios entregados.\n2. Anuncio publicado en el Ágora.\n3. El texto para tus Redes Sociales ha sido COPIADO a tu portapapeles. ¡Ve a Instagram/TikTok y pégalo!");
            
        } catch (error) {
            console.error("Error al finalizar temporada:", error);
            alert("Error: " + error.message);
        } finally {
            btn.innerText = "👑 ADMIN: FINALIZAR TEMPORADA";
            btn.disabled = false;
        }
    }

    // 8. BUCLE VIRAL (COMPARTIR RANGO)
    function shareRank() {
        const me = StoicQuest.userState;
        if (!me) return;

        const rankText = document.getElementById('my-position').innerText;
        const ph = me.seasonPH || 0;
        const title = me.rankTitle || 'INICIADO';
        
        // El texto persuasivo que se copiará
        const shareText = `Soy el Rango ${rankText} (${title}) en la Arena de StoicQuest con ${ph} PH. 🏛️⚔️\n\n¿Tienes la disciplina para superarme? Únete a la Legión aquí: https://stoicquest-ea084.web.app`;

        // Copiar al portapapeles
        navigator.clipboard.writeText(shareText).then(() => {
            // Efecto visual de éxito
            const flash = document.createElement('div');
            flash.className = 'screen-effect flash-gold';
            document.body.appendChild(flash);
            setTimeout(() => flash.remove(), 1000);
            
            if(window.FX_ENGINE) window.FX_ENGINE.playSound('border_gold');
            
            alert("📜 ¡Mensaje copiado al portapapeles!\n\nPégalo en tus redes sociales (WhatsApp, Twitter, Instagram) para desafiar a tus amigos y expandir la Legión.");
        }).catch(err => {
            console.error("Error al copiar: ", err);
            alert("Tu navegador bloqueó la acción de copiar. Intenta de nuevo.");
        });
    }

    // INICIALIZACIÓN Y CARGA TÁCTICA (AHORRO EXTREMO DE FIREBASE)
    async function loadLeaderboard() {
        const list = document.getElementById('leaderboard-list');
        if (list) list.innerHTML = "<div style='text-align:center; padding:20px; color:#888;'><i class='fas fa-circle-notch fa-spin'></i> Invocando a la Legión...</div>";

        try {
            // Usamos .get() en lugar de .onSnapshot para no gastar lecturas en tiempo real
            const snapshot = await StoicQuest.db.collection('usuarios')
                .orderBy('seasonPH', 'desc')
                .limit(50)
                .get();

            const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            const top3 = users.slice(0, 3);
            const theRest = users.slice(3);

            renderLuxuryPodium(top3);
            renderLiveList(theRest);
            
            if (StoicQuest.userState) {
                updateStickyFooter(users);
                updateSoulAnalyzer();
            }
        } catch (error) {
            console.error("Error al cargar la Arena:", error);
            if (list) list.innerHTML = "<div style='color:red; text-align:center;'>Error al conectar con el Coliseo.</div>";
        }
    }

// inicializacion 
    function init() {
        // Mostrar botón de Admin solo si eres tú
        const currentUser = StoicQuest.auth.currentUser;
        if (currentUser && currentUser.email === 'ghost2.7@outlook.com') {
            const adminBtn = document.getElementById('admin-end-season-btn');
            if (adminBtn) adminBtn.style.display = 'block';
        }

        updateSeasonTimer();
        setInterval(updateSeasonTimer, 60000); // El reloj local no gasta Firebase

        loadLeaderboard(); // Carga la lista 1 sola vez al entrar
        startLiveTicker();
    }

    // Exponemos loadLeaderboard por si quieres poner un botón de "Actualizar" en el HTML luego
    return { init, endSeason, shareRank, loadLeaderboard };
})();