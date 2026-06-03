// =========================================================
// MÓDULO DE ALMACENAMIENTO (FIREBASE STORAGE) ☁️
// =========================================================
StoicQuest.Storage = (function() {
    let storage;

    function init() {
        try {
            storage = firebase.storage();
            console.log("Storage Module Online ☁️");
        } catch (e) {
            console.error("Firebase Storage SDK no encontrado.", e);
        }
    }

    /**
     * Sube un archivo de imagen comprimido al Ágora.
     * @param {File} file El archivo de imagen.
     * @returns {Promise<string>} La URL pública de descarga de la imagen.
     */
    async function uploadAgoraImage(file) {
        const user = firebase.auth().currentUser;
        if (!user) throw new Error("Debes iniciar sesión para subir imágenes.");
        
        // Crear una ruta única para que las imágenes no se sobreescriban
        const filePath = `agora_images/${user.uid}/${Date.now()}_${file.name}`;
        const fileRef = storage.ref(filePath);

        return new Promise((resolve, reject) => {
            const task = fileRef.put(file);
            
            task.on('state_changed',
                (snapshot) => {
                    // Aquí podríamos poner una barra de progreso en el futuro
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    console.log('Subiendo imagen: ' + Math.round(progress) + '%');
                },
                (error) => {
                    console.error("Error al subir a Firebase:", error);
                    reject(error);
                },
                async () => {
                    // Cuando termina, obtenemos el link público de la imagen
                    const downloadURL = await task.snapshot.ref.getDownloadURL();
                    resolve(downloadURL);
                }
            );
        });
    }

    // Inicializar automáticamente al cargar el script
    init();

    return {
        uploadAgoraImage: uploadAgoraImage
    };
})();