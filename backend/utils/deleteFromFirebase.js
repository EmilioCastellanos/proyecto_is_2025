const { ref, listAll, deleteObject } = require("firebase/storage");
const { storage } = require("../firebase");

/**
 * Elimina recursivamente todos los archivos dentro de una carpeta en Firebase Storage.
 * @param {string} folderPath - Ruta de la carpeta (por ejemplo: "evidencias/123")
 */
async function deleteFolderFromFirebase(folderPath) {
    try {
        const folderRef = ref(storage, folderPath);
        const listResult = await listAll(folderRef);

        // Borrar todos los archivos dentro de la carpeta
        const deletePromises = listResult.items.map((itemRef) => deleteObject(itemRef));

        // Borrar recursivamente subcarpetas si las hubiera
        const subfolderDeletes = listResult.prefixes.map((subfolderRef) =>
            deleteFolderFromFirebase(subfolderRef.fullPath)
        );

        await Promise.all([...deletePromises, ...subfolderDeletes]);

        console.log(`Carpeta eliminada exitosamente: ${folderPath}`);
    } catch (err) {
        console.error(`Error al eliminar carpeta ${folderPath}:`, err);
        throw err;
    }
}

module.exports = { deleteFolderFromFirebase };
