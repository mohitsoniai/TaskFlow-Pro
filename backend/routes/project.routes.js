const express = require("express");
const router = express.Router();
const projectController = require("../controllers/project.controller");
const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validation.middleware");
const { createProjectRules, addMemberRules } = require("../validators/project.validator");

// All project routes are protected
router.use(authMiddleware.verifyJWT);

router.post("/", createProjectRules, validate, projectController.createProject);
router.get("/", projectController.getProjects);
router.get("/:id", projectController.getProjectById);
router.post("/:id/members", addMemberRules, validate, projectController.addMember);
router.delete("/:id", projectController.deleteProject);

module.exports = router;
