const express = require("express");
const router = express.Router();
const { searchUsers, getFriends, deleteFriendship, sendFriendRequest, getPendingFriendRequests, acceptFriendRequest, denyFriendRequest, getRequests } = require("../controllers/friendshipController");
const verifyToken = require("../middleware/authMiddleware");

router.get("/search", verifyToken, searchUsers);
router.get("/list", verifyToken, getFriends);
router.delete("/:friendId", verifyToken, deleteFriendship);
router.post("/request", verifyToken, sendFriendRequest);
router.get("/pending", verifyToken, getPendingFriendRequests);
router.post("/request/:friendId/accept", verifyToken, acceptFriendRequest);
router.post("/request/:friendId/deny", verifyToken, denyFriendRequest);

module.exports = router;
