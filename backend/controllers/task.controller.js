const Task = require("../models/Task");
const ActivityLog = require("../models/ActivityLog");
const Notification = require("../models/Notification");
const User = require("../models/User");
const Project = require("../models/Project");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const uploadService = require("../services/upload.service");
const logger = require("../utils/logger");

// Helper to log activities
const logActivity = async (userId, action, details, taskId = null, projectId = null) => {
  try {
    await ActivityLog.create({ user: userId, action, details, task: taskId, project: projectId });
  } catch (error) {
    logger.error(`Failed to create activity log: ${error.message}`);
  }
};

// Helper to send notifications
const sendNotification = async (req, userId, content, type, link = "") => {
  try {
    const notification = await Notification.create({
      user: userId,
      content,
      type,
      link,
    });
    
    const io = req.app.get("io");
    if (io) {
      io.to(userId.toString()).emit("notification", notification);
      io.emit("update-notifications-badge", { userId });
    }
  } catch (error) {
    logger.error(`Failed to send notification: ${error.message}`);
  }
};

// Emit general task list update event
const triggerTasksUpdate = (req) => {
  const io = req.app.get("io");
  if (io) {
    io.emit("tasks-updated");
  }
};

// Create Task
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate, labels, assignedTo, project } = req.body;

    const taskData = {
      title,
      description,
      priority,
      status,
      dueDate: dueDate || null,
      labels: labels || [],
      assignedTo: assignedTo || null,
      project: project || null,
      createdBy: req.user._id,
    };

    // Handle attachments if any
    if (req.files && req.files.length > 0) {
      const attachments = [];
      for (const file of req.files) {
        try {
          const uploadResult = await uploadService.uploadFile(file.path, "attachments");
          attachments.push({
            name: file.originalname,
            url: uploadResult.url,
            publicId: uploadResult.publicId,
          });
        } catch (uploadErr) {
          logger.error(`Failed to upload attachment: ${uploadErr.message}`);
        }
      }
      taskData.attachments = attachments;
    }

    const task = await Task.create(taskData);
    
    // Log activity
    await logActivity(req.user._id, "Task Created", `Created task: "${task.title}"`, task._id, task.project);

    // Notify assignee if assigned
    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      await sendNotification(
        req,
        assignedTo,
        `You have been assigned a new task: "${task.title}"`,
        "TASK_ASSIGNED",
        `/tasks`
      );
    }

    triggerTasksUpdate(req);

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "id name email avatar")
      .populate("createdBy", "id name email avatar");

    res.status(201).json(new ApiResponse(201, populatedTask, "Task created successfully"));
  } catch (error) {
    next(error);
  }
};

// Get Tasks (with Search, Pagination, Filtering, Sorting, Soft deletes)
const getTasks = async (req, res, next) => {
  try {
    const {
      search,
      status,
      priority,
      category, // maps to labels
      assignedTo,
      project,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
      includeDeleted = "false",
      includeArchived = "false",
    } = req.query;

    const query = {
      isDeleted: includeDeleted === "true",
      isArchived: includeArchived === "true",
    };

    // If project is supplied, filter by project. Otherwise, restrict to user's tasks or tasks in projects they belong to
    if (project) {
      query.project = project;
    } else {
      // Find projects the user belongs to
      const myProjects = await Project.find({
        $or: [{ createdBy: req.user._id }, { "members.user": req.user._id }],
      }).select("_id");
      const projectIds = myProjects.map((p) => p._id);

      query.$or = [
        { createdBy: req.user._id },
        { assignedTo: req.user._id },
        { project: { $in: projectIds } },
      ];
    }

    // Search query (case-insensitive title and description match)
    if (search) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ],
      });
    }

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (category) {
      // Map category to labels search
      query.labels = { $in: [category] };
    }

    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    // Sort mapping
    const sort = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const tasks = await Task.find(query)
      .populate("assignedTo", "id name email avatar")
      .populate("createdBy", "id name email avatar")
      .populate("project", "id name")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Task.countDocuments(query);

    res.status(200).json(
      new ApiResponse(
        200,
        {
          tasks,
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
        "Tasks fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

// Get Task by ID (with Comments & Activity Logs)
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate("assignedTo", "id name email avatar")
      .populate("createdBy", "id name email avatar")
      .populate("project", "id name");

    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    // Retrieve comments
    const Comment = require("../models/Comment");
    const comments = await Comment.find({ task: id })
      .populate("user", "id name email avatar")
      .populate("replies.user", "id name email avatar")
      .sort({ createdAt: 1 });

    // Retrieve activities
    const activityLogs = await ActivityLog.find({ task: id })
      .populate("user", "id name email")
      .sort({ createdAt: -1 })
      .limit(30);

    const taskDetails = {
      ...task.toObject(),
      comments,
      activityLogs,
    };

    res.status(200).json(new ApiResponse(200, taskDetails, "Task details fetched successfully"));
  } catch (error) {
    next(error);
  }
};

// Update Task
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, priority, status, dueDate, labels, assignedTo, project, isArchived } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    const previousAssignee = task.assignedTo;
    const previousStatus = task.status;

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (status) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (labels) task.labels = labels;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
    if (project !== undefined) task.project = project || null;
    if (isArchived !== undefined) task.isArchived = isArchived;

    // Handle new attachments if any
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const uploadResult = await uploadService.uploadFile(file.path, "attachments");
          task.attachments.push({
            name: file.originalname,
            url: uploadResult.url,
            publicId: uploadResult.publicId,
          });
        } catch (uploadErr) {
          logger.error(`Failed to upload attachment: ${uploadErr.message}`);
        }
      }
    }

    await task.save();

    // Log Activity
    await logActivity(
      req.user._id,
      "Task Updated",
      `Updated task status from "${previousStatus}" to "${task.status}"`,
      task._id,
      task.project
    );

    // Notify new assignee if changed
    if (assignedTo && assignedTo.toString() !== req.user._id.toString() && (!previousAssignee || previousAssignee.toString() !== assignedTo.toString())) {
      await sendNotification(
        req,
        assignedTo,
        `You have been assigned the task: "${task.title}"`,
        "TASK_ASSIGNED",
        `/tasks`
      );
    }

    // Notify creator/assignee if status changed
    if (previousStatus !== task.status) {
      const usersToNotify = [task.createdBy];
      if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
        usersToNotify.push(task.assignedTo);
      }

      for (const uId of usersToNotify) {
        if (uId.toString() !== req.user._id.toString()) {
          await sendNotification(
            req,
            uId,
            `Task "${task.title}" status changed to ${task.status}`,
            "STATUS_UPDATED",
            `/tasks`
          );
        }
      }
    }

    triggerTasksUpdate(req);

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "id name email avatar")
      .populate("createdBy", "id name email avatar");

    res.status(200).json(new ApiResponse(200, populatedTask, "Task updated successfully"));
  } catch (error) {
    next(error);
  }
};

// Delete Task (Soft Delete)
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    task.isDeleted = true;
    await task.save();

    await logActivity(req.user._id, "Task Deleted", `Soft-deleted task: "${task.title}"`, task._id, task.project);

    triggerTasksUpdate(req);

    res.status(200).json(new ApiResponse(200, {}, "Task soft-deleted successfully"));
  } catch (error) {
    next(error);
  }
};

// Restore Soft Deleted Task
const restoreTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    task.isDeleted = false;
    await task.save();

    await logActivity(req.user._id, "Task Restored", `Restored soft-deleted task: "${task.title}"`, task._id, task.project);

    triggerTasksUpdate(req);

    res.status(200).json(new ApiResponse(200, {}, "Task restored successfully"));
  } catch (error) {
    next(error);
  }
};

// Duplicate Task
const duplicateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    const duplicatedData = {
      title: `${task.title} (Copy)`,
      description: task.description,
      priority: task.priority,
      status: "TODO",
      dueDate: task.dueDate,
      labels: task.labels,
      assignedTo: task.assignedTo,
      project: task.project,
      createdBy: req.user._id,
    };

    const newDoc = await Task.create(duplicatedData);

    await logActivity(req.user._id, "Task Duplicated", `Cloned task "${task.title}" to "${newDoc.title}"`, newDoc._id, newDoc.project);

    triggerTasksUpdate(req);

    res.status(201).json(new ApiResponse(201, newDoc, "Task duplicated successfully"));
  } catch (error) {
    next(error);
  }
};

// Bulk Delete
const bulkDelete = async (req, res, next) => {
  try {
    const { taskIds } = req.body;

    if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
      throw new ApiError(400, "Invalid payload. Provide an array of taskIds");
    }

    await Task.updateMany({ _id: { $in: taskIds } }, { $set: { isDeleted: true } });

    for (const tId of taskIds) {
      await logActivity(req.user._id, "Task Deleted (Bulk)", "Soft-deleted during bulk operation", tId);
    }

    triggerTasksUpdate(req);

    res.status(200).json(new ApiResponse(200, {}, "Tasks soft-deleted successfully in bulk"));
  } catch (error) {
    next(error);
  }
};

// Bulk Update Status
const bulkUpdateStatus = async (req, res, next) => {
  try {
    const { taskIds, status } = req.body;

    if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0 || !status) {
      throw new ApiError(400, "Invalid payload. Provide taskIds array and target status");
    }

    // Update status
    const updateQuery = { status };
    if (status === "COMPLETED") {
      updateQuery.completedAt = new Date();
    } else {
      updateQuery.completedAt = null;
    }

    await Task.updateMany({ _id: { $in: taskIds } }, { $set: updateQuery });

    for (const tId of taskIds) {
      await logActivity(req.user._id, "Task Status Updated (Bulk)", `Status set to ${status} in bulk`, tId);
    }

    triggerTasksUpdate(req);

    res.status(200).json(new ApiResponse(200, {}, "Tasks status updated in bulk successfully"));
  } catch (error) {
    next(error);
  }
};

// Get Dashboard Analytics
const getDashboardStats = async (req, res, next) => {
  try {
    const { project } = req.query;
    const baseQuery = { isDeleted: false, isArchived: false };
    
    if (project) {
      baseQuery.project = project;
    } else {
      // Restrict stats to tasks owned by user, assigned, or in projects they belong to
      const myProjects = await Project.find({
        $or: [{ createdBy: req.user._id }, { "members.user": req.user._id }],
      }).select("_id");
      const projectIds = myProjects.map((p) => p._id);

      baseQuery.$or = [
        { createdBy: req.user._id },
        { assignedTo: req.user._id },
        { project: { $in: projectIds } },
      ];
    }

    const allTasks = await Task.find(baseQuery);

    const stats = {
      totalTasks: allTasks.length,
      completedTasks: allTasks.filter((t) => t.status === "COMPLETED").length,
      pendingTasks: allTasks.filter((t) => t.status === "TODO" || t.status === "IN_PROGRESS").length,
      cancelledTasks: allTasks.filter((t) => t.status === "CANCELLED").length,
      overdueTasks: allTasks.filter((t) => t.status !== "COMPLETED" && t.dueDate && new Date(t.dueDate) < new Date()).length,
      todayTasks: allTasks.filter((t) => {
        if (!t.dueDate) return false;
        const d = new Date(t.dueDate);
        const today = new Date();
        return d.toDateString() === today.toDateString();
      }).length,
    };

    // Distributions
    const statuses = ["TODO", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
    const statusDistribution = statuses.map((s) => ({
      name: s.replace("_", " "),
      value: allTasks.filter((t) => t.status === s).length,
    }));

    const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    const priorityDistribution = priorities.map((p) => ({
      name: p,
      value: allTasks.filter((t) => t.priority === p).length,
    }));

    // Categories (using labels for mapping category stats)
    const categoryDistributionMap = {};
    allTasks.forEach((t) => {
      t.labels.forEach((l) => {
        categoryDistributionMap[l] = (categoryDistributionMap[l] || 0) + 1;
      });
    });
    const categoryDistribution = Object.keys(categoryDistributionMap).map((k) => ({
      name: k,
      value: categoryDistributionMap[k],
    }));

    // Weekly Productivity (last 7 days completed tasks)
    const weeklyProductivity = [];
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = days[d.getDay()];
      const completedCount = allTasks.filter((t) => {
        return (
          t.status === "COMPLETED" &&
          t.completedAt &&
          new Date(t.completedAt).toDateString() === d.toDateString()
        );
      }).length;
      weeklyProductivity.push({ day: dayName, completed: completedCount });
    }

    // Monthly Productivity (last 6 months)
    const monthlyProductivity = [];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = months[d.getMonth()];
      const completedCount = allTasks.filter((t) => {
        if (t.status !== "COMPLETED" || !t.completedAt) return false;
        const cDate = new Date(t.completedAt);
        return cDate.getMonth() === d.getMonth() && cDate.getFullYear() === d.getFullYear();
      }).length;
      monthlyProductivity.push({ month: monthName, completed: completedCount });
    }

    // Recent Activities
    const recentActivities = await ActivityLog.find({
      $or: [
        { user: req.user._id },
        { task: { $in: allTasks.map((t) => t._id) } },
      ],
    })
      .populate("user", "id name")
      .sort({ createdAt: -1 })
      .limit(6);

    // Upcoming deadlines (next 5 days)
    const upcomingDeadlines = allTasks
      .filter((t) => t.status !== "COMPLETED" && t.dueDate && new Date(t.dueDate) > new Date())
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);

    // Recent Tasks
    const recentTasks = [...allTasks]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    res.status(200).json(
      new ApiResponse(
        200,
        {
          stats,
          charts: {
            statusDistribution,
            priorityDistribution,
            categoryDistribution,
            weeklyProductivity,
            monthlyProductivity,
          },
          recentActivities,
          upcomingDeadlines,
          recentTasks,
        },
        "Dashboard statistics fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  restoreTask,
  duplicateTask,
  bulkDelete,
  bulkUpdateStatus,
  getDashboardStats,
};
