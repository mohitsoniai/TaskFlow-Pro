const Project = require("../models/Project");
const User = require("../models/User");
const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const emailService = require("../services/email.service");
const logger = require("../utils/logger");

// Create Project
const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: "OWNER" }],
    });

    res.status(201).json(new ApiResponse(201, project, "Project created successfully"));
  } catch (error) {
    next(error);
  }
};

// Get Projects the user belongs to
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      $or: [{ createdBy: req.user._id }, { "members.user": req.user._id }],
    })
      .populate("createdBy", "id name email avatar")
      .populate("members.user", "id name email avatar");

    res.status(200).json(new ApiResponse(200, projects, "Projects fetched successfully"));
  } catch (error) {
    next(error);
  }
};

// Get Project Details by ID
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id)
      .populate("createdBy", "id name email avatar")
      .populate("members.user", "id name email avatar");

    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    // Verify membership
    const isMember = project.members.some((m) => m.user._id.toString() === req.user._id.toString());
    if (!isMember && project.createdBy.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "You do not have access to this project");
    }

    res.status(200).json(new ApiResponse(200, project, "Project details fetched successfully"));
  } catch (error) {
    next(error);
  }
};

// Invite/Add Member to Project
const addMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, role = "MEMBER" } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    // Only owner/creator can add members
    if (project.createdBy.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "Only the project owner can invite members");
    }

    const invitedUser = await User.findOne({ email });

    if (!invitedUser) {
      // User doesn't exist yet, send invite link
      try {
        await emailService.sendProjectInvitationEmail(email, req.user.name, project.name);
      } catch (err) {
        logger.error(`Could not send project invitation: ${err.message}`);
      }
      return res.status(200).json(
        new ApiResponse(200, null, `User does not exist on TaskFlow Pro yet. An invitation email was sent to ${email}.`)
      );
    }

    // Check if user is already a member
    const alreadyMember = project.members.some(
      (m) => m.user.toString() === invitedUser._id.toString()
    );
    if (alreadyMember) {
      throw new ApiError(400, "User is already a member of this project");
    }

    project.members.push({ user: invitedUser._id, role });
    await project.save();

    res.status(200).json(new ApiResponse(200, project, `Added ${invitedUser.name} to the project`));
  } catch (error) {
    next(error);
  }
};

// Delete Project
const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    if (project.createdBy.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "Only the project owner can delete this project");
    }

    await Project.findByIdAndDelete(id);
    // Disconnect tasks from this project
    await Task.updateMany({ project: id }, { $set: { project: null } });

    res.status(200).json(new ApiResponse(200, {}, "Project deleted successfully"));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  addMember,
  deleteProject,
};
