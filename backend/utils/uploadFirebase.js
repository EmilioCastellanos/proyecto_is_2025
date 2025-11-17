const { ref, uploadBytes, getDownloadURL } = require("firebase/storage");
const { storage } = require("../firebase");

async function uploadToFirebase(file, path) {
    console.log("file qué diga path jaja perdón: ", path)
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file.buffer, { contentType: file.mimetype });
    return await getDownloadURL(snapshot.ref);
}

module.exports = { uploadToFirebase };
