const router = require("express").Router();
const authenticate = require("../middleware/auth");
const { validate, allowOnly } = require("../middleware/validate");
const {
  employeeFields,
  employeeValidation,
  employeeIdParam,
  employeeIdQuery,
  searchValidation,
} = require("../validators/employeeValidators");
const { uploadPicture } = require("../middleware/upload");
const employee = require("../controllers/employeeController");

router.use(authenticate);
router
  .route("/employees")
  .get(allowOnly([], "query"), employee.getEmployees)
  .post(
    uploadPicture,
    allowOnly(employeeFields),
    employeeValidation(false),
    validate,
    employee.createEmployee,
  )
  .delete(
    allowOnly(["eid"], "query"),
    employeeIdQuery,
    validate,
    employee.deleteEmployee,
  );
// This literal route must precede /employees/:eid.
router.get(
  "/employees/search",
  allowOnly(["department", "position"], "query"),
  searchValidation,
  validate,
  employee.searchEmployees,
);
router
  .route("/employees/:eid")
  .get(employeeIdParam, validate, employee.getEmployee)
  .put(
    employeeIdParam,
    validate,
    employee.requireOwnedEmployee,
    uploadPicture,
    allowOnly(employeeFields),
    employeeValidation(true),
    validate,
    employee.updateEmployee,
  );
module.exports = router;
