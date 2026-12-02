const { body, param, query } = require("express-validator");

const employeeFields = [
  "first_name",
  "last_name",
  "email",
  "position",
  "salary",
  "date_of_joining",
  "department",
];

function employeeValidation(partial = false) {
  const optional = (chain) =>
    partial
      ? chain.optional()
      : chain
          .exists({ values: "falsy" })
          .withMessage("Field is required")
          .bail();
  const word = (key, min, max) =>
    optional(body(key))
      .isString()
      .withMessage(`${key} must be a string`)
      .bail()
      .trim()
      .isLength({ min, max })
      .withMessage(`${key} must be ${min}-${max} characters`);
  return [
    word("first_name", 2, 60),
    word("last_name", 2, 60),
    optional(body("email"))
      .isString()
      .withMessage("email must be a string")
      .bail()
      .isEmail()
      .withMessage("Invalid employee email")
      .bail()
      .normalizeEmail(),
    word("position", 2, 100),
    optional(body("salary"))
      .custom((value) => {
        if (
          !["number", "string"].includes(typeof value) ||
          !Number.isFinite(Number(value)) ||
          Number(value) <= 0 ||
          Number(value) > 1000000000
        ) {
          throw new Error("salary must be positive and at most 1,000,000,000");
        }
        return true;
      })
      .bail()
      .toFloat(),
    optional(body("date_of_joining"))
      .isISO8601({ strict: true, strictSeparator: true })
      .withMessage("Invalid ISO 8601 date")
      .bail()
      .toDate(),
    word("department", 2, 100),
    ...(partial
      ? [
          body().custom((value, { req }) => {
            if (
              !req.file &&
              !employeeFields.some((name) =>
                Object.prototype.hasOwnProperty.call(value, name),
              )
            ) {
              throw new Error("At least one employee field is required");
            }
            return true;
          }),
        ]
      : []),
  ];
}

const employeeIdParam = [
  param("eid").isMongoId().withMessage("Invalid employee ID"),
];
const employeeIdQuery = [
  query("eid").isMongoId().withMessage("Invalid employee ID"),
];
const searchValidation = [
  ...["department", "position"].map((field) =>
    query(field)
      .optional()
      .isString()
      .withMessage(`${field} must be a single string`)
      .bail()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage(`${field} must be 1-100 characters`)
      .custom(
        (value) =>
          !Array.from(value).some(
            (letter) =>
              letter.codePointAt(0) < 32 || letter.codePointAt(0) === 127,
          ),
      )
      .withMessage(`${field} must not contain control characters`),
  ),
  query().custom((value) => {
    if (!value.department && !value.position)
      throw new Error("Search by department, position, or both");
    return true;
  }),
];
module.exports = {
  employeeFields,
  employeeValidation,
  employeeIdParam,
  employeeIdQuery,
  searchValidation,
};
