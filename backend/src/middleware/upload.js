const multer = require("multer");
const path = require("path");
const Employee = require("../models/Employee");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const uploadDirectory = path.resolve(__dirname, "../../uploads");
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const uploadPicture = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
    fields: 7,
    fieldSize: 2048,
    parts: 8,
    fieldArrayIndexLimit: 10,
  },
  fileFilter(_req, file, callback) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(
        new AppError(
          400,
          "INVALID_FILE_TYPE",
          "Choose a JPEG, PNG, or WebP image",
        ),
      );
    }
    callback(null, true);
  },
}).single("profile_picture");

const authorizePicture = asyncHandler(async (req, _res, next) => {
  if (!/^\/[a-f0-9-]{36}\.webp$/.test(req.path))
    throw new AppError(404, "PICTURE_NOT_FOUND", "Picture not found");
  const owned = await Employee.exists({
    user: req.user.id,
    profile_picture: `/uploads${req.path}`,
  });
  if (!owned) throw new AppError(404, "PICTURE_NOT_FOUND", "Picture not found");
  next();
});

module.exports = {
  uploadDirectory,
  uploadPicture,
  authorizePicture,
  MAX_IMAGE_BYTES,
};
