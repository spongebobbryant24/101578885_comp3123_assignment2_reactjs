const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");
const sharp = require("sharp");
const { uploadDirectory } = require("../middleware/upload");
const AppError = require("./AppError");
const logger = require("./logger");

async function savePicture(file) {
  if (!file) return null;
  let image;
  try {
    const metadata = await sharp(file.buffer, {
      limitInputPixels: 40000000,
    }).metadata();
    const expected = {
      "image/jpeg": "jpeg",
      "image/png": "png",
      "image/webp": "webp",
    }[file.mimetype];
    if (!expected || metadata.format !== expected || (metadata.pages || 1) > 1)
      throw new Error("Unsupported image contents");
    image = await sharp(file.buffer, { limitInputPixels: 40000000 })
      .rotate()
      .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    throw new AppError(
      400,
      "INVALID_IMAGE",
      "The file must contain a valid, non-animated JPEG, PNG, or WebP image",
    );
  }
  const name = `${randomUUID()}.webp`;
  await fs.mkdir(uploadDirectory, { recursive: true });
  await fs.writeFile(path.join(uploadDirectory, name), image, { flag: "wx" });
  return `/uploads/${name}`;
}

async function removePicture(url) {
  if (!url || !/^\/uploads\/[a-f0-9-]{36}\.webp$/.test(url)) return;
  try {
    await fs.unlink(path.join(uploadDirectory, path.basename(url)));
  } catch (error) {
    if (error.code !== "ENOENT")
      logger.warn("Picture cleanup failed", { category: "file_cleanup" });
  }
}
module.exports = { savePicture, removePicture };
