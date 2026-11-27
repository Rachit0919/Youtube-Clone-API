import {v2 as cloudinary} from 'cloudinary'
import fs from 'fs'
// import dotenv from 'dotenv'

// Ensure environment variables are loaded
dotenv.config({path: './.env'});

// Log the raw environment variables for debugging
console.log('Raw CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('Raw CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? '(value set but not shown)' : '(not set)');
console.log('Raw CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? '(value set but not shown)' : '(not set)');

// Check for whitespace in environment variables
const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

console.log('Trimmed CLOUDINARY_CLOUD_NAME:', cloudName);
console.log('Trimmed CLOUDINARY_API_KEY:', apiKey ? '(value set but not shown)' : '(not set)');
console.log('Trimmed CLOUDINARY_API_SECRET:', apiSecret ? '(value set but not shown)' : '(not set)');

// Configure Cloudinary with trimmed values
cloudinary.config({ 
    cloud_name: cloudName, 
    api_key: apiKey, 
    api_secret: apiSecret 
});

// Log the Cloudinary configuration
console.log('Cloudinary configuration set with:', {
    cloud_name: cloudName,
    api_key: apiKey ? '(value set but not shown)' : '(not set)',
    api_secret: apiSecret ? '(value set but not shown)' : '(not set)'
});



const uploadOnCloudinary = async function (localFilePath) {
    try {
        console.log("\n=== CLOUDINARY UPLOAD FUNCTION ===");
        if(!localFilePath) {
            console.log("No local file path provided, returning null");
            return null;
        }
        
        console.log("Checking if file exists at path:", localFilePath);
        if (!fs.existsSync(localFilePath)) {
            console.log("WARNING: File does not exist at path:", localFilePath);
            return null;
        }
        
        console.log("File exists, attempting to upload to Cloudinary...");
        console.log("Cloudinary config check:", {
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "[NOT SET]",
            api_key: process.env.CLOUDINARY_API_KEY ? "[SET]" : "[NOT SET]",
            api_secret: process.env.CLOUDINARY_API_SECRET ? "[SET]" : "[NOT SET]"
        });
        
        //upload file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath,{
            resource_type: 'auto'
        })
        // file has been uploaded succesfully
        console.log("File is uploaded successfully on cloudinary", response.url);
        return response;
    } catch (error) {
        console.log("\n=== CLOUDINARY UPLOAD ERROR ===");
        console.log("File uploading on cloudinary failed", error);
        console.log("Error message:", error.message);
        console.log("Error stack:", error.stack);
        
        try {
            if (fs.existsSync(localFilePath)) {
                console.log("Removing local temporary file:", localFilePath);
                fs.unlinkSync(localFilePath); // remove the locally saved temporary file as the upload operation got failed
                console.log("Local file removed successfully");
            } else {
                console.log("Local file does not exist, nothing to remove");
            }
        } catch (unlinkError) {
            console.log("Error removing local file:", unlinkError);
        }
        
        return null;
    }
}

export {uploadOnCloudinary}
