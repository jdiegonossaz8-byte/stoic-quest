// =========================================================
// MÓDULO DE AUTENTICACIÓN Y RACHA (STREAK) - VERSIÓN FINAL 🔥
// =========================================================
StoicQuest.Auth = (function() {
    let isProcessing = false;
    const splashScreen = document.getElementById('splash-screen');

    function hideSplashScreen() {
        if (splashScreen && splashScreen.style.display !== 'none') {
            splashScreen.classList.add('loaded');
            setTimeout(() => {
                splashScreen.style.display = 'none';
            }, 1000);
        }
    }

    // --- SISTEMA INTELIGENTE DE RACHA (STREAK) ---
    async function checkAndUpdateStreak(userRef, userData) {
        if (!userData.lastActive) return; // Si es nuevo, no hacemos nada aún

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        const lastActiveDate = userData.lastActive.toDate();
        const lastDate = new Date(lastActiveDate.getFullYear(), lastActiveDate.getMonth(), lastActiveDate.getDate());
        
        const diffTime = today - lastDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        let currentStreak = userData.streak || 0;
        let newStreak = currentStreak;
        let needsUpdate = false;

        if (diffDays === 1) {
            // Se conectó ayer: ¡Suma 1 a la racha!
            newStreak += 1;
            needsUpdate = true;
            console.log(`🔥 Disciplina mantenida. Nueva racha: ${newStreak}`);
        } else if (diffDays > 1) {
            // Pasaron 2 o más días: Pierde la racha
            newStreak = 0;
            needsUpdate = true;
            if (currentStreak > 0) {
                alert("⚡ Has roto tu juramento de disciplina. Tu racha ha vuelto a cero. Levántate y vuelve a empezar.");
            }
        } else if (diffDays === 0) {
            // Se conectó hoy mismo. Solo actualizamos la hora de última conexión.
            needsUpdate = true;
        }

        // Si hubo cambios en los días, actualizamos la base de datos
        if (needsUpdate) {
            await userRef.update({
                streak: newStreak,
                lastActive: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
    }

    async function handleAuthStateChange(user) {
        if (isProcessing) return;
        isProcessing = true;

        try {
            if (user) {
                console.log("Acceso concedido:", user.uid);
                const userDocRef = StoicQuest.db.collection('usuarios').doc(user.uid);
                let userDoc = await userDocRef.get();

                if (!userDoc.exists) {
                    console.log("Usuario nuevo detectado. Creando perfil en Firestore...");
                    const initialProfile = {
                        displayName: user.displayName || "Guerrero",
                        email: user.email,
                        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                        lastActive: firebase.firestore.FieldValue.serverTimestamp(),
                        totalPH: 0, seasonPH: 0, streak: 0,
                        avatarId: 'av_1', equipped: {}, inventory:[], spentPH: 0,
                        rankTitle: "INICIADO", completedMissions:[]
                    };
                    await userDocRef.set(initialProfile);
                } else {
                    // USUARIO EXISTENTE: Evaluamos su disciplina (Racha)
                    await checkAndUpdateStreak(userDocRef, userDoc.data());
                }
                
                attachUserListener(user.uid);
                document.body.classList.remove('not-logged-in');
                
                const currentViewId = document.querySelector('.view[style*="block"]')?.id;
                if (!currentViewId || currentViewId === 'view-auth') {
                    StoicQuest.showView('landing');
                    // Mostrar guía si es su primera vez en este dispositivo
                if (!localStorage.getItem('stoic_has_seen_guide')) {
                    setTimeout(() => {
                        if(typeof window.openGuide === 'function') window.openGuide();
                    }, 1000); // Espera 1 segundo para que cargue el 3D y luego lanza la guía
                }
                }

            } else {
                console.log("Sesión cerrada o no iniciada.");
                if (StoicQuest.userListener) {
                    StoicQuest.userListener();
                    StoicQuest.userListener = null;
                }
                StoicQuest.userState = null;
                localStorage.removeItem('stoic_user_cache');
                document.body.classList.add('not-logged-in');
                StoicQuest.showView('auth');
            }
        } catch (e) {
            console.error("Error crítico en el flujo de autenticación:", e);
            if (StoicQuest.auth && StoicQuest.auth.currentUser) StoicQuest.auth.signOut();
        } finally {
            hideSplashScreen();
            isProcessing = false;
        }
    }

    function init() {
        if (StoicQuest.auth) {
            StoicQuest.auth.onAuthStateChanged(handleAuthStateChange);
        } else {
            console.error("Firebase Auth no disponible. Mostrando vista de autenticación.");
            StoicQuest.showView('auth');
            hideSplashScreen();
        }

        // --- NUEVO: LISTENER PARA LA TECLA ENTER ---
        const passInput = document.getElementById('auth-pass');
        const emailInput = document.getElementById('auth-email');
        
        const enterListener = function(e) {
            if (e.key === 'Enter') {
                e.preventDefault(); // Evita que la página recargue
                emailLogin(); // Dispara el inicio de sesión
            }
        };

        if (passInput) passInput.addEventListener('keypress', enterListener);
        if (emailInput) emailInput.addEventListener('keypress', enterListener);
    }

    // --- FUNCIONES AUXILIARES DE UI PARA AUTH ---
    function setButtonLoading(btnId, isLoading, originalText) {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        if (isLoading) {
            btn.disabled = true;
            btn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> FORJANDO...`;
            btn.style.opacity = "0.7";
        } else {
            btn.disabled = false;
            btn.innerHTML = originalText;
            btn.style.opacity = "1";
        }
    }

    function translateAuthError(errorCode) {
        switch(errorCode) {
            case 'auth/invalid-email': return "El formato del correo no es válido.";
            case 'auth/user-not-found': return "No existe un guerrero con este correo.";
            case 'auth/wrong-password': return "La contraseña es incorrecta.";
            case 'auth/email-already-in-use': return "Este correo ya pertenece a la Legión. Intenta entrar.";
            case 'auth/weak-password': return "Tu contraseña es débil. Usa al menos 6 caracteres.";
            case 'auth/popup-closed-by-user': return "Cancelaste el acceso con Google.";
            default: return "Error del servidor. Intenta de nuevo.";
        }
    }

    // --- FUNCIONES PRINCIPALES DE ACCESO ---
    async function emailRegister() {
        const email = document.getElementById('auth-email').value.trim();
        const pass = document.getElementById('auth-pass').value;
        if (!email || !pass) return alert("El correo y la contraseña son requeridos para forjar tu llave.");

        setButtonLoading('btn-register', true, 'REGISTRARSE');
        try {
            const cred = await StoicQuest.auth.createUserWithEmailAndPassword(email, pass);
            const name = prompt("Elige tu Nombre de Guerrero (Ej: Marco, Séneca, Espartano):", "Guerrero");
            if (cred.user && name) {
                await cred.user.updateProfile({ displayName: name.toUpperCase() });
            }
        } catch (err) {
            alert("⚠️ " + translateAuthError(err.code));
        } finally {
            setButtonLoading('btn-register', false, 'REGISTRARSE');
        }
    }

    async function emailLogin() {
        const email = document.getElementById('auth-email').value.trim();
        const pass = document.getElementById('auth-pass').value;
        if (!email || !pass) return alert("Ingresa tus credenciales para abrir las puertas.");

        setButtonLoading('btn-login', true, 'ENTRAR');
        try {
            await StoicQuest.auth.signInWithEmailAndPassword(email, pass);
        } catch (err) {
            alert("⚠️ " + translateAuthError(err.code));
        } finally {
            setButtonLoading('btn-login', false, 'ENTRAR');
        }
    }

    async function loginWithGoogle() {
        setButtonLoading('btn-google', true, '<i class="fab fa-google"></i> Acceder con Google');
        try {
            await StoicQuest.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
        } catch (e) {
            if (e.code !== 'auth/popup-closed-by-user') {
                alert("⚠️ " + translateAuthError(e.code));
            }
        } finally {
            setButtonLoading('btn-google', false, '<i class="fab fa-google"></i> Acceder con Google');
        }
    }

    async function resetPassword() {
        let email = document.getElementById('auth-email').value.trim();
        
        // Si el campo está vacío, le preguntamos amablemente
        if (!email) {
            email = prompt("Ingresa el correo de tu cuenta para forjar una nueva llave:");
            if (!email) return; // Si cancela el prompt, no hacemos nada
        }

        try {
            await StoicQuest.auth.sendPasswordResetEmail(email);
            alert(`📜 Mensajero enviado. Revisa la bandeja de entrada (y spam) de: ${email} para restaurar tu acceso.`);
        } catch (error) {
            alert("⚠️ " + translateAuthError(error.code));
        }
    }

    function logout() {
        if (confirm("¿Deseas retirarte del Templo por ahora?")) {
            StoicQuest.auth.signOut().then(() => {
                console.log("Sesión cerrada correctamente.");
                location.reload();
            }).catch(error => {
                console.error("Error al cerrar sesión:", error);
                location.reload();
            });
        }
    }

    return {
        init,
        emailRegister,
        emailLogin,
        loginWithGoogle,
        resetPassword,
        logout
    };
})();