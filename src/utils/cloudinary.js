import {v2 as cloudinary} from 'cloudinary'
import fs from 'fs'
import dotenv from 'dotenv'

// Ensure environment variables are loaded
dotenv.config({path: './.env'});

// Log the raw environment variables for debugging
console.log('Raw CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME?.trim());
console.log('Raw CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY?.trim() ? '(value set but not shown)' : '(not set)');
console.log('Raw CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET?.trim() ? '(value set but not shown)' : '(not set)');

// Check for whitespace in environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim()?.trim();
const apiKey = process.env.CLOUDINARY_API_KEY?.trim()?.trim();
const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim()?.trim();

console.log('Trimmed CLOUDINARY_CLOUD_NAME:', cloudName);
console.log('Trimmed CLOUDINARY_API_KEY:', apiKey ? '(value set but not shown)' : '(not set)');
console.log('Trimmed CLOUDINARY_API_SECRET:', apiSecret ? '(value set but not shown)' : '(not set)');

// Configure Cloudinary with trimmed values
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(), 
  api_key: process.env.CLOUDINARY_API_KEY?.trim(), 
  api_secret: process.env.CLOUDINARY_API_SECRET?.trim() 
});

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath || !fs.existsSync(localFilePath)) return null
        //upload the file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        })
        // file has been uploaded successfull
        
        return response;

    } catch (error) {
        return null;
    } finally {
        try {
            if (localFilePath && fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath)
        } catch (error) {
            console.error("Could not remove temporary upload:", error.message)
        }
    }
}



export {uploadOnCloudinary}
