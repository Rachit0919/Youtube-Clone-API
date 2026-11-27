import {asyncHandler} from '../utils/asyncHandler.js'
import {ApiError} from '../utils/ApiError.js'
import {User} from '../models/user.models.js'
import {uploadOnCloudinary} from '../utils/cloudinary.js'
import { ApiResponse } from '../utils/ApiResponse.js'

const registerUser = asyncHandler( async(req, res) => {
    // get user details from frontend
    // validation - not empty
    // cheick if user already exists: username, email
    // check for images, check for avatar
    // uplaod them to cloudinary, avatar
    // create user object - create entry in db
    // remove password and refresh token field form response
    // check for user creation
    // return yes

    const {fullName, email, username, password} = req.body
    // console.log("email: " + email);
    // console.log("password: " + password);
    // console.log("Request files:", req.files);

    if ([fullName, email, username, password].some((field) => field?.trim() ==="")) {
        throw new ApiError(400, "All fields are required")
    }

    const existedUser = await User.findOne({
        $or: [{ username },{ email }]
    })

    if (existedUser) {
        throw new ApiError(409, "User with same email or username existed")
    }

    // More detailed debugging
    console.log("Request body:", req.body);
    console.log("Request files structure:", JSON.stringify(req.files, null, 2));
    
    // Check if files object exists and has the avatar field
    if (!req.files) {
        console.log("No files were uploaded");
        throw new ApiError(400, "No files were uploaded. Please ensure you're sending files in form-data format")
    }
    
    if (!req.files.avatar) {
        console.log("Avatar field is missing in the request");
        throw new ApiError(400, "Avatar field is missing. Please ensure you're sending a file with the field name 'avatar'")
    }
    
    if (req.files.avatar.length === 0) {
        console.log("Avatar array is empty");
        throw new ApiError(400, "Avatar file is empty. Please select a file to upload")
    }
    
    console.log("Avatar files:", req.files.avatar);
    console.log("Avatar file path:", req.files.avatar[0].path);
    
    const avatarLocalPath = req.files.avatar[0].path
    const coverImageLocalPath = req.files?.coverImage?.[0]?.path
    
    console.log("Avatar local path:", avatarLocalPath);
    console.log("Cover image local path:", coverImageLocalPath);

    try {
        console.log("\n\n=== ATTEMPTING CLOUDINARY UPLOAD ===");
        console.log("Avatar local path for upload:", avatarLocalPath);
        console.log("Cloudinary config:", {
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY ? "[SET]" : "[NOT SET]",
            api_secret: process.env.CLOUDINARY_API_SECRET ? "[SET]" : "[NOT SET]"
        });
        
        const avatar = await uploadOnCloudinary(avatarLocalPath)
        console.log("Avatar upload result:", avatar ? "Success" : "Failed");
        
        const coverImage = await uploadOnCloudinary(coverImageLocalPath)
        console.log("Cover image upload result:", coverImage ? "Success" : "Failed");

        if (!avatar) {
            console.log("Avatar upload failed - throwing error");
            throw new ApiError(400, "Avatar file upload failed. Please check Cloudinary configuration.")
        }

        console.log("Creating user in database...");
        const user = await User.create({
            fullName,
            avatar: avatar.url,
            coverImage: coverImage?.url || "",
            email,
            password,
            username: username.toLowerCase()
        })

        console.log("User created successfully, fetching user data...");
        const createdUser = await User.findById(user._id).select(
            "-password -refreshToken"
        )

        console.log("Returning success response");
        return res.status(201).json(
            new ApiResponse(200, createdUser, "User registered Successfully")
        )
    } catch (error) {
        console.log("\n\n=== ERROR DETAILS ===");
        console.log("Error during file upload or user creation:", error);
        console.log("Error message:", error.message);
        console.log("Error stack:", error.stack);
        throw new ApiError(500, `Operation failed: ${error.message || "Unknown error"}`)
    }

})


export {registerUser}