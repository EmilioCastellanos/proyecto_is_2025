const express = require('express');
const { 
    getReto, 
    getAllRetos, 
    createReto, 
    joinReto, 
    leaveReto, 
    addProgress,
    checkUserParticipation,
    getAvailableRetos,
    getCreatedRetos,
    getParticipatingRetos,
    updateReto,
    getParticipantsByReto,
    deleteReto
} = require('../controllers/retoController');

const router = express.Router();

// Rutas públicas
router.get('/', getAllRetos);
router.get('/:id', getReto);

// Rutas protegidas (requieren autenticación)
router.post('/', createReto);
router.post('/:id/join', joinReto);
router.post('/:id/leave', leaveReto);
router.post('/:id/progress', addProgress);
router.get('/:id/participation', checkUserParticipation);
router.get('/available/:id_usuario', getAvailableRetos);
router.get('/created/:idUsuario', getCreatedRetos);
router.get('/participating/:idUsuario', getParticipatingRetos);
router.put('/edit/:idReto', updateReto);
router.get("/:idReto/participants", getParticipantsByReto);
router.delete("/delete/:id_reto", deleteReto);


module.exports = router;
