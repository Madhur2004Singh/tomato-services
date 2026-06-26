import axios from "axios";
import getBuffer from "../config/datauri.js";
import { AuthenticatedRequest } from "../middlewares/isAuth.js";
import TryCatch from "../middlewares/trycatch.js";
import Restaurant from "../models/Restaurant.js";
import MenuItems from "../models/MenuItems.js";



export const addMenuItem=TryCatch(async(req:AuthenticatedRequest,res)=>{
    if(!req.user){
        return res.status(401).json({
            message:"Please Login",
        })
    }

    const restaurant=await Restaurant.findOne({ownerId:req.user._id});

    if(!restaurant){
        return res.status(404).json({
            message:"Restaurant not found",
        })
    }

    const {name,description,price}=req.body;

    if(!name || ! price){
        return res.status(400).json({
            message:"Name and price are required!"
        })
    }

    const file=req.file;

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

        const item=await MenuItems.create({
            name,
            description,
            price,
            restaurantId:restaurant._id,
            image:uploadResult.url,
            
        });

        res.json({
            message:"Item added successfully!",
            item
        })
});


export const getAllItems=TryCatch(async(req:AuthenticatedRequest,res)=>{
    const {id}=req.params;

    if(!id){
        return res.status(400).json({
            message:"Id is required!"
        })
    }

    const items=await MenuItems.find({restaurantId:id});

    res.json(items);
});

export const deleteMenuItem=TryCatch(async(req:AuthenticatedRequest,res)=>{
    if (!req.user) {
      return res.status(401).json({
        message: "Please login",
      });
    }

    const { itemId } = req.params;
    if (!itemId) {
      return res.status(400).json({
        message: "Id is required",
      });
    }

    const item = await MenuItems.findById(itemId);// Use itemId to search for that specific item.

    if (!item) {
      return res.status(404).json({
        message: "No item found",
      });
    }

    const restaraunt = await Restaurant.findOne({
      _id: item.restaurantId,
      ownerId: req.user._id,
    });

    if (!restaraunt) {
      return res.status(404).json({
        message: "NO Restaurant found",
      });
    }

    await item.deleteOne();

    res.json({
      message: "Menu item deleted successfully",
    });
})

export const toggleMenuItemAvailability=TryCatch(async(req:AuthenticatedRequest,res)=>{
    if (!req.user) {
      return res.status(401).json({
        message: "Please login",
      });
    }

    const { itemId } = req.params;
    if (!itemId) {
      return res.status(400).json({
        message: "Id is required",
      });
    }

    const item = await MenuItems.findById(itemId);// Use itemId to search for that specific item.

    if (!item) {
      return res.status(404).json({
        message: "No item found",
      });
    }

    const restaraunt = await Restaurant.findOne({
      _id: item.restaurantId,
      ownerId: req.user._id,
    });

    if (!restaraunt) {
      return res.status(404).json({
        message: "NO Restaurant found",
      });
    }

    item.isAvailable=!item.isAvailable;

    await item.save();

    res.json({
        message:`Item marked as ${item.isAvailable? "available":"unavailable"}`
    })
})