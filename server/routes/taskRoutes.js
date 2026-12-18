const express = require("express");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const { protect } = require("../middleware/authMiddleware");
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getStats,
} = require("../controllers/taskController");

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

const taskRules = [
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  body("priority").optional().isIn(["low", "medium", "high"]).withMessage("Invalid priority"),
  body("status").optional().isIn(["todo", "in-progress", "done"]).withMessage("Invalid status"),
  body("deadline").optional({ values: "falsy" }).isISO8601().withMessage("Invalid deadline date"),
];

// Reject malformed ids with 400 instead of crashing
router.param("id", (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid task id" });
  }
  next();
});

router.use(protect); // every task route needs login

router.get("/stats", getStats); // must be before "/:id"
router.route("/")
  .get(getTasks)
  .post([body("title").trim().notEmpty().withMessage("Title is required"), ...taskRules], validate, createTask);
router.route("/:id")
  .put(taskRules, validate, updateTask)
  .delete(deleteTask);

module.exports = router;