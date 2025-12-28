const express = require("express");
const authMiddleware = require("../middlewares/auth-middleware");
const adminMiddleware = require("../middlewares/admin-middleware");
const uploadMiddleWare = require("../middlewares/upload-middleware");
const {uploadImageController, imageFetchController, deleteImageController} = require("../controllers/image-controller");
const router = express.Router();

//upload image
router.post(
  "/upload",
  authMiddleware,
  adminMiddleware,
  uploadMiddleWare.single("image"),
  uploadImageController
);

//get all images
router.get('/get-images', authMiddleware, imageFetchController);
//delete image controller
router.delete('/delete/:id', authMiddleware, adminMiddleware, deleteImageController)

module.exports = router;
