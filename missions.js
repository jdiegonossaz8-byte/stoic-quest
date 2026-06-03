// =========================================================
// STOIC QUEST - EL CAMINO DEL HÉROE (MISIONES PREMIUM)
// =========================================================
StoicQuest.Missions = (function() {

    // BASE DE DATOS DE LAS 100 MISIONES
    const MISIONES_DB =[
        // FASE I: EL RECLUTA (15 Misiones | Disciplina Fundamental)
        { id: 1, fase: 1, puntos: 10, titulo: "Cama Militar", desc: "El primer acto de orden del día. Hazla con precisión." },
        { id: 2, fase: 1, puntos: 15, titulo: "Bautismo Helado", desc: "60 segundos de ducha con agua completamente fría. Concéntrate en la respiración." },
        { id: 3, fase: 1, puntos: 15, titulo: "Amanecer Analógico", desc: "La primera hora del día sin pantallas. Lee, medita o simplemente observa." },
        { id: 4, fase: 1, puntos: 10, titulo: "El Templo Limpio", desc: "Bebe 2 litros de agua. El cuerpo es el recipiente de la mente." },
        { id: 5, fase: 1, puntos: 20, titulo: "El Sudor Paga", desc: "45 minutos de ejercicio intenso. Honra tu cuerpo con esfuerzo." },
        { id: 6, fase: 1, puntos: 15, titulo: "Nutrición Mental", desc: "Lee 15 páginas de un libro de filosofía, ciencia o historia." },
        { id: 7, fase: 1, puntos: 10, titulo: "Baño de Sol", desc: "Recibe 10 minutos de luz solar directa en la mañana." },
        { id: 8, fase: 1, puntos: 15, titulo: "Postura Imperial", desc: "Camina con la espalda recta y la mirada al frente durante todo el día." },
        { id: 9, fase: 1, puntos: 10, titulo: "Entorno Espartano", desc: "Elimina 5 objetos innecesarios de tu habitación." },
        { id: 10, fase: 1, puntos: 20, titulo: "Silencio Voluntario", desc: "Pasa 2 horas consecutivas sin hablar, a menos que sea estrictamente necesario." },
        { id: 11, fase: 1, puntos: 15, titulo: "El Despertar del Guerrero", desc: "Levántate a las 5 AM. Conquista la mañana, conquista el día." },
        { id: 12, fase: 1, puntos: 10, titulo: "Mundo Monocromático", desc: "Pon la pantalla de tu móvil en escala de grises por 24 horas." },
        { id: 13, fase: 1, puntos: 15, titulo: "Caminata Contemplativa", desc: "30 minutos de caminata sin música, podcasts o distracciones. Solo tú y tus pasos." },
        { id: 14, fase: 1, puntos: 20, titulo: "Ayuno de Azúcar", desc: "24 horas sin consumir azúcares añadidos. Domina tus impulsos." },
        { id: 15, fase: 1, puntos: 25, titulo: "El Voto de Escucha", desc: "En una conversación, solo haz preguntas. No hables de ti mismo." },

        // FASE II: EL HOPLITA (25 Misiones | Fortaleza Mental y Emocional)
        { id: 16, fase: 2, puntos: 30, titulo: "Suelo de Piedra", desc: "Duerme una noche en el suelo, con solo una manta y almohada." },
        { id: 17, fase: 2, puntos: 35, titulo: "Foco Inquebrantable", desc: "Trabaja en una sola tarea por 90 minutos sin ninguna interrupción." },
        { id: 18, fase: 2, puntos: 30, titulo: "Ayuno de Quejas", desc: "24 horas sin quejarte, ni en voz alta ni mentalmente. Observa el impulso y déjalo pasar." },
        { id: 19, fase: 2, puntos: 40, titulo: "Hambre Controlada", desc: "Realiza un ayuno de 24 horas, consumiendo solo agua." },
        { id: 20, fase: 2, puntos: 35, titulo: "Premeditatio Malorum", desc: "Escribe en detalle el peor escenario posible para un miedo actual y cómo lo afrontarías." },
        { id: 21, fase: 2, puntos: 40, titulo: "Incomodidad Social", desc: "Haz una pregunta 'tonta' en una tienda o mantén contacto visual con un extraño." },
        { id: 22, fase: 2, puntos: 30, titulo: "Dieta Informativa", desc: "24 horas sin noticias ni redes sociales. Crea tu propia paz." },
        { id: 23, fase: 2, puntos: 30, titulo: "Gratitud por Contraste", desc: "Piensa en algo que das por sentado (vista, caminar) e imagina perderlo. Siente gratitud." },
        { id: 24, fase: 2, puntos: 35, titulo: "El 'No' Asertivo", desc: "Rechaza una petición o invitación que no deseas aceptar, de forma educada pero firme." },
        { id: 25, fase: 2, puntos: 25, titulo: "Comida Consciente", desc: "Come una comida en silencio, sin distracciones, saboreando cada bocado." },
        { id: 26, fase: 2, puntos: 40, titulo: "Espejo del Alma", desc: "Pide a un amigo de confianza que te diga tu mayor defecto. Escucha sin defenderte." },
        { id: 27, fase: 2, puntos: 35, titulo: "Muerte al Vicio", desc: "Abstente de tu principal vicio (procrastinar, fumar, etc.) por 48 horas." },
        { id: 28, fase: 2, puntos: 30, titulo: "La Carta Quemada", desc: "Escribe una carta con toda tu ira o resentimiento hacia alguien. Léela y quémala." },
        { id: 29, fase: 2, puntos: 45, titulo: "Abrazo Glacial", desc: "3 minutos completos de ducha con agua fría. Encuentra la calma en el caos." },
        { id: 30, fase: 2, puntos: 30, titulo: "Cita Contigo Mismo", desc: "Ve al cine, a un museo o a cenar completamente solo." },
        { id: 31, fase: 2, puntos: 35, titulo: "El Muro Blanco", desc: "Siéntate frente a una pared blanca por 15 minutos. No hagas nada, solo observa." },
        { id: 32, fase: 2, puntos: 30, titulo: "Vanidad Cero", desc: "Pasa un día entero sin mirarte en ningún espejo o superficie reflectante." },
        { id: 33, fase: 2, puntos: 25, titulo: "Mano no Dominante", desc: "Realiza tareas cotidianas (lavarte los dientes, abrir puertas) con tu mano no dominante." },
        { id: 34, fase: 2, puntos: 40, titulo: "El Extraño Amigo", desc: "Inicia una conversación genuina con un completo desconocido." },
        { id: 35, fase: 2, puntos: 30, titulo: "Oratoria Clásica", desc: "Lee un texto filosófico en voz alta durante 15 minutos, como si dieras un discurso." },
        { id: 36, fase: 2, puntos: 35, titulo: "El Manto de la Noche", desc: "Sal a caminar de noche por un lugar seguro y contempla las estrellas en silencio." },
        { id: 37, fase: 2, puntos: 30, titulo: "Constructor de Puentes", desc: "Contacta a un viejo amigo o familiar con el que hayas perdido el contacto." },
        { id: 38, fase: 2, puntos: 40, titulo: "Amor Fati Menor", desc: "Acepta una pequeña molestia (tráfico, un error) sin resistencia interna, diciendo 'esto también'." },
        { id: 39, fase: 2, puntos: 35, titulo: "El Artista del Silencio", desc: "Crea algo con tus manos (dibujo, escritura, cocina) sin música ni distracciones." },
        { id: 40, fase: 2, puntos: 50, titulo: "El Desafío del Hambre", desc: "Realiza un entrenamiento físico intenso al final de un ayuno de 24h." },

        // FASE III: EL CENTURIÓN (35 Misiones | Dominio del Ego y Servicio)
        { id: 41, fase: 3, puntos: 60, titulo: "Servicio Anónimo", desc: "Realiza un acto de servicio significativo por alguien sin que nunca sepa que fuiste tú." },
        { id: 42, fase: 3, puntos: 70, titulo: "El Perdón Radical", desc: "Perdona a alguien que te hirió profundamente, no por ellos, sino por tu propia paz." },
        { id: 43, fase: 3, puntos: 50, titulo: "Inmersión en la Naturaleza", desc: "Pasa 3 horas solo en un entorno natural, sin tecnología." },
        { id: 44, fase: 3, puntos: 65, titulo: "El Mentor de un Día", desc: "Enseña una habilidad valiosa a alguien que la necesite, de forma gratuita." },
        { id: 45, fase: 3, puntos: 75, titulo: "Memento Mori", desc: "Visita un cementerio y reflexiona sobre la brevedad de la vida y tu legado." },
        { id: 46, fase: 3, puntos: 80, titulo: "Voto de Verdad", desc: "Pasa 72 horas sin decir ninguna mentira, ni siquiera las 'piadosas'." },
        { id: 47, fase: 3, puntos: 60, titulo: "Define tu Epitafio", desc: "Escribe la frase que te gustaría que estuviera en tu lápida. Refina tu propósito." },
        { id: 48, fase: 3, puntos: 85, titulo: "Desapego Material", desc: "Dona o regala un objeto de valor al que tengas un fuerte apego emocional." },
        { id: 49, fase: 3, puntos: 70, titulo: "La Última Cena", desc: "Escribe una carta a tus seres queridos como si fuera tu último día." },
        { id: 50, fase: 3, puntos: 55, titulo: "El Ojo del Huracán", desc: "En una situación de estrés o conflicto, mantén la calma y responde con lógica, no con emoción." },
        { id: 51, fase: 3, puntos: 60, titulo: "El Abogado del Diablo", desc: "Toma una creencia fuerte tuya y argumenta apasionadamente en su contra por 15 minutos." },
        { id: 52, fase: 3, puntos: 50, titulo: "Dieta de Humildad", desc: "Realiza una tarea considerada 'inferior' a tu estatus (limpiar un baño público, etc.)." },
        { id: 53, fase: 3, puntos: 70, titulo: "El Legado de un Extraño", desc: "Aprende sobre la vida de una figura histórica que admires y extrae 3 lecciones aplicables." },
        { id: 54, fase: 3, puntos: 65, titulo: "El Dolor como Maestro", desc: "Elige una actividad física que te lleve a tu límite y soporta la incomodidad." },
        { id: 55, fase: 3, puntos: 55, titulo: "El Círculo de la Indiferencia", desc: "Haz una lista de cosas que te preocupan y sepáralas entre 'en mi control' y 'fuera de mi control'." },
        { id: 56, fase: 3, puntos: 75, titulo: "El Eco de la Virtud", desc: "Elogia sinceramente a un rival o a alguien con quien no simpatizas." },
        { id: 57, fase: 3, puntos: 80, titulo: "El Ayuno de 48 Horas", desc: "Supera la barrera de un día. Observa tu mente y cuerpo con desapego." },
        { id: 58, fase: 3, puntos: 60, titulo: "El Arquitecto del Tiempo", desc: "Planifica tu semana ideal, hora por hora, y síguela con disciplina militar." },
        { id: 59, fase: 3, puntos: 50, titulo: "El Valor del Silencio", desc: "En una discusión, quédate en silencio y deja que la otra persona hable hasta que no tenga más que decir." },
        { id: 60, fase: 3, puntos: 70, titulo: "La Riqueza de la Pobreza", desc: "Pasa un día entero con un presupuesto mínimo (ej. 5 dólares), cubriendo comida y transporte." },
        { id: 61, fase: 3, puntos: 65, titulo: "El Juicio Suspendido", desc: "Durante 24 horas, cada vez que juzgues a alguien, detente y busca una razón compasiva para su comportamiento." },
        { id: 62, fase: 3, puntos: 55, titulo: "El Arte de Empezar", desc: "Aborda esa tarea que llevas meses posponiendo. Trabaja en ella solo por 25 minutos." },
        { id: 63, fase: 3, puntos: 75, titulo: "La Muerte del Ego", desc: "Publica un trabajo creativo tuyo y acepta todas las críticas sin responder ni justificarte." },
        { id: 64, fase: 3, puntos: 60, titulo: "El Viaje Inmóvil", desc: "Medita durante 45 minutos seguidos. Observa cada pensamiento sin aferrarte a él." },
        { id: 65, fase: 3, puntos: 80, titulo: "El Sacrificio del Placer", desc: "Renuncia a tu mayor fuente de placer (comida, serie, etc.) durante una semana completa." },
        { id: 66, fase: 3, puntos: 50, titulo: "La Biblioteca Viviente", desc: "Pide a una persona mayor que te cuente la lección más importante de su vida." },
        { id: 67, fase: 3, puntos: 70, titulo: "El Discurso del Emperador", desc: "Grábate hablando durante 5 minutos sobre tus principios. Analiza tu convicción y claridad." },
        { id: 68, fase: 3, puntos: 65, titulo: "El Guardián del Sueño", desc: "8 horas de sueño, sin pantallas una hora antes de dormir, durante 7 días seguidos." },
        { id: 69, fase: 3, puntos: 85, titulo: "La Inmersión Glacial", desc: "Sumérgete en un baño de hielo (agua y hielo) hasta el cuello durante 2 minutos." },
        { id: 70, fase: 3, puntos: 60, titulo: "El Testamento Ético", desc: "Escribe un documento para tus descendientes que no hable de bienes, sino de valores y lecciones." },
        { id: 71, fase: 3, puntos: 75, titulo: "El Desafío de la Creación", desc: "Crea y finaliza un pequeño proyecto (un poema, una canción, un objeto de madera) en un solo día." },
        { id: 72, fase: 3, puntos: 55, titulo: "El Banquete Simple", desc: "Prepara y disfruta una comida usando solo 3 ingredientes básicos." },
        { id: 73, fase: 3, puntos: 80, titulo: "La Voz en el Desierto", desc: "Defiende públicamente (en redes o en persona) una opinión impopular en la que crees firmemente." },
        { id: 74, fase: 3, puntos: 90, titulo: "El Peregrinaje Urbano", desc: "Camina 20 kilómetros en un solo día, observando la ciudad como un filósofo." },
        { id: 75, fase: 3, puntos: 100, titulo: "El Don del Tiempo", desc: "Dedica un día entero de tu fin de semana a voluntariado en una causa que te importe." },

        // FASE IV: EL FILÓSOFO REY (25 Misiones | Trascendencia y Legado)
        { id: 76, fase: 4, puntos: 120, titulo: "El Retiro del Silencio", desc: "Pasa 48 horas en completa soledad y silencio, sin tecnología." },
        { id: 77, fase: 4, puntos: 150, titulo: "El Proyecto Legado", desc: "Inicia un proyecto (un libro, un negocio, una fundación) que pueda continuar después de tu muerte." },
        { id: 78, fase: 4, puntos: 110, titulo: "Confronta tu Mayor Miedo", desc: "Diseña y ejecuta un plan para enfrentar de forma controlada tu miedo más profundo." },
        { id: 79, fase: 4, puntos: 130, titulo: "El Mentor a Largo Plazo", desc: "Adopta a un 'protegido' y comprométete a guiarlo durante al menos 6 meses." },
        { id: 80, fase: 4, puntos: 100, titulo: "La Dieta del Sabio", desc: "Durante una semana, come solo alimentos naturales y no procesados. Bebe solo agua." },
        { id: 81, fase: 4, puntos: 125, titulo: "El Discurso a la Muerte", desc: "Escribe y recita en voz alta un diálogo con la Muerte, aceptándola como consejera." },
        { id: 82, fase: 4, puntos: 140, titulo: "El Voto de Pobreza", desc: "Vive una semana con lo absolutamente esencial, simulando haber perdido todo lo demás." },
        { id: 83, fase: 4, puntos: 110, titulo: "El Mapa de la Virtud", desc: "Diseña un 'código de conducta' personal con 10 reglas inquebrantables para tu vida." },
        { id: 84, fase: 4, puntos: 135, titulo: "El Embajador de la Paz", desc: "Media en un conflicto real entre dos personas, buscando una solución justa y racional." },
        { id: 85, fase: 4, puntos: 150, titulo: "La Noche en la Montaña", desc: "Pasa una noche solo en la naturaleza (de forma segura), contemplando el cosmos." },
        { id: 86, fase: 4, puntos: 120, titulo: "El Maestro de la Indiferencia", desc: "Recibe un gran elogio y una dura crítica el mismo día. Reacciona a ambos con ecuanimidad." },
        { id: 87, fase: 4, puntos: 100, titulo: "El Jardín del Filósofo", desc: "Planta un árbol o crea un pequeño jardín. Cuida de algo que te sobrevivirá." },
        { id: 88, fase: 4, puntos: 140, titulo: "El Viaje sin Destino", desc: "Toma un transporte público a un lugar desconocido y encuentra el camino de vuelta usando solo tu ingenio." },
        { id: 89, fase: 4, puntos: 160, titulo: "El Sacrificio Mayor", desc: "Identifica tu objetivo más egoísta y sacrifícalo por el bien de otra persona o de tu comunidad." },
        { id: 90, fase: 4, puntos: 130, titulo: "El Creador de Sistemas", desc: "Automatiza o sistematiza una parte de tu vida para liberar energía mental para siempre." },
        { id: 91, fase: 4, puntos: 110, titulo: "El Historiador Personal", desc: "Escribe la historia de tu vida hasta hoy, enfocándote en las lecciones aprendidas de cada fracaso." },
        { id: 92, fase: 4, puntos: 150, titulo: "El Ayuno de 72 Horas", desc: "Lleva tu cuerpo y mente a un nuevo nivel de claridad y disciplina." },
        { id: 93, fase: 4, puntos: 125, titulo: "La Incomodidad como Hogar", desc: "Durante una semana, elige deliberadamente la opción más difícil en tus decisiones diarias." },
        { id: 94, fase: 4, puntos: 170, titulo: "El Discurso en la Plaza", desc: "Habla en público sobre un tema que te apasione, aunque sea a un pequeño grupo." },
        { id: 95, fase: 4, puntos: 140, titulo: "El Legado Financiero", desc: "Crea un plan de inversión o ahorro a largo plazo que asegure tu libertad y la de tu familia." },
        { id: 96, fase: 4, puntos: 180, titulo: "La Reconciliación Imposible", desc: "Busca activamente la paz con tu 'enemigo' o la persona que más te ha dañado." },
        { id: 97, fase: 4, puntos: 150, titulo: "El Desapego Digital Total", desc: "Pasa 7 días consecutivos sin usar internet para ocio (solo para trabajo esencial)." },
        { id: 98, fase: 4, puntos: 200, titulo: "El Servicio Radical", desc: "Dedica 40 horas (una semana laboral) a una causa de voluntariado de alto impacto." },
        { id: 99, fase: 4, puntos: 250, titulo: "La Obra Maestra", desc: "Completa y publica el proyecto más importante de tu vida hasta la fecha." },
        { id: 100, fase: 4, puntos: 1000, titulo: "La Apoteosis", desc: "Vive un día entero como la encarnación perfecta de tu filosofía. Cada acción, palabra y pensamiento alineado con tu máximo ideal." }
    ];

    const TOTAL_MISSIONS = 100;
    const PHASE_THRESHOLDS = { 1: 15, 2: 40, 3: 75, 4: 100 };
    const RANGOS = {
        RECLUTA: { min: 0, statue: 'recluta' },
        HOPLITA: { min: 15, statue: 'hoplita' },
        CENTURION: { min: 40, statue: 'centurion' },
        FILOSOFO_REY: { min: 75, statue: 'filosofo' },
        INMORTAL: { min: 100, statue: 'filosofo' }
    };
    
    // Textos Épicos para la Cinemática
    const PHASE_DATA = {
        1: { title: "RECLUTA CONSAGRADO", message: "Has forjado la disciplina fundamental. El hierro de tu voluntad está al rojo vivo. Las cadenas de la Fase II se han roto. Estás listo para la verdadera guerra interior.", icon: "🛡️" },
        2: { title: "HOPLITA VICTORIOSO", message: "Has enfrentado el miedo y la incomodidad. Tu mente es ahora una fortaleza inexpugnable. La Legión te saluda y la Fase III te aguarda.", icon: "⚔️" },
        3: { title: "CENTURIÓN ILUMINADO", message: "Has dominado tu ego y servido a los demás. Tu influencia se extiende más allá de ti mismo. Eres un líder. Entra a la Fase Final.", icon: "🦅" },
        4: { title: "APOTEOSIS: INMORTAL", message: "Has completado el Camino del Héroe. Tu vida es tu obra maestra. Los dioses te reciben en el Olimpo. Tu legado es eterno.", icon: "👑" }
    };

    // --- FUNCIÓN AUXILIAR: Obtener Misión Diaria ---
    function getDailyMissionId(unlockedMissions) {
        if (unlockedMissions.length === 0) return null;
        const todayStr = new Date().toDateString();
        let hash = 0;
        for (let i = 0; i < todayStr.length; i++) {
            hash = todayStr.charCodeAt(i) + ((hash << 5) - hash);
        }
        return unlockedMissions[Math.abs(hash) % unlockedMissions.length].id;
    }

    function renderMissions() {
        if (!StoicQuest.userState) return;
        const grids = {
            1: document.getElementById('grid-recluta'),
            2: document.getElementById('grid-hoplita'),
            3: document.getElementById('grid-centurion'),
            4: document.getElementById('grid-filosofo')
        };
        if (!grids[1]) return;

        Object.values(grids).forEach(g => g.innerHTML = "");
        const completed = StoicQuest.userState.completedMissions ||[];
        const completedCount = completed.length;

        let unlockedPhase = 1;
        if (completedCount >= PHASE_THRESHOLDS[1]) unlockedPhase = 2;
        if (completedCount >= PHASE_THRESHOLDS[2]) unlockedPhase = 3;
        if (completedCount >= PHASE_THRESHOLDS[3]) unlockedPhase = 4;

        // LÓGICA DE MISIÓN DIARIA (Solo de las desbloqueadas y no completadas)
        const availableMissions = MISIONES_DB.filter(m => m.fase <= unlockedPhase && !completed.includes(m.id));
        const dailyMissionId = getDailyMissionId(availableMissions);

        MISIONES_DB.forEach(m => {
            const isDone = completed.includes(m.id);
            const isLocked = m.fase > unlockedPhase;
            const isDaily = (m.id === dailyMissionId);
            
            const displayPoints = isDaily ? m.puntos * 2 : m.puntos;
            
            const card = document.createElement('div');
            card.className = `mission-card ${isDone ? 'completed' : ''} ${isLocked ? 'locked' : ''} phase-${m.fase} ${isDaily ? 'daily-mission' : ''}`;
            card.dataset.missionId = m.id;
            card.dataset.points = displayPoints; // Guardamos los puntos dobles
            const escapedTitle = m.titulo.replace(/'/g, "\\'");
            
            card.innerHTML = `
                <div class="mission-flash"></div>
                <div class="victory-laurel"><i class="fas fa-award"></i></div>
                <div class="points-popup"></div> 
                
                ${isDaily ? `<div class="daily-badge">🔥 MISIÓN DEL DÍA (x2 PUNTOS)</div>` : ''}

                <div class="mission-header">
                    <div class="mission-points" style="${isDaily ? 'color:#ff4500; font-size:1.1rem;' : ''}">+${displayPoints} PH</div>
                    ${(!isLocked && !isDone) ? `
                    <button class="journal-btn" data-journal-id="${m.id}" data-journal-title="${escapedTitle}" title="Añadir reflexión al diario">
                        <i class="fas fa-feather-alt"></i>
                    </button>
                    ` : ''}
                </div>
                <h4>${m.titulo}</h4>
                <p>${m.desc}</p>
                ${isDone ? '<div class="blood-seal">🩸</div>' : ''}
                ${isLocked ? '<div class="lock-overlay"><i class="fas fa-lock"></i><br>FASE BLOQUEADA</div>' : ''}
            `;
            grids[m.fase].appendChild(card);
        });
        updateRankUI(completedCount);
    }

    async function toggleMission(id, points, cardElement) {
        if (!cardElement || cardElement.classList.contains('completed') || cardElement.classList.contains('locked') || !StoicQuest.auth.currentUser) return;
        
        const pointsPopup = cardElement.querySelector('.points-popup');
        if (pointsPopup) pointsPopup.innerText = `+${points} PH`;
        cardElement.classList.add('completed-animation');
        
        if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
        const sound = document.getElementById('stone-seal-audio');
        if (sound) { sound.currentTime = 0; sound.play(); }

        try {
            const userRef = StoicQuest.db.collection('usuarios').doc(StoicQuest.auth.currentUser.uid);
            const oldCompletedCount = (StoicQuest.userState.completedMissions ||[]).length;
            const newCompletedCount = oldCompletedCount + 1;
            const oldRank = getRankTitle(oldCompletedCount);
            const newRank = getRankTitle(newCompletedCount);
            
            const updatePayload = {
                totalPH: firebase.firestore.FieldValue.increment(points),
                seasonPH: firebase.firestore.FieldValue.increment(points),
                completedMissions: firebase.firestore.FieldValue.arrayUnion(id)
            };
            if (newRank !== oldRank) updatePayload.rankTitle = newRank;

            await userRef.update(updatePayload);
            
            for (const phase in PHASE_THRESHOLDS) {
                if (newCompletedCount === PHASE_THRESHOLDS[phase]) {
                    setTimeout(() => triggerPhaseCompletion(parseInt(phase)), 1500);
                }
            }
        } catch (e) {
            console.error("Error al completar la misión:", e);
            alert("Hubo un problema al registrar tu progreso. Revisa tu conexión.");
            cardElement.classList.remove('completed-animation');
        }
    }
    
    function updateRankUI(n) {
        const fill = document.getElementById('ascension-fill');
        const text = document.getElementById('ascension-progress-text');
        if(fill) fill.style.width = `${(n / TOTAL_MISSIONS) * 100}%`;
        if(text) text.innerText = `${n} / ${TOTAL_MISSIONS} PRUEBAS`;
        
        const currentRank = getRankTitle(n);
        const titleEl = document.getElementById('current-rank-title');
        if (titleEl) titleEl.innerText = currentRank.replace("_", " ");

        document.querySelectorAll('.rank-statue').forEach(s => s.classList.remove('active', 'unlocked'));
        for (const rankKey in RANGOS) {
            const rankData = RANGOS[rankKey];
            const statueEl = document.getElementById(`statue-${rankData.statue}`);
            if (statueEl && n >= rankData.min) statueEl.classList.add('unlocked');
        }
        const currentRankData = RANGOS[currentRank.replace(" ", "_")];
        if (currentRankData) {
            const activeStatue = document.getElementById(`statue-${currentRankData.statue}`);
            if (activeStatue) activeStatue.classList.add('active');
        }
    }

    function getRankTitle(n) {
        if (n >= RANGOS.INMORTAL.min) return "INMORTAL";
        if (n >= RANGOS.FILOSOFO_REY.min) return "FILOSOFO REY";
        if (n >= RANGOS.CENTURION.min) return "CENTURION";
        if (n >= RANGOS.HOPLITA.min) return "HOPLITA";
        return "RECLUTA";
    }

    // LA CINEMÁTICA DE APOTEOSIS Y DIPLOMAS
    window.downloadDiploma = async function(phaseNumber) {
        const btn = document.getElementById('btn-download-diploma');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> FORJANDO...';
        btn.disabled = true;

        const user = StoicQuest.userState;
        const phaseNames = { 1: "FASE I: EL RECLUTA", 2: "FASE II: EL HOPLITA", 3: "FASE III: EL CENTURIÓN", 4: "FASE IV: EL FILÓSOFO REY (INMORTAL)" };
        const quotes = { 1: '"El obstáculo es el camino."', 2: '"Sufrimos más en la imaginación que en la realidad."', 3: '"No te expliques, demuéstralo."', 4: '"Amor Fati. Has conquistado tu destino."' };

        document.getElementById('diploma-name').innerText = user.displayName || 'GUERRERO';
        document.getElementById('diploma-phase').innerText = phaseNames[phaseNumber];
        document.getElementById('diploma-quote').innerText = quotes[phaseNumber];

        const container = document.getElementById('diploma-container');
        container.style.left = '0'; // Traer a pantalla
        
        try {
            const canvas = await html2canvas(document.getElementById('diploma-card'), { scale: 2, useCORS: true });
            const link = document.createElement('a');
            link.download = `Diploma_Fase_${phaseNumber}_${user.displayName}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (e) {
            console.error(e); alert("Error al generar el diploma.");
        } finally {
            container.style.left = '-9999px'; // Ocultar
            btn.innerHTML = '<i class="fas fa-download"></i> DESCARGAR DIPLOMA';
            btn.disabled = false;
        }
    };

    function triggerPhaseCompletion(phaseNumber) {
        const overlay = document.getElementById('apotheosis-overlay');
        const content = document.getElementById('apotheosis-content');
        if (!overlay || !content) return;
        
        const data = PHASE_DATA[phaseNumber];
        
        // Si es la Fase 4 (Final), le regalamos la Skin Inmortal
        if (phaseNumber === 4 && StoicQuest.auth.currentUser) {
            StoicQuest.db.collection('usuarios').doc(StoicQuest.auth.currentUser.uid).update({
                inventory: firebase.firestore.FieldValue.arrayUnion('skin_immortal')
            });
        }
        
        content.innerHTML = `
            <div class="apotheosis-icon">${data.icon}</div>
            <h2 class="apotheosis-title">${data.title}</h2>
            <p class="apotheosis-message">${data.message}</p>
            ${phaseNumber === 4 ? `<p style="color:#00ffff; font-family:'Orbitron'; font-weight:bold;">🎁 RECOMPENSA SUPREMA: Has desbloqueado la Skin 'El Inmortal'.</p>` : ''}
            
            <button id="btn-download-diploma" onclick="downloadDiploma(${phaseNumber})" class="cta-btn outline" style="margin-top: 20px; border-color: var(--gold); color: var(--gold);">
                <i class="fas fa-download"></i> DESCARGAR DIPLOMA
            </button>
        `;
        
        overlay.classList.add('active');
        
        const audio = document.getElementById('apotheosis-audio');
        if(audio) { audio.currentTime = 0; audio.play(); }
    }

    function init() {
        const container = document.querySelector('#view-missions .scroll-container');
        if (!container) return;

        container.addEventListener('click', function(event) {
            const journalButton = event.target.closest('.journal-btn');
            if (journalButton) {
                // Llama a la función global que creamos en el Paso 1
                if(typeof window.openMissionJournal === 'function') {
                    window.openMissionJournal(journalButton.dataset.journalId, journalButton.dataset.journalTitle);
                }
                return;
            }
            const missionCard = event.target.closest('.mission-card');
            if (missionCard) {
                toggleMission(parseInt(missionCard.dataset.missionId), parseInt(missionCard.dataset.points), missionCard);
            }
        });
    }
    
    return { init, renderMissions, updateRankUI };
})();

// =========================================================
// LÓGICA DEL DIARIO DE MISIONES Y EL ORÁCULO (RESTAURADA)
// =========================================================
window.openMissionJournal = function(missionId, missionTitle) {
    const modal = document.getElementById('journal-modal');
    if (!modal) return;
    modal.dataset.missionId = missionId;
    document.getElementById('journal-mission-title').innerText = missionTitle;
    document.getElementById('journal-entry').value = "";
    modal.classList.add('active');
};

window.closeJournal = function() {
    document.getElementById('journal-modal').classList.remove('active');
};

window.saveMissionLog = async function() {
    const modal = document.getElementById('journal-modal');
    const entryText = document.getElementById('journal-entry').value.trim();
    const missionId = modal.dataset.missionId;
    const missionTitle = document.getElementById('journal-mission-title').innerText;

    if (!entryText) return alert("Un guerrero no deja la piedra en blanco. Escribe tu reflexión.");
    if (!StoicQuest.auth.currentUser) return;

    const uid = StoicQuest.auth.currentUser.uid;
    const btn = modal.querySelector('.cta-btn:not(.outline)');
    const originalText = btn.innerText;
    btn.innerText = "GRABANDO...";
    btn.disabled = true;

    try {
        await StoicQuest.db.collection('usuarios').doc(uid).collection('logs').add({
            type: 'mission_journal',
            missionId: parseInt(missionId),
            missionTitle: missionTitle,
            text: entryText,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });

        window.closeJournal();
        if (typeof window.showOracleFeedback === 'function') window.showOracleFeedback();
        else alert("Reflexión de misión guardada en la Bóveda.");

    } catch (error) {
        console.error("Error al grabar en piedra:", error);
        alert("Los dioses no pudieron guardar tu registro. Intenta de nuevo.");
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
};

// Feedback visual inmersivo al guardar
window.showOracleFeedback = function() {
    const oracleMist = document.getElementById('oracle-feedback');
    const oracleText = document.getElementById('oracle-text');
    if (!oracleMist || !oracleText || !window.ORACLE_MESSAGES) return;

    const messages = window.ORACLE_MESSAGES;
    oracleText.innerText = messages[Math.floor(Math.random() * messages.length)];
    oracleMist.classList.add('active');

    const sound = document.getElementById('stone-seal-audio');
    if (sound) { sound.currentTime = 0; sound.play(); }

    setTimeout(() => oracleMist.classList.remove('active'), 4000);
};