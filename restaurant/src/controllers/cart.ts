import mongoose from "mongoose";
import { AuthenticatedRequest } from "../middlewares/isAuth.js";
import TryCatch from "../middlewares/trycatch.js";
import Cart from "../models/Cart.js";

export const addToCart=TryCatch(async(req:AuthenticatedRequest,res)=>{
    //
    if (!req.user) {
    return res.status(401).json({
      message: "Please Login",
    });
  }

  const userId=req.user._id;
  const {restaurantId,itemId}=req.body;

  if(!mongoose.Types.ObjectId.isValid(restaurantId) || !mongoose.Types.ObjectId.isValid(itemId)){
    return res.status(400).json({
        message:"Invalid restaurant and item id!"
    })
  }
  /* If the user had already ordered from some restaurant then we will tell them to first clear their cart and then order from this restaurant.*/
  
  const cartFromDifferentRestaurant=await Cart.findOne({
    userId,
    restaurantId:{$ne:restaurantId},
  });

  if(cartFromDifferentRestaurant){
    return res.status(400).json({
        message:"You can order only from one restaurant at a time.Please clear your cart first to add items from this restaurant."
    });
  }

  // For adding the same item multiple times
  const cartItem=await Cart.findOneAndUpdate({
    userId,restaurantId,itemId
  },
{$inc:{quauntity:1},
$setOnInsert:{userId,restaurantId,itemId},},//Only used if a new document must be created.
{upsert:true, returnDocument:"after", setDefaultsOnInsert:true});
  // It performs both the function 
  /*
  If it is a new item it will get added and if it is a repeat then the quantity will be incremented by 1.
  upsert is responsible for maintaining this condition
  */

 return res.json({
    message: "Item added to cart",
    cart: cartItem,
  });

});

export const fetchMyCart=TryCatch(async(req:AuthenticatedRequest,res)=>{
  if (!req.user) {
    return res.status(401).json({
      message: "Please Login",
    });
  }

  const userId=req.user._id;

  const cartItems=await Cart.find({userId}).populate("itemId").populate("restaurantId");
  // By using populate rather than printing the itemI and restaurantId , it will print the details of item and restaurant

  let subtotal=0;
  let cartLength=0;

  for(const cartItem of cartItems){
    const item:any=cartItem.itemId;

    subtotal+=item.price*cartItem.quauntity;
    cartLength+=cartItem.quauntity;


  }

  return res.json({
    success:true,
    cartLength,
    subtotal,
    cart:cartItems
  })

})


export const incrementCartItem=TryCatch(async(req:AuthenticatedRequest,res)=>{
  //
  const userId=req.user?._id;

  const {itemId}=req.body;

  if(!itemId || !userId){
    return res.status(400).json({
      message:"Invalid request",
    })
  };

  const cartItem=await Cart.findOneAndUpdate({
    userId,itemId
  },{$inc:{quauntity:1}},{returnDocument:"after"});

  if (!cartItem) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    res.json({
      message: "Quantity increased",
      cartItem,
    });

})



export const decrementCartItem = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;

    const { itemId } = req.body;

    if (!userId || !itemId) {
      return res.status(400).json({
        message: "Invalid request",
      });
    }

    const cartItem = await Cart.findOne({ userId, itemId });

    if (!cartItem) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    if (cartItem.quauntity === 1) {
      await Cart.deleteOne({ userId, itemId });

      return res.json({
        message: "Item removed from cart",
      });
    }

    cartItem.quauntity -= 1;
    await cartItem.save();

    res.json({
      message: "Quantity decreased",
      cartItem,
    });
  }
);

export const clearCart=TryCatch(async(req:AuthenticatedRequest,res)=>{
  const userId=req.user?._id;
  if(!userId){
    return res.status(401).json({
      message:"Unauthorized access!",
    })
  }

  await Cart.deleteMany({userId});

  res.json({
    message:"Cart cleared successfully!"
  })
});











/*
Separate increment/decrement functions are usually added when cart page has buttons like:
   - pizza +

   Then you dont want to call addToCart evrytime instead you use the increment function.
*/

