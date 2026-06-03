// =========================================================
// MÓDULO DEL CÓDICE (DIARIO Y REFLEXIÓN) - APOTEOSIS ✨
// =========================================================
StoicQuest.Codex = (function() {
    let quoteEl, authorEl, inputEl, explanationEl;
    let currentQuote = {};
    let typewriterInterval;
    let isTyping = false;

    function init() {
        quoteEl = document.getElementById('reflection-quote');
        authorEl = document.getElementById('reflection-author');
        inputEl = document.getElementById('reflection-input');
        explanationEl = document.getElementById('reflection-explanation');
        
        if ('speechSynthesis' in window) {
            speechSynthesis.getVoices();
            speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
        }

        const codexContent = document.querySelector('.codex-content');
        if(codexContent) {
            codexContent.addEventListener('click', skipTypewriter);
            codexContent.style.cursor = 'pointer';
        }

        // NUEVO: Escuchar cada vez que el usuario escribe
        if(inputEl) {
            inputEl.addEventListener('input', handleInput);
        }
    }

    // --- NUEVO: LÓGICA DE AUTO-GUARDADO Y MEDIDOR ---
    function handleInput() {
        const text = inputEl.value;
        
        // 1. Auto-Guardado de Emergencia en el navegador
        localStorage.setItem('stoic_draft', text);

        // 2. Medidor de Profundidad (Gamificación)
        const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
        const bar = document.getElementById('depth-bar');
        const status = document.getElementById('depth-status');

        if (!bar || !status) return;

        if (words === 0) {
            bar.style.width = '0%'; bar.style.background = '#555'; bar.style.boxShadow = 'none';
            status.innerText = 'VACÍO'; status.style.color = '#888';
        } else if (words < 10) {
            bar.style.width = '30%'; bar.style.background = '#cd7f32'; bar.style.boxShadow = 'none';
            status.innerText = 'SUPERFICIAL'; status.style.color = '#cd7f32';
        } else if (words < 25) {
            bar.style.width = '65%'; bar.style.background = '#C0C0C0'; bar.style.boxShadow = 'none';
            status.innerText = 'REFLEXIVO'; status.style.color = '#C0C0C0';
        } else {
            bar.style.width = '100%'; bar.style.background = '#FFD700'; bar.style.boxShadow = '0 0 15px #FFD700';
            status.innerText = 'PROFUNDO ✨'; status.style.color = '#FFD700';
        }
    }

    function skipTypewriter() {
        if (isTyping && currentQuote.quote) {
            clearInterval(typewriterInterval);
            quoteEl.innerText = currentQuote.quote;
            authorEl.innerText = currentQuote.author;
            
            if (explanationEl && currentQuote.explanation) {
                explanationEl.innerHTML = `
                    <strong style="color:#fff;">LA LECCIÓN:</strong> ${currentQuote.explanation}<br><br>
                    <strong style="color:var(--gold); font-family:'Orbitron';">EL DILEMA:</strong> ${currentQuote.question || '¿Cómo aplicarás esto hoy?'}
                `;
                explanationEl.classList.add('visible');
            }
            isTyping = false;
        }
    }

    function render() {
        if (!quoteEl || typeof REFLECTIONS_DB === 'undefined') return;
        
        const item = REFLECTIONS_DB[Math.floor(Math.random() * REFLECTIONS_DB.length)];
        currentQuote = item;

        if(typewriterInterval) clearInterval(typewriterInterval);
        isTyping = true;
        quoteEl.innerText = "";
        authorEl.innerText = "";
        if(explanationEl) {
            explanationEl.classList.remove('visible');
            explanationEl.innerHTML = "";
        }

        // NUEVO: Recuperar borrador si existe
        const draft = localStorage.getItem('stoic_draft');
        if (draft) {
            inputEl.value = draft;
            handleInput(); // Actualizar medidor
        } else {
            inputEl.value = "";
            inputEl.placeholder = "Escribe tu reflexión aquí. Solo los dioses te leen...";
            handleInput(); // Resetear medidor
        }

        let i = 0;
        typewriterInterval = setInterval(() => {
            if (i < item.quote.length) {
                quoteEl.innerText += item.quote.charAt(i);
                i++;
            } else {
                skipTypewriter();
            }
        }, 35);
    }

    function speak() {
        if ('speechSynthesis' in window && currentQuote.quote) {
            speechSynthesis.cancel(); // Callar cualquier audio anterior
            
            const textToSpeak = `${currentQuote.quote}. ${currentQuote.explanation}`;
            const utterance = new SpeechSynthesisUtterance(textToSpeak);
            
            const voices = speechSynthesis.getVoices();
            
            // BÚSQUEDA INTELIGENTE DE VOCES MASCULINAS POR DISPOSITIVO
            let wiseVoice = voices.find(v => 
                v.lang.startsWith('es') && 
                (v.name.includes('Jorge') ||       // Voz masculina en iOS/Mac
                 v.name.includes('Diego') ||       // Voz masculina alternativa iOS/Mac
                 v.name.includes('Pablo') ||       // Voz masculina en Windows
                 v.name.includes('es-es-x-smd') || // Voz masculina en Android (Google TTS)
                 v.name.includes('es-us-x-smd') || // Voz masculina latina en Android
                 v.name.toLowerCase().includes('male') || 
                 v.name.toLowerCase().includes('hombre'))
            );

            // Si el celular no tiene ninguna de esas, agarra la primera en español que encuentre
            if (!wiseVoice) {
                wiseVoice = voices.find(v => v.lang.startsWith('es'));
            }
            
            if (wiseVoice) utterance.voice = wiseVoice;
            
            // EL FILTRO DE SABIO ANCIANO (Aplica para cualquier voz)
            utterance.pitch = 0.3; // Tono aún más grave (0 a 2)
            utterance.rate = 0.85; // Velocidad pausada y reflexiva (0.1 a 10)
            
            speechSynthesis.speak(utterance);
        } else {
            alert("Tu navegador no soporta la voz de los sabios.");
        }
    }


    // GUARDAR SOLO EN PRIVADO (Con recompensa dinámica)
    async function save() {
        const text = inputEl.value.trim();
        if (!text) return alert("Un pergamino vacío no forja el carácter. Escribe tu reflexión.");
        if (!StoicQuest.auth || !StoicQuest.auth.currentUser) return alert("Debes iniciar sesión.");

        // Calcular puntos basados en la profundidad
        const words = text.split(/\s+/).filter(w => w.length > 0).length;
        let earnedPH = 0;
        let depthLabel = "";
        
        if (words < 10) { earnedPH = 1; depthLabel = "Superficial"; }
        else if (words < 25) { earnedPH = 3; depthLabel = "Reflexiva"; }
        else { earnedPH = 5; depthLabel = "Profunda ✨"; }

        const uid = StoicQuest.auth.currentUser.uid;
        const btn = document.querySelector('.action-btn[title="Guardar en mi Bóveda Privada"]');
        if(btn) { btn.disabled = true; btn.style.opacity = 0.5; }

        try {
            const batch = StoicQuest.db.batch();
            const userRef = StoicQuest.db.collection('usuarios').doc(uid);
            const logRef = userRef.collection('logs').doc();

            // 1. Guardar el log
            batch.set(logRef, {
                type: 'daily_reflection',
                quote: currentQuote.quote,
                author: currentQuote.author,
                text: text,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });

            // 2. Otorgar los puntos dinámicos
            batch.update(userRef, {
                totalPH: firebase.firestore.FieldValue.increment(earnedPH),
                seasonPH: firebase.firestore.FieldValue.increment(earnedPH)
            });

            await batch.commit();

            inputEl.value = "";
            localStorage.removeItem('stoic_draft'); 
            handleInput(); 

            if (typeof window.showOracleFeedback === 'function') {
                window.showOracleFeedback();
                // Pequeño toast para avisar los puntos ganados
                setTimeout(() => alert(`Reflexión ${depthLabel} guardada. Has ganado +${earnedPH} PH.`), 1000);
            } else {
                alert(`Reflexión ${depthLabel} guardada. +${earnedPH} PH.`);
            }
        } catch (error) {
            console.error(error); alert("Error al guardar en la Bóveda.");
        } finally {
            if(btn) { btn.disabled = false; btn.style.opacity = 1; }
        }
    }

    // GUARDAR EN PRIVADO Y PUBLICAR EN EL ÁGORA (Recompensa Dinámica + Bonus)
    async function saveAndPublish() {
        const text = inputEl.value.trim();
        if (!text) return alert("Un pergamino vacío no forja el carácter.");
        if (!StoicQuest.auth || !StoicQuest.auth.currentUser) return alert("Debes iniciar sesión.");

        // Calcular puntos basados en la profundidad + 5 de Bonus por compartir
        const words = text.split(/\s+/).filter(w => w.length > 0).length;
        let basePH = 0;
        if (words < 10) basePH = 1;
        else if (words < 25) basePH = 3;
        else basePH = 5;
        
        const totalEarnedPH = basePH + 5; // Bonus del Ágora

        const uid = StoicQuest.auth.currentUser.uid;
        const btn = document.querySelector('.action-btn[title="Guardar y Compartir en el Ágora"]');
        if(btn) { btn.disabled = true; btn.style.opacity = 0.5; }

        try {
    const batch = StoicQuest.db.batch();
    const userRef = StoicQuest.db.collection('usuarios').doc(uid); // Declarado UNA sola vez aquí

    // 1. Guardar en Bóveda Privada
    const logRef = userRef.collection('logs').doc();
    batch.set(logRef, {
        type: 'daily_reflection',
        quote: currentQuote.quote,
        author: currentQuote.author,
        text: text,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });

    // 2. Publicar en el Ágora
    const publicRef = StoicQuest.db.collection('public_reflections').doc();
    batch.set(publicRef, {
        uid: uid,
        author: StoicQuest.userState.displayName,
        text: `Reflexión sobre ${currentQuote.author}:\n"${text}"`,
        tag: 'SABIDURÍA',
        status: 'approved',
        reactions: { fire: [] },
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });

    // 3. Recompensar al usuario (+5 PH) por aportar a la comunidad
    // const userRef = StoicQuest.db.collection('usuarios').doc(uid); // <-- CORRECCIÓN: Comentado porque ya existe (línea 3). Se usa la misma referencia.
    batch.update(userRef, {
        totalPH: firebase.firestore.FieldValue.increment(5),
        seasonPH: firebase.firestore.FieldValue.increment(5)
    });

    // Ejecutar las 3 operaciones al mismo tiempo
    await batch.commit();

    inputEl.value = "";
    localStorage.removeItem('stoic_draft'); // Limpiar borrador
    handleInput(); // Resetear medidor

    if (typeof window.showOracleFeedback === 'function') window.showOracleFeedback();
    else alert("Reflexión guardada y compartida con la Legión (+5 PH).");

} catch (error) {
    console.error(error);
    alert("Error al guardar y publicar.");
} finally {
    if (typeof btn !== 'undefined' && btn) { // Pequeña seguridad extra: verificar que btn exista antes de acceder
        btn.disabled = false;
        btn.style.opacity = 1;
    }
}
// Cierre de la función contenedora (asumida)
}

function next() {
    speechSynthesis.cancel(); // Callar al sabio si pasamos a la siguiente
    render();
}

// Exponer TODAS las funciones al entorno global
return { init, render, save, saveAndPublish, speak, next };
})();