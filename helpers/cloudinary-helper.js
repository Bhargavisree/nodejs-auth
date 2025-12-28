const cloudinary = require('../config/cloudinary-config');

const uploadToCloudinary = async(filepath)=>{
    try{
        const result = await cloudinary.uploader.upload(filepath);
        return {
            url: result.secure_url,
            publicId: result.public_id
        }
    }catch(err){
        console.error('Error while uploading files to cloudinary', err);
        throw new Error('Error while uploading files to cloudinary');
    }
};

module.exports = {
    uploadToCloudinary
};