const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

/**
 * @desc  List the authenticated user's tasks (paginated, filterable)
 * @route GET /api/v1/tasks?page=&limit=&status=&priority=&search=
 * @access Private
 */
const getTasks = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const filter = { owner: req.user._id };

  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.search) {
    filter.title = { $regex: req.query.search, $options: "i" };
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
      hasNextPage: skip + tasks.length < total,
      hasPrevPage: page > 1,
    },
  });
});

/**
 * @desc  Get a single task by id (must belong to the requesting user)
 * @route GET /api/v1/tasks/:id
 * @access Private
 */
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });

  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  res.status(200).json({ success: true, data: task });
});

/**
 * @desc  Create a new task owned by the authenticated user
 * @route POST /api/v1/tasks
 * @access Private
 */
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate,
    owner: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Task created successfully.",
    data: task,
  });
});

/**
 * @desc  Update an existing task (partial update supported)
 * @route PUT /api/v1/tasks/:id
 * @access Private
 */
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });

  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  const allowedFields = ["title", "description", "status", "priority", "dueDate"];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      task[field] = req.body[field];
    }
  });

  await task.save();

  res.status(200).json({
    success: true,
    message: "Task updated successfully.",
    data: task,
  });
});

/**
 * @desc  Delete a task
 * @route DELETE /api/v1/tasks/:id
 * @access Private
 */
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully.",
    data: { id: req.params.id },
  });
});

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };
