import dotenv from 'dotenv'
console.log('Loading environment variables...');
dotenv.config({path: './.env'});
console.log('Environment variables loaded. PORT:', process.env.PORT);
console.log('Cloudinary config:', {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '[NOT SET]',
    api_key: process.env.CLOUDINARY_API_KEY ? '[SET]' : '[NOT SET]',
    api_secret: process.env.CLOUDINARY_API_SECRET ? '[SET]' : '[NOT SET]'
});

import mongoose from 'mongoose'
import connectDB from './db/index.js'
import express from 'express'
import { DB_NAME } from './constants.js';

import {app} from './app.js'

// Configure console to show timestamps
const originalConsoleLog = console.log;
console.log = function() {
    const args = Array.from(arguments);
    originalConsoleLog.apply(console, [`[${new Date().toISOString()}]`, ...args]);
};




app.on("error", (error) =>{
    console.log("ERRRR", error);
    throw error;
})

connectDB()
.then(() =>{
    const port = process.env.PORT || 8000
    app.listen(port , () =>{
        console.log("Server is runn at port: ", port);
    })
    
    
})
.catch((error) => {
    console.log("Mongo DB connection Failed !!!" , error);
})





// whencever call database always use try catch or promises(bcoz in promises we have resolve, reject)
/*
(async() => {
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        app.on("error", (error) => {
            console.log("ERRR: ", error);
            throw error    
        })
    } catch (error) {
        console.log("MongoDB connection FAILED !!! ", error);
        throw error
    }
})() // this IFEEs more 
*/