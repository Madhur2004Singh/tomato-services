import getBuffer from "../config/datauri.js";
//Converts the uploaded file into a buffer/string format suitable for sending elsewhere.
import { AuthenticatedRequest } from "../middlewares/isAuth.js";
import TryCatch from "../middlewares/trycatch.js";
import Restaurant from "../models/Restaurant.js";
import axios from "axios";
import uploadFile from "../middlewares/multer.js";
import jwt from 'jsonwebtoken';

export const addRestaurant=TryCatch(async(req:AuthenticatedRequest,res)=>{
    const user=req.user;

    if(!user){
        return res.status(401).json({
            message:"Unauthorized access!"
        })
    }

    const existingRestaurant=await Restaurant.findOne({
        ownerId:user?._id
    });

    if(existingRestaurant){
        return res.status(400).json({
            message:"You already have a restaurant!"
        });
    }

    const {name,description,latitude,longitude,formattedAddress,phone}=req.body;

    if(!name || !latitude || !longitude){
        return res.status(400).json({
            message:"Please give all the details!"
        });


    }

    const file=req.file;// This file is attached by multer.
    //Multer stores uploaded files as a Node.js Buffer object (binary data in memory
    // When using memory storage(RAM) as here.
    /*If Multer stores files on disk instead of RAM, then the uploaded image is saved as an actual file (e.g. uploads/pizza.jpg) and req.file.buffer no longer exists. */
    if(!file){
        return res.status(400).json({
            message:"Please give Image!"
        });
    }

    const fileBuffer=getBuffer(file);
    //takes the uploaded image file from Multer and converts it into a format that can be sent over HTTP (usually Base64/Data URI).

    if(!fileBuffer?.content){
        return res.status(500).json({
            message:"Failed to create file buffer"
        });
    }

    const {data:uploadResult}=await axios.post(`${process.env.UTILS_SERVICE}/api/upload`,{
        // Here you are sending the image as a post request to the utility service.
        buffer: fileBuffer.content
    });

    const restaurant=await Restaurant.create({
        name,
        description,
        phone,
        image:uploadResult.url,
        ownerId:user._id,
        autoLocation:{
            type:"Point",
            coordinates:[Number(longitude),Number(latitude)],/*We cannot fetch it from postman, we will get it from frontend where using useContext we have already stored the information about users address and 
            coordinates*/
            formattedAddress,
        },
        isVerified: false,
    });

    return res.status(201).json({
        message:"Restaurant created successfully!",
        restaurant
    });

});

// Function to fetch restaurant

export const fetchMyRestaurant=TryCatch(async(req:AuthenticatedRequest,res)=>{
    if(!req.user){
        return res.status(400).json({
            message:"Please login!"
        });
    }

    const restaurant=await Restaurant.findOne({ownerId:req.user._id});

    if(!restaurant){
        return res.status(400).json({
            message:"No restaurant found!"
        });
    }

    if(!req.user.restaurantId){
        const token=jwt.sign({
            user:{
                ...req.user,//This copies all existing user properties.
                restaurantId:restaurant._id
            },
            
        },process.env.JWT_SEC as string,{expiresIn:"15d"});


        return res.json({restaurant,token})
    }

    return res.json({restaurant});


});

export const updateStatusRestaurant=TryCatch(async(req:AuthenticatedRequest,res)=>{
   if(!req.user){
    return res.status(403).json({
        message:"Please Login",
    });
   }

   const {status}=req.body;

   if(typeof status !== "boolean"){
    return res.status(400).json({
        message:"Status must be boolean."
    })
   }

   const restaurant=await Restaurant.findOneAndUpdate({
    ownerId: req.user._id,
   },{
    isOpen:status
   },{new:true});

if(!restaurant){
    return res.status(404).json({
        message:"Restaurant Not found!"
    })
}

res.json({
    message:"Restaurant status updated!",
    restaurant
})
});

export const updateRestaurant=TryCatch(async(req:AuthenticatedRequest,res)=>{
     if(!req.user){
    return res.status(403).json({
        message:"Please Login",
    });
   }

   const {name,description}=req.body;

   const restaurant=await Restaurant.findOneAndUpdate(
    {ownerId:req.user._id},
    {name:name, description:description},
    {new: true}
   )

   if(!restaurant){
    return res.status(404).json({
        message:"Restaurant Not found!"
    })
}

res.json({
    message:"Restaurant status updated!",
    restaurant
})
});

export const getNearbyRestaurant=TryCatch(async(req,res)=>{
    const { latitude, longitude, radius = 20000, search = "" } = req.query;
    // The default value of radius is 5000km.

  if (!latitude || !longitude) {
    return res.status(400).json({
      message: "Latitude and longitude are required",
    });
  }

  const query: any = { // This code builds the mongoDB query object
    // This means only fetch documents where isVerified is true
    isVerified: true,
  };

  if (search && typeof search === "string") {
    query.name = { $regex: search, $options: "i" };
  }
  /*
  This checks 
  1) search exists and search is not null
  2) search is actually a string

  mongoDB regex means find the documents whose name matches the search text.
  Option 'i' means case insensitive search.
  */

  const restaurants=await Restaurant.aggregate([
    {
        $geoNear:{ // MongoDB calculates distance from user location.
            // Haversine formulae is used
            near:{
                type: "Point",
                coordinates:[Number(longitude),Number(latitude)],
            },
            distanceField:"distance",
            maxDistance:Number(radius),
            spherical:true,
            query
        },

  },
  {
    $sort:{
        isOpen:-1,
        distance:1,
    },
  },
  {
    $addFields:{
        distanceKm:{
            $round:[{$divide:["$distance",1000]},2],// Used for rounding off the distance.
        }
    }
  }

]);

res.json({
    success:true,
    count: restaurants.length,
    restaurants
});

});

export const fetchSingleRestaurant = TryCatch(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  // fetch which ever restaurant the user clicks on.
  res.json(restaurant);
});





/*
Instead of repetedly doing:
const restaurant = await Restaurant.findOne({
   ownerId: req.user._id
});

we store the restaurantId directly inside the JWT payload.
We are trying to establish the relationship of seller to the restaurant by inserting the restaurantId in the sellars token so we dont need to use the ownerId to fetch the restaurant everytime.
*/








/*
Frontend uploads image
↓
Multer receives image
↓
Multer puts image in req.file.buffer
↓
getBuffer(file)
↓
Send to Utils service
↓
Upload to Cloudinary
↓
Save Cloudinary URL in DB

So Multer's purpose in your architecture is:

Receive uploaded images from users and make them available in req.file so they can later be uploaded to Cloudinary.
*/