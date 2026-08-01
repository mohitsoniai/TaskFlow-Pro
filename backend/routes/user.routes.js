const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middleware/auth.middleware");
const { upload } = require("../services/upload.service");

// All routes are protected
router.use(authMiddleware.verifyJWT);

router.get("/profile", userController.getProfile);
router.patch("/profile", upload.single("avatar"), userController.updateProfile);
router.get("/", userController.getAllUsers);

module.exports = router;
