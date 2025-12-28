const fs = require("fs");
const Image = require("../models/Image");
const { uploadToCloudinary } = require("../helpers/cloudinary-helper");
const cloudinary = require("../config/cloudinary-config");

const uploadImageController = async (req, res) => {
  try {
    //check if file is missing in the req
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File is required, please upload a file",
      });
    }

    //upload to cloudinary
    const { url, publicId } = await uploadToCloudinary(req.file.path);

    //store these img url and public id along with the uploader user id in the database
    const newlyUploadedImage = new Image({
      url,
      publicId,
      uploadedBy: req.userInfo.userId,
    });
    await newlyUploadedImage.save();
    fs.unlinkSync(req.file.path);

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      image: newlyUploadedImage,
    });

    //delete the file from the local system
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Something went wrong, please try again after sometime",
    });
  }
};

const imageFetchController = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 3;
    const skip = (page - 1) * limit;

    const sortBy = req.query.sortBy || "createdAt";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;
    const totalImages = await Image.countDocuments();
    const totalPages = Math.ceil(totalImages / limit);
    const sortObj = {};
    sortObj[sortBy] = sortOrder;
    const images = await Image.find().sort(sortObj).skip(skip).limit(limit);

    if (images) {
      res.status(200).json({
        success: true,
        currentPage: page,
        totalPages: totalPages,
        totalImages: totalImages,
        message: "Images fetched Successfully",
        data: images,
      });
    }
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Something went wrong, please try again after sometime",
    });
  }
};

//delete the image from the db and cloudinary
const deleteImageController = async (req, res) => {
  try {
    const getCurrentImageIdtobeDeleted = req.params.id;
    const userId = req.userInfo.userId;
    const image = await Image.findById(getCurrentImageIdtobeDeleted);
    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }
    //check if the image is uploaded by the current user who is trying to delete
    if (image.uploadedBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorised to delete this image",
      });
    }
    //delete this image from the cloudinary
    await cloudinary.uploader.destroy(image.publicId);
    //delete the image from db
    await Image.findByIdAndDelete(getCurrentImageIdtobeDeleted);
    res.status(200).json({
      success: true,
      message: "Image is deleted successfully from DB",
    });
  } catch (e) {
    res.status(500).json({
      success: false,
      message: "Something went wrong, try again after sometime",
    });
  }
};

module.exports = {
  uploadImageController,
  imageFetchController,
  deleteImageController,
};
