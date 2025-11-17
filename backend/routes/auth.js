const express = require('express');
const { login, register, me, logout, updateUser, checkUsername } = require('../controllers/authController');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/me', me);
router.put('/update', updateUser);
router.post('/logout', logout);
router.get("/check-username/:username", checkUsername);

module.exports = router;
