const Task = require("../models/Task");

const FIELDS = ["title", "description", "priority", "status", "deadline", "category", "subtasks"];
const pick = (body) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/tasks?search=&status=&priority=&category=&sort=
exports.getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, category, sort } = req.query;
    const filter = { user: req.user._id };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

    const allowedSort = ["createdAt", "-createdAt", "deadline", "-deadline", "title"];
    const sortBy = allowedSort.includes(sort) ? sort : "-createdAt";

    const tasks = await Task.find(filter).sort(sortBy);
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const task = await Task.create({ ...pick(req.body), user: req.user._id });
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/stats
exports.getStats = async (req, res, next) => {
  try {
    const user = req.user._id;
    const [total, todo, inProgress, done, overdue] = await Promise.all([
      Task.countDocuments({ user }),
      Task.countDocuments({ user, status: "todo" }),
      Task.countDocuments({ user, status: "in-progress" }),
      Task.countDocuments({ user, status: "done" }),
      Task.countDocuments({ user, status: { $ne: "done" }, deadline: { $lt: new Date() } }),
    ]);
    const completion = total ? Math.round((done / total) * 100) : 0;
    res.json({ total, todo, inProgress, done, overdue, completion });
  } catch (error) {
    next(error);
  }
};