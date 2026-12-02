const Employee = require("../models/Employee");
const AppError = require("../utils/AppError");
const logger = require("../utils/logger");
const asyncHandler = require("../utils/asyncHandler");
const { employeeFields } = require("../validators/employeeValidators");
const { savePicture, removePicture } = require("../utils/pictures");

async function accessError(eid, userId) {
  const exists = await Employee.exists({ _id: eid });
  if (exists) {
    logger.warn("Employee authorization denied", { userId, resourceId: eid });
    throw new AppError(403, "FORBIDDEN", "You do not own this employee");
  }
  throw new AppError(404, "EMPLOYEE_NOT_FOUND", "Employee not found");
}

const getEmployees = asyncHandler(async (req, res) => {
  const employees = await Employee.find({ user: req.user.id }).sort({
    created_at: -1,
  });
  res
    .status(200)
    .json({ success: true, count: employees.length, data: employees });
});

const createEmployee = asyncHandler(async (req, res) => {
  const picture = await savePicture(req.file);
  let employee;
  try {
    employee = await Employee.create({
      ...req.body,
      profile_picture: picture,
      user: req.user.id,
    });
  } catch (error) {
    await removePicture(picture);
    throw error;
  }
  logger.info("Employee created", {
    userId: req.user.id,
    employeeId: employee._id.toString(),
  });
  res.status(201).json({ success: true, data: employee });
});

const getEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({
    _id: req.params.eid,
    user: req.user.id,
  });
  if (!employee) await accessError(req.params.eid, req.user.id);
  res.status(200).json({ success: true, data: employee });
});

const updateEmployee = asyncHandler(async (req, res) => {
  const changes = Object.fromEntries(
    employeeFields
      .filter((field) => Object.prototype.hasOwnProperty.call(req.body, field))
      .map((field) => [field, req.body[field]]),
  );
  const picture = await savePicture(req.file);
  if (picture) changes.profile_picture = picture;
  let previous;
  try {
    // Return the previous document so a concurrent replacement cleans the right file.
    previous = await Employee.findOneAndUpdate(
      { _id: req.params.eid, user: req.user.id },
      { $set: changes },
      { new: false, runValidators: true },
    );
    if (!previous) await accessError(req.params.eid, req.user.id);
  } catch (error) {
    await removePicture(picture);
    throw error;
  }
  if (picture) await removePicture(previous.profile_picture);
  const employee = await Employee.findOne({
    _id: req.params.eid,
    user: req.user.id,
  });
  logger.info("Employee updated", {
    userId: req.user.id,
    employeeId: employee._id.toString(),
  });
  res.status(200).json({ success: true, data: employee });
});

const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findOneAndDelete({
    _id: req.query.eid,
    user: req.user.id,
  });
  if (!employee) await accessError(req.query.eid, req.user.id);
  await removePicture(employee.profile_picture);
  logger.info("Employee deleted", {
    userId: req.user.id,
    employeeId: employee._id.toString(),
  });
  res.status(204).send();
});

// Check ownership before multipart parsing, image processing, or disk writes.
const requireOwnedEmployee = asyncHandler(async (req, _res, next) => {
  if (!(await Employee.exists({ _id: req.params.eid, user: req.user.id }))) {
    await accessError(req.params.eid, req.user.id);
  }
  next();
});

function escapeSearch(value) {
  const special = "^$\\.*+?()[]{}|";
  return Array.from(value, (character) =>
    special.includes(character) ? "\\" + character : character,
  ).join("");
}

const searchEmployees = asyncHandler(async (req, res) => {
  const filter = { user: req.user.id };
  for (const field of ["department", "position"]) {
    if (req.query[field])
      filter[field] = { $regex: escapeSearch(req.query[field]), $options: "i" };
  }
  const employees = await Employee.find(filter).sort({ created_at: -1 });
  res
    .status(200)
    .json({ success: true, count: employees.length, data: employees });
});

module.exports = {
  getEmployees,
  createEmployee,
  getEmployee,
  updateEmployee,
  deleteEmployee,
  requireOwnedEmployee,
  searchEmployees,
};
