const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const logger = require("../utils/logger");

// Ensure local uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Cloudinary Configuration
const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  logger.info("Cloudinary Service configured successfully.");
} else {
  logger.info("Cloudinary credentials missing. File upload service will default to Local Disk Storage.");
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  // Accept images, docs, pdfs, sheets
  const allowedExtensions = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv/;
  const extName = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  const mimeType = allowedExtensions.test(file.mimetype);

  if (extName && mimeType) {
    cb(null, true);
  } else {
    cb(new Error("Error: Only images and document formats are allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter,
});

// Upload File helper
const uploadFile = async (localFilePath, folder = "taskflow") => {
  if (!localFilePath) return null;

  try {
    if (isCloudinaryConfigured) {
      // Upload to Cloudinary
      const response = await cloudinary.uploader.upload(localFilePath, {
        folder: folder,
        resource_type: "auto",
      });
      // Delete local file after successful upload to Cloudinary
      if (fs.existsSync(localFilePath)) {
        fs.unlinkSync(localFilePath);
      }
      return {
        url: response.secure_url,
        publicId: response.public_id,
      };
    } else {
      // Return local server URL path
      const filename = path.basename(localFilePath);
      const serverUrl = `/uploads/${filename}`;
      return {
        url: serverUrl,
        publicId: filename,
      };
    }
  } catch (error) {
    logger.error(`File upload failed: ${error.message}`);
    // Clean up local temp file on failure
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    throw error;
  }
};

// Delete File helper
const deleteFile = async (publicId) => {
  if (!publicId) return;

  try {
    if (isCloudinaryConfigured && !publicId.includes(".")) {
      // Delete from Cloudinary (publicId doesn't have an extension like filenames do)
      await cloudinary.uploader.destroy(publicId);
      logger.info(`Deleted file from Cloudinary: ${publicId}`);
    } else {
      // Delete local file
      const localPath = path.join(uploadDir, publicId);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
        logger.info(`Deleted file locally: ${publicId}`);
      }
    }
  } catch (error) {
    logger.error(`File deletion failed: ${error.message}`);
  }
};

module.exports = {
  upload,
  uploadFile,
  deleteFile,
};
