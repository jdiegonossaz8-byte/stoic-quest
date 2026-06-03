// =========================================================
// MÓDULO DEL ÁGORA - LA CORTE DE LOS DIOSES 🏛️⚖️
// =========================================================
StoicQuest.Agora = (function() {
    
    let selectedImageFile = null;
    let currentTab = 'aportes'; 
    let lastVisibleDoc = null; 
    let isFetching = false;    

    function escapeHTML(str) {
        if (!str) return '';
        return str.replace(/[&<>'"]/g, tag => ({'&': '&amp;','<': '&lt;','>': '&gt;',"'": '&#39;','"': '&quot;'}[tag]));
    }

    function compressImage(file, maxWidth = 800, maxHeight = 800, quality = 0.6) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = event => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    let width = img.width; let height = img.height;
                    if (width > height) { if (width > maxWidth) { height = Math.round((height *= maxWidth / width)); width = maxWidth; } } 
                    else { if (height > maxHeight) { width = Math.round((width *= maxHeight / height)); height = maxHeight; } }
                    const canvas = document.createElement('canvas');
                    canvas.width = width; canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    canvas.toBlob(blob => {
                        resolve(new File([blob], "evidencia_" + Date.now() + ".jpg", { type: 'image/jpeg' }));
                    }, 'image/jpeg', quality);
                };
                img.onerror = error => reject(error);
            };
            reader.onerror = error => reject(error);
        });
    }

    function previewImage() {
        const fileInput = document.getElementById('agora-file-upload');
        const preview = document.getElementById('agora-image-preview');
        if (fileInput.files && fileInput.files[0]) {
            selectedImageFile = fileInput.files[0];
            preview.style.display = 'block';
            preview.innerHTML = `📸 Imagen lista <span style="color:red; cursor:pointer; margin-left:10px;" onclick="StoicQuest.Agora.clearImage()">[X]</span>`;
        } else { clearImage(); }
    }

    function clearImage() {
        selectedImageFile = null;
        const fileInput = document.getElementById('agora-file-upload');
        if(fileInput) fileInput.value = "";
        const preview = document.getElementById('agora-image-preview');
        if(preview) preview.style.display = 'none';
    }

    function switchTab(tabName) {
        currentTab = tabName;
        document.getElementById('tab-aportes').classList.toggle('active', tabName === 'aportes');
        document.getElementById('tab-tendencias').classList.toggle('active', tabName === 'tendencias');
        document.getElementById('tab-debates').classList.toggle('active', tabName === 'debates');
        document.getElementById('tab-preguntas').classList.toggle('active', tabName === 'preguntas');
        
        document.getElementById('panel-create-aporte').style.display = (tabName === 'aportes' || tabName === 'tendencias') ? 'block' : 'none';
        document.getElementById('panel-create-debate').style.display = tabName === 'debates' ? 'block' : 'none';
        document.getElementById('panel-create-pregunta').style.display = tabName === 'preguntas' ? 'block' : 'none';
        render(); 
    }

    async function render(isLoadMore = false) {
        const container = document.getElementById('community-feed');
        const loadMoreBtn = document.getElementById('btn-load-more-agora');
        if (!container || isFetching) return;

        // Limpiar notificaciones al entrar al Ágora
        localStorage.setItem('lastAgoraVisit', Date.now());
        const badge = document.getElementById('agora-badge');
        if (badge) badge.classList.remove('active');

        isFetching = true;
        const currentUser = StoicQuest.auth.currentUser;
        const currentUserId = currentUser?.uid;
        const isAdmin = currentUser && currentUser.email === 'ghost2.7@outlook.com';

        const adminPanel = document.getElementById('admin-agora-panel');
        if (adminPanel) adminPanel.style.display = isAdmin ? 'block' : 'none';

        if (!isLoadMore) {
            container.innerHTML = '<div style="text-align:center; padding:40px;"><i class="fas fa-circle-notch fa-spin" style="color:var(--gold); font-size:2rem;"></i></div>';
            lastVisibleDoc = null; 
        } else {
            if (loadMoreBtn) loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando...';
        }

        try {
            let posts =[];

            // 1. Cargar Decretos y Anuncios Fijados
            if (!isLoadMore) {
                const pinnedSnapshot = await StoicQuest.db.collection('public_reflections').where('isPinned', '==', true).get();
                pinnedSnapshot.docs.forEach(doc => posts.push({ id: doc.id, ...doc.data() }));
            }

            // 2. Cargar Posts Normales
            let query = StoicQuest.db.collection('public_reflections').where('status', '==', 'approved');
            if (currentTab === 'tendencias') query = query.orderBy('timestamp', 'desc').limit(30);
            else query = query.orderBy('timestamp', 'desc').limit(15);

            if (isLoadMore && lastVisibleDoc && currentTab !== 'tendencias') query = query.startAfter(lastVisibleDoc);

            const snapshot = await query.get();

            if (!snapshot.empty) {
                lastVisibleDoc = snapshot.docs[snapshot.docs.length - 1]; 
                let normalPosts =[];
                
                snapshot.docs.forEach(doc => {
                    const data = doc.data();
                    if (data.isPinned) return; 
                    
                    const isDebate = data.tag === 'DEBATE';
                    const isPregunta = data.tag === 'PREGUNTA';
                    
                    // LÓGICA ESTRICTA DE 4 PESTAÑAS
                    if (currentTab === 'aportes' && !isDebate && !isPregunta) normalPosts.push({ id: doc.id, ...data });
                    else if (currentTab === 'debates' && isDebate) normalPosts.push({ id: doc.id, ...data });
                    else if (currentTab === 'preguntas' && isPregunta) normalPosts.push({ id: doc.id, ...data });
                    else if (currentTab === 'tendencias') normalPosts.push({ id: doc.id, ...data });
                });

                // ORDENAR TENDENCIAS POR POPULARIDAD (Fuego + Cerebro + Escudo + Votos)
                if (currentTab === 'tendencias') {
                    normalPosts.sort((a, b) => {
                        const aReacts = (a.reactions?.fire?.length || 0) + (a.reactions?.mind?.length || 0) + (a.reactions?.shield?.length || 0) + (a.votes?.length || 0);
                        const bReacts = (b.reactions?.fire?.length || 0) + (b.reactions?.mind?.length || 0) + (b.reactions?.shield?.length || 0) + (b.votes?.length || 0);
                        return bReacts - aReacts; // De mayor a menor
                    });
                }
                
                posts = [...posts, ...normalPosts];
            }

            // 3. Generar HTML
            const htmlContent = posts.map(post => {
                const isOwner = currentUserId === post.uid;
                const isPinned = post.isPinned === true;
                const isDebate = post.tag === 'DEBATE';
                const isAd = post.tag === 'PUBLICIDAD';
                
                const fireArr = Array.isArray(post.reactions?.fire) ? post.reactions.fire :[];
                const mindArr = Array.isArray(post.reactions?.mind) ? post.reactions.mind :[];
                const shieldArr = Array.isArray(post.reactions?.shield) ? post.reactions.shield :[];
                
                const timeString = post.timestamp ? new Date(post.timestamp.toDate()).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'}) : 'Recién publicado';
                const tagClass = post.tag ? post.tag.toLowerCase() : 'sabiduría';

                const eq = post.equippedSnapshot || {};
                let auraClasses = ''; let badgesHTML = '';
                if (eq.skin && typeof RELIC_EFFECTS !== 'undefined' && RELIC_EFFECTS[eq.skin]) {
                    auraClasses += ' ' + RELIC_EFFECTS[eq.skin].aura;
                    const sItem = window.SHOP_ITEMS ? window.SHOP_ITEMS.find(i => i.id === eq.skin) : null;
                    if (sItem) badgesHTML += `<div class="artifact-soul" style="border-color:#00ffff; box-shadow:0 0 10px #00ffff; color:#fff;" title="${sItem.name}">${sItem.icon}</div>`;
                }
                if (eq.border && typeof RELIC_EFFECTS !== 'undefined' && RELIC_EFFECTS[eq.border]) {
                    auraClasses += ' ' + RELIC_EFFECTS[eq.border].aura;
                    const bItem = window.SHOP_ITEMS ? window.SHOP_ITEMS.find(i => i.id === eq.border) : null;
                    if (bItem) badgesHTML += `<div class="artifact-soul" style="border-color:#ff4500; box-shadow:0 0 10px #ff4500; color:#fff;" title="${bItem.name}">${bItem.icon}</div>`;
                }

                const authorStreak = post.authorStreak || 0;
                const rachaClass = authorStreak > 7 ? 'aura-racha' : ''; 

                let isElitePost = false;
                if (eq.title) {
                    const titleObj = window.SHOP_ITEMS ? window.SHOP_ITEMS.find(i => i.id === eq.title) : null;
                    if (titleObj && titleObj.price === 'PREMIUM') isElitePost = true;
                }
                if (isPinned && !isAd) isElitePost = true; 

                const eliteFX = window.getEliteFXClass ? window.getEliteFXClass(eq) : '';

                return `
                <div class="feed-card ${isPinned && !isAd ? 'pinned-post' : ''} ${isAd ? 'ad-post' : ''} ${isDebate && !isPinned ? 'debate-mode' : ''} ${isElitePost ? 'post-elite' : ''}" id="post-${post.id}">
                    ${isPinned && !isAd ? `<div class="pinned-badge">📢 DECRETO DEL MENTOR</div>` : ''}
                    ${isAd ? `<div class="ad-badge">💎 RECOMENDACIÓN DEL MENTOR</div>` : ''}
                    
                    ${(isOwner || isAdmin) ? `
                    <div class="post-controls">
                        ${isAdmin ? `<button class="control-mini-btn" onclick="StoicQuest.Agora.togglePin('${post.id}', ${isPinned})" title="${isPinned ? 'Desfijar' : 'Fijar arriba'}"><i class="fas fa-thumbtack"></i></button>` : ''}
                        <button class="control-mini-btn delete" onclick="StoicQuest.Agora.deletePost('${post.id}')" title="Borrar"><i class="fas fa-trash"></i></button>
                    </div>` : ''}
                    
                    <div class="feed-header" style="${isPinned ? 'margin-top: 15px;' : ''}">
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <div class="${auraClasses} ${rachaClass} ${eliteFX}" style="width: 45px; height: 45px; border-radius: 50%; background: #222; border: 1px solid #555; position: relative; overflow: visible; flex-shrink: 0;">
                                <img src="assets/avatars/zenon.jpg" style="width:100%; height:100%; border-radius:50%; object-fit:cover; opacity:0.5;">
                                <div class="artifact-badge-container" style="bottom: -5px; right: -10px; transform: scale(0.7);">${badgesHTML}</div>
                            </div>
                            <div>
                                <span class="feed-user" style="${isPinned ? 'color:#fff; font-size:1.1rem;' : ''}">${escapeHTML(post.author)}</span>
                                ${!isPinned && !isDebate ? `<span class="virtue-badge ${tagClass}" style="font-size:0.6rem; padding:2px 6px; border-radius:4px; margin-left:10px; border:1px solid;">${post.tag}</span>` : ''}
                                ${isDebate ? `<span class="debate-badge" style="margin-left:10px;">⚖️ DILEMA</span>` : ''}
                            </div>
                        </div>
                        <span class="feed-date">${timeString}</span>
                    </div>
                    
                    <div class="feed-text" style="${isPinned && !isAd ? 'font-size:1.05rem; color:#FFD700;' : ''} ${isAd ? 'font-size:1.05rem; color:#fff;' : ''}">${escapeHTML(post.text).replace(/\n/g, '<br>')}</div>
                    
                    ${post.imageUrl ? `<img src="${post.imageUrl}" class="feed-image" alt="Evidencia" onclick="window.open('${post.imageUrl}', '_blank')">` : ''}
                    
                    ${isAd && post.adLink ? `
                    <div style="text-align:center; margin-top:15px;">
                        <a href="${post.adLink}" target="_blank" class="cta-btn" style="background:#00ffff; color:#000; display:inline-block; text-decoration:none; padding:12px 30px;">VER MÁS DETALLES <i class="fas fa-external-link-alt"></i></a>
                    </div>
                    ` : ''}

                    ${!isAd ? `
                    <div class="feed-reactions" style="margin-top: 15px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 10px; display: flex; justify-content: space-between; align-items: center;">
                        ${!isDebate ? `
                        <div class="stoic-reactions">
                            <button class="react-icon-btn ${fireArr.includes(currentUserId) ? 'active fire' : ''}" onclick="StoicQuest.Agora.react('${post.id}', 'fire')">🔥 ${fireArr.length}</button>
                            <button class="react-icon-btn ${mindArr.includes(currentUserId) ? 'active mind' : ''}" onclick="StoicQuest.Agora.react('${post.id}', 'mind')">🧠 ${mindArr.length}</button>
                            <button class="react-icon-btn ${shieldArr.includes(currentUserId) ? 'active shield' : ''}" onclick="StoicQuest.Agora.react('${post.id}', 'shield')">🛡️ ${shieldArr.length}</button>
                        </div>
                        ` : `<div></div>`}
                        <button class="reaction-btn" onclick="StoicQuest.Agora.toggleComments('${post.id}')" style="border: 1px solid ${isDebate ? '#ff4444' : '#444'}; color: ${isDebate ? '#ff4444' : '#888'};">
                            <i class="fas ${isDebate ? 'fa-gavel' : 'fa-comment'}"></i> ${isDebate ? 'Ver Argumentos' : 'Comentar'}
                        </button>
                    </div>
                    ` : ''}

                    <div id="comments-${post.id}" class="debate-thread" style="display: none;">
                        <div id="comments-list-${post.id}" style="max-height: 300px; overflow-y: auto; margin-bottom: 10px; padding-right: 5px;">
                            <div style="text-align:center; font-size:0.8rem; color:#666;">Cargando...</div>
                        </div>
                        <div class="comment-input-wrapper" style="display:flex; gap:10px;">
                            <input type="text" id="comment-input-${post.id}" class="glass-input" placeholder="${isDebate ? 'Expón tu argumento...' : 'Escribe un comentario...'}" style="margin:0;">
                            <button class="cta-solid-gold" style="padding: 0 20px; clip-path: none; border-radius: 4px;" onclick="StoicQuest.Agora.postComment('${post.id}', ${isDebate})"><i class="fas fa-paper-plane"></i></button>
                        </div>
                    </div>
                </div>`;
            }).join('');

            if (!isLoadMore) {
                if (posts.length === 0) container.innerHTML = `<p style='text-align:center; color:#888; padding: 40px;'>No hay pergaminos aquí. Sé el primero.</p>`;
                else container.innerHTML = htmlContent;
            } else {
                container.insertAdjacentHTML('beforeend', htmlContent); 
            }

            if (loadMoreBtn) {
                loadMoreBtn.style.display = snapshot.docs.length < 15 ? 'none' : 'block';
                loadMoreBtn.innerHTML = 'LEER MÁS PERGAMINOS <i class="fas fa-chevron-down"></i>';
            }

        } catch (e) {
            console.error("Error al renderizar el Ágora:", e);
            if (!isLoadMore) container.innerHTML = "<p style='text-align:center; color:#ff4444;'>Error de conexión con la Corte.</p>";
        } finally {
            isFetching = false;
        }
    }

    async function publish(type, btn) {
        let inputId = 'agora-input';
        if (type === 'debate') inputId = 'debate-input';
        if (type === 'pregunta') inputId = 'pregunta-input';
        const textEl = document.getElementById(inputId);
        const text = textEl.value.trim();
        
        if (!text && !selectedImageFile) return alert("No puedes hablar en silencio.");

        btn.disabled = true;
        const originalBtnText = btn.innerHTML;
        btn.innerHTML = "<i class='fas fa-spinner fa-spin'></i>";

        try {
            const user = StoicQuest.auth.currentUser;
            let imageUrl = null;

            if (selectedImageFile && type === 'aporte') {
                btn.innerHTML = "<i class='fas fa-compress'></i>";
                const compressedFile = await compressImage(selectedImageFile); 
                btn.innerHTML = "<i class='fas fa-upload'></i>";
                imageUrl = await StoicQuest.Storage.uploadAgoraImage(compressedFile);
            }

            let tagValue = document.getElementById('agora-virtue').value;
                if (type === 'debate') tagValue = 'DEBATE';
                if (type === 'pregunta') tagValue = 'PREGUNTA';

            await StoicQuest.db.collection('public_reflections').add({
                uid: user.uid,
                author: StoicQuest.userState.displayName,
                text: text,
                imageUrl: imageUrl,
                tag: tagValue,
                status: 'approved',
                isPinned: false,
                reactions: { fire:[], mind:[], shield:[] }, 
                equippedSnapshot: StoicQuest.userState.equipped || {}, 
                authorStreak: StoicQuest.userState.streak || 0,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            await StoicQuest.db.collection('usuarios').doc(user.uid).update({
                totalPH: firebase.firestore.FieldValue.increment(5),
                seasonPH: firebase.firestore.FieldValue.increment(5)
            });

            textEl.value = "";
            clearImage();
            render(); 
            
            const sound = document.getElementById('stone-seal-audio');
            if(sound) { sound.currentTime=0; sound.play(); }

        } catch (e) {
            alert("Error al publicar: " + e.message);
        } finally {
            btn.disabled = false;
            btn.innerHTML = originalBtnText;
        }
    }

    // --- PUBLICAR DECRETO O ANUNCIO (ADMIN) ---
    async function publishAdminPost(type) {
        const textEl = type === 'ad' ? document.getElementById('admin-ad-text') : document.getElementById('admin-agora-input');
        const linkEl = document.getElementById('admin-ad-link');
        const text = textEl.value.trim();
        const link = linkEl ? linkEl.value.trim() : null;

        if (!text) return alert("Escribe el mensaje.");

        try {
            await StoicQuest.db.collection('public_reflections').add({
                uid: StoicQuest.auth.currentUser.uid,
                author: '👑 777THEMENTOR',
                text: text,
                tag: type === 'ad' ? 'PUBLICIDAD' : 'DECRETO',
                adLink: type === 'ad' ? link : null,
                status: 'approved',
                isPinned: true,
                reactions: { fire:[], mind:[], shield:[] },
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
            textEl.value = "";
            if(linkEl) linkEl.value = "";
            render();
        } catch (e) { alert("Error al publicar: " + e.message); }
    }

    async function togglePin(postId, currentStatus) {
        try {
            await StoicQuest.db.collection('public_reflections').doc(postId).update({ isPinned: !currentStatus });
            render();
        } catch (e) { console.error("Error al fijar:", e); }
    }

    async function react(postId, type) {
        if (!StoicQuest.auth.currentUser) return;
        const uid = StoicQuest.auth.currentUser.uid;
        const postRef = StoicQuest.db.collection('public_reflections').doc(postId);

        try {
            await StoicQuest.db.runTransaction(async (t) => {
                const doc = await t.get(postRef);
                if (!doc.exists) return;
                const data = doc.data();
                const reactions = data.reactions || { fire:[], mind:[], shield:[] };
                let specificArray = Array.isArray(reactions[type]) ?[...reactions[type]] :[];
                
                if (specificArray.includes(uid)) specificArray = specificArray.filter(id => id !== uid);
                else specificArray.push(uid);

                t.update(postRef, { [`reactions.${type}`]: specificArray });
            });
            
            const btn = document.querySelector(`#post-${postId} .react-icon-btn.${type}`);
            if (btn) {
                const isNowActive = !btn.classList.contains('active');
                btn.classList.toggle('active');
                const iconMap = { fire: '🔥', mind: '🧠', shield: '🛡️' };
                const currentCount = parseInt(btn.innerText.replace(/[^0-9]/g, '')) || 0;
                btn.innerText = `${iconMap[type]} ${isNowActive ? currentCount + 1 : currentCount - 1}`;
            }
        } catch (e) { console.error("Error al reaccionar:", e); }
    }

    function toggleComments(postId) {
        const section = document.getElementById(`comments-${postId}`);
        if (section.style.display === 'none') {
            section.style.display = 'block';
            loadComments(postId);
        } else {
            section.style.display = 'none';
        }
    }

    async function loadComments(postId) {
        const list = document.getElementById(`comments-list-${postId}`);
        try {
            const snapshot = await StoicQuest.db.collection('public_reflections').doc(postId).collection('comments')
                .orderBy('timestamp', 'asc').get();
            
            if (snapshot.empty) {
                list.innerHTML = "<div style='text-align:center; font-size:0.8rem; color:#666; padding:10px;'>La corte espera. Inicia el debate.</div>";
                return;
            }

            const currentUserId = StoicQuest.auth.currentUser?.uid;
            const isAdmin = currentUserId && StoicQuest.auth.currentUser.email === 'ghost2.7@outlook.com';

            let maxVotes = 0; let winnerId = null;
            snapshot.docs.forEach(doc => {
                const votes = Array.isArray(doc.data().votes) ? doc.data().votes.length : 0;
                if (votes > maxVotes && votes > 0) { maxVotes = votes; winnerId = doc.id; }
            });

            list.innerHTML = snapshot.docs.map(doc => {
                const c = doc.data();
                const isOwner = currentUserId === c.uid;
                const isWinner = doc.id === winnerId;
                const votesArr = Array.isArray(c.votes) ? c.votes :[];
                const hasVoted = votesArr.includes(currentUserId);

                return `
                <div class="argument-msg ${isWinner ? 'winner' : ''}">
                    ${isWinner ? `<div style="position:absolute; top:-10px; right:10px; font-size:1.5rem; filter:drop-shadow(0 0 5px gold);">👑</div>` : ''}
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                        <span class="debate-author">${escapeHTML(c.author)}</span>
                        <div style="display:flex; gap:10px;">
                            <button class="vote-btn ${hasVoted ? 'voted' : ''}" onclick="StoicQuest.Agora.voteComment('${postId}', '${doc.id}')">
                                ⚖️ ${votesArr.length}
                            </button>
                            ${(isOwner || isAdmin) ? `<button onclick="StoicQuest.Agora.deleteComment('${postId}', '${doc.id}')" style="background:none; border:none; color:#ff4444; cursor:pointer;"><i class="fas fa-times"></i></button>` : ''}
                        </div>
                    </div>
                    <div class="debate-text">${escapeHTML(c.text)}</div>
                </div>`;
            }).join('');
            
            list.scrollTop = list.scrollHeight;
        } catch (e) { list.innerHTML = "<div style='color:red; font-size:0.8rem; text-align:center;'>Error al cargar argumentos.</div>"; }
    }

    async function postComment(postId, isDebate) {
        const input = document.getElementById(`comment-input-${postId}`);
        const text = input.value.trim();
        if (!text) return;

        if (!StoicQuest.auth.currentUser) return alert("Debes iniciar sesión para hablar.");
        const user = StoicQuest.auth.currentUser;

        input.disabled = true;
        try {
            await StoicQuest.db.collection('public_reflections').doc(postId).collection('comments').add({
                uid: user.uid,
                author: StoicQuest.userState.displayName,
                text: text,
                votes:[], 
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
            input.value = "";
            loadComments(postId); 
        } catch (e) { alert("Error al debatir: " + e.message); } 
        finally { input.disabled = false; }
    }

    async function voteComment(postId, commentId) {
        if (!StoicQuest.auth.currentUser) return alert("Debes iniciar sesión para votar.");
        const uid = StoicQuest.auth.currentUser.uid;
        const commentRef = StoicQuest.db.collection('public_reflections').doc(postId).collection('comments').doc(commentId);

        try {
            await StoicQuest.db.runTransaction(async (t) => {
                const doc = await t.get(commentRef);
                if (!doc.exists) throw new Error("El argumento ya no existe.");
                
                const data = doc.data();
                let votesArr = Array.isArray(data.votes) ?[...data.votes] :[];
                
                const hasVoted = votesArr.includes(uid);
                if (hasVoted) votesArr = votesArr.filter(id => id !== uid); 
                else votesArr.push(uid); 

                t.update(commentRef, { votes: votesArr });
            });
            loadComments(postId); 
        } catch (e) { console.error("Error al votar:", e); }
    }

    async function deletePost(postId) {
        if (!confirm("¿Borrar este mensaje de la historia?")) return;
        try {
            await StoicQuest.db.collection('public_reflections').doc(postId).delete();
            const postElement = document.getElementById(`post-${postId}`);
            if (postElement) postElement.remove(); 
        } catch (e) { alert("Error al borrar: " + e.message); }
    }

    async function deleteComment(postId, commentId) {
        if (!confirm("¿Borrar este argumento?")) return;
        try {
            await StoicQuest.db.collection('public_reflections').doc(postId).collection('comments').doc(commentId).delete();
            loadComments(postId);
        } catch (e) { alert("Error al borrar: " + e.message); }
    }

    return { 
        render, publish, publishAdminPost, togglePin, previewImage, clearImage, switchTab,
        react, toggleComments, loadComments, postComment, voteComment, deletePost, deleteComment
    };
})();