// =========================================================
// MÓDULO DE ARMERÍA Y ARSENAL - EQUIPAMIENTO INSTANTÁNEO ⚡
// =========================================================
StoicQuest.Armory = (function() {
    
    const ARSENAL_DB =[
        { title: "RECONOCERSE: UNA VIDA SIN EXCUSAS", desc: "Deja de ser víctima. Una guía cruda basada en Zenón y Séneca.", link: "https://pay.hotmart.com/Y104292864X", img: "assets/products/ebook_reconocerse.jpg" },
        { title: "EL CAMINO DEL ESTOICO: 100 PASOS", desc: "100 días de ejercicios mentales para transformar tu mente.", link: "https://pay.hotmart.com/L104309673Q", img: "assets/products/ebook_100pasos.jpg" },
        { title: "ESTOICISMO: SERENIDAD EN EL CAOS", desc: "Manual táctico de liderazgo emocional.", link: "https://pay.hotmart.com/C97648078Q", img: "assets/products/ebook_serenidad.jpg" }
    ];

    // 1. RENDERIZAR ARMERÍA (Solo items que cuestan PH)
    function render() {
        const grid = document.getElementById('armory-grid');
        const walletEl = document.getElementById('wallet-amount');
        if (!grid || !walletEl || !StoicQuest.userState || !window.SHOP_ITEMS) return;

        const { totalPH, spentPH, inventory, equipped } = StoicQuest.userState;
        const balance = (totalPH || 0) - (spentPH || 0);
        walletEl.innerText = `${balance} PH`;

        // Filtrar solo las reliquias que NO son Premium
        const armoryItems = window.SHOP_ITEMS.filter(item => item.price !== 'PREMIUM');

        grid.innerHTML = armoryItems.map(item => {
            const isOwned = inventory && inventory.includes(item.id);
            const isEquipped = equipped && equipped[item.type] === item.id;
            const canAfford = balance >= item.price;
            let btnHTML = '';

            if (isEquipped) {
                btnHTML = `<button class="armory-btn equipped" onclick="StoicQuest.Armory.equipItem('${item.id}', '${item.type}')"><i class="fas fa-check"></i> EQUIPADO</button>`;
            } else if (isOwned) {
                btnHTML = `<button class="armory-btn" onclick="StoicQuest.Armory.equipItem('${item.id}', '${item.type}')">EQUIPAR</button>`;
            } else if (canAfford) {
                btnHTML = `<button class="armory-btn buy" onclick="StoicQuest.Armory.buyItem('${item.id}', ${item.price})">COMPRAR</button>`;
            } else {
                btnHTML = `<button class="armory-btn locked" disabled>FALTAN ${item.price - balance} PH</button>`;
            }

            return `
            <div class="tarot-card" onpointerenter="previewRelic('${item.id}', '${item.type}')" onpointerleave="clearPreview()">
                <div class="item-visual">${item.icon}</div>
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p style="font-size:0.7rem; color:#00aaff; font-family:'Orbitron'; margin-bottom:2px;">[${item.type.toUpperCase()}]</p>
                    <p>${item.desc}</p>
                    ${!isOwned ? `<span style="color:#FFD700; font-family:'Orbitron'">${item.price} PH</span>` : ''}
                </div>
                ${btnHTML}
            </div>`;
        }).join('');
    }

    // 2. RENDERIZAR ARSENAL (Ebooks y Reliquias Premium)
    function renderArsenal() {
        const grid = document.getElementById('arsenal-grid');
        if (grid) {
            grid.innerHTML = ARSENAL_DB.map(book => {
                const errorImg = "this.src='https://placehold.co/400x600/000/gold?text=PORTADA'";
                const hotmartLink = `'${book.link}'`; 
                return `
                <div class="arsenal-card">
                    <div class="cover-wrapper" onclick="window.open(${hotmartLink}, '_blank')">
                        <img src="${book.img}" class="book-cover-img" alt="${book.title}" onerror="${errorImg}">
                    </div>
                    <div class="arsenal-info">
                        <h3 class="arsenal-title" onclick="window.open(${hotmartLink}, '_blank')">${book.title}</h3>
                        <p class="arsenal-desc">${book.desc}</p>
                        <button onclick="window.open(${hotmartLink}, '_blank')" class="arsenal-buy-btn">ADQUIRIR AHORA <i class="fas fa-external-link-alt"></i></button>
                    </div>
                </div>`;
            }).join('');
        }

        const eliteGrid = document.getElementById('elite-relics-grid');
        if (eliteGrid && StoicQuest.userState && window.SHOP_ITEMS) {
            const inventory = StoicQuest.userState.inventory ||[];
            
            // Filtrar solo las reliquias PREMIUM
            const eliteItems = window.SHOP_ITEMS.filter(item => item.price === 'PREMIUM');
            
            // Precios reales en dólares
            const realPrices = {
                'skin_god_emperor': '4.99',
                'border_olympus': '3.99',
                'skin_dragon_king': '5.99',
                'border_celestial': '2.99',
                'skin_valkyrie': '6.99',
                'border_poseidon': '4.99',
                'title_founder': '9.99'
            };

            eliteGrid.innerHTML = eliteItems.map(item => {
                const isOwned = inventory.includes(item.id);
                const realPrice = realPrices[item.id] || '5.00';
                const payType = item.id === 'title_founder' ? 'elite_bundle_founder' : `elite_${item.id}`;

                let btnHTML = isOwned 
                    ? `<button class="armory-btn equipped" disabled><i class="fas fa-check"></i> ADQUIRIDO (Ve a la Armería)</button>`
                    : `<button class="armory-btn buy" style="background: #00ffff; color: #000; border: none; font-weight: bold;" onclick="initiateOffering('${payType}', '${realPrice}', '${item.name}', '${item.desc}')">COMPRAR POR $${realPrice} USD</button>`;

                return `
                <div class="tarot-card" style="border-color: #00ffff; box-shadow: 0 5px 20px rgba(0,255,255,0.1);" onpointerenter="previewRelic('${item.id}', 'skin')" onpointerleave="clearPreview()">
                    <div class="item-visual" style="font-size: 4rem; filter: drop-shadow(0 0 15px #00ffff);">${item.icon}</div>
                    <div class="item-info">
                        <h4 style="color: #00ffff;">${item.name}</h4>
                        <p>${item.desc}</p>
                    </div>
                    ${btnHTML}
                </div>`;
            }).join('');
        }
    }

    // 3. COMPRAR CON PUNTOS (PH)
    async function buyItem(itemId, price) {
        if (!confirm(`¿Comprar por ${price} PH?`)) return;
        const uid = StoicQuest.auth.currentUser.uid;
        const userRef = StoicQuest.db.collection('usuarios').doc(uid);

        try {
            // OPTIMISTIC UI: Actualizar localmente al instante
            StoicQuest.userState.spentPH = (StoicQuest.userState.spentPH || 0) + price;
            if (!StoicQuest.userState.inventory) StoicQuest.userState.inventory =[];
            StoicQuest.userState.inventory.push(itemId);
            
            render(); 
            if (typeof FX_ENGINE !== 'undefined') FX_ENGINE.triggerVisual('gold');

            // Guardar en Firebase
            await StoicQuest.db.runTransaction(async (t) => {
                const doc = await t.get(userRef);
                const data = doc.data();
                const balance = (data.totalPH || 0) - (data.spentPH || 0);
                if (balance < price) throw new Error("Fondos insuficientes.");
                
                t.update(userRef, {
                    spentPH: firebase.firestore.FieldValue.increment(price),
                    inventory: firebase.firestore.FieldValue.arrayUnion(itemId)
                });
            });
        } catch (e) {
            console.error(e);
            alert("Error en la compra: " + e.message);
            // Revertir si falla
            StoicQuest.userState.inventory = StoicQuest.userState.inventory.filter(id => id !== itemId);
            StoicQuest.userState.spentPH -= price;
            render();
        }
    }

    // 4. EQUIPAR / DESEQUIPAR INSTANTÁNEO
    async function equipItem(itemId, itemType) {
        if (!StoicQuest.auth.currentUser) return;

        if (!StoicQuest.userState.equipped) StoicQuest.userState.equipped = {};
        const currentEquipped = StoicQuest.userState.equipped;
        
        // Si hace clic en el que ya tiene, se lo quita. Si no, lo reemplaza.
        const isUnequipping = currentEquipped[itemType] === itemId;
        if (isUnequipping) {
            delete currentEquipped[itemType]; 
        } else {
            currentEquipped[itemType] = itemId; 
        }

        // Forzar actualización visual en toda la app al instante
        if (StoicQuest.UI && typeof StoicQuest.UI.syncAll === 'function') {
            StoicQuest.UI.syncAll(StoicQuest.userState);
        }
        render(); 

        // Disparar Efectos Especiales (Sonido y Color)
        if (!isUnequipping && typeof FX_ENGINE !== 'undefined') {
            FX_ENGINE.playSound(itemId);
            FX_ENGINE.triggerVisual(itemId);
        }

        // Guardar en Firebase en segundo plano
        try {
            const uid = StoicQuest.auth.currentUser.uid;
            await StoicQuest.db.collection('usuarios').doc(uid).update({ equipped: currentEquipped });
        } catch (e) {
            console.error("Error al sincronizar equipamiento:", e);
        }
    }

    // =========================================================
    // MOTOR DE PRUEBA SOCIAL (FOMO)
    // =========================================================
    let socialProofInterval;

    function startSocialProof() {
        if (socialProofInterval) clearInterval(socialProofInterval);
        
        const toast = document.getElementById('social-proof-toast');
        if (!toast) return;

        const names =["Marco A.", "Séneca99", "Atenea_X", "Espartano", "Julio C.", "Epicteto_Real", "Guerrero_7", "Titán_01"];
        const actions =[
            { text: "acaba de unirse al Cónclave 777", icon: "👁️‍🗨️", color: "#00ffff" },
            { text: "compró la skin Emperador Divino", icon: "👑", color: "#FFD700" },
            { text: "adquirió el Marco del Olimpo", icon: "⚡", color: "#00ffff" },
            { text: "hizo una Ofrenda Libre a la Legión", icon: "🔥", color: "#ff4500" },
            { text: "desbloqueó el título Mecenas Fundador", icon: "🏛️", color: "#FFD700" }
        ];

        // Ejecutar cada 20 segundos
        socialProofInterval = setInterval(() => {
            // Solo mostrar si el usuario está en la pestaña del Arsenal
            if (StoicQuest.currentView !== 'arsenal') return;

            const name = names[Math.floor(Math.random() * names.length)];
            const action = actions[Math.floor(Math.random() * actions.length)];
            
            toast.innerHTML = `<span style="font-size:1.5rem; filter:drop-shadow(0 0 5px ${action.color});">${action.icon}</span> 
                               <span><b>${name}</b> ${action.text}</span>`;
            
            toast.classList.add('show');
            
            // Ocultar después de 5 segundos
            setTimeout(() => {
                toast.classList.remove('show');
            }, 5000); 

        }, 20000); 
    }

    // Iniciar el motor al cargar el módulo
    setTimeout(startSocialProof, 3000);

    return { render, buyItem, equipItem, renderArsenal };
})();