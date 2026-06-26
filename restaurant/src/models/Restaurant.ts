import mongoose,{Schema,Document} from "mongoose";

export interface IRestaurant extends Document{
    //It describes the structure/types of restaurant data stored in the database.
    name:string;
    description?:string;
    image: string;
    ownerId: string;
    phone:number;
    isVerified:boolean;

    autoLocation:{// this is in GeoSON format
        type:"Point";//Tells MongoDB this is a geographic point.
        coordinates: [number,number]; //[longitude,latitude]->Stores exact GPS coordinates.
        formattedAddress: string;
        /*Human-readable location.
        Useful for UI display. */
    };
    // autoLocation stores the restaurant's geographical location
    
    isOpen: boolean;
    createdAt: Date;

};

// Now we will buid the schema.

/*
Interface is a typescript feature where as Schema is a mongoose feature.
Interface exits at compile time whereas Schema exists at runtime.
Interface guides the developer about the types of the elements where as schema directs the mongoose regarding the stucture of the model in the database.
Even if the interface is removed schema still works because mongoDB only understands schema logic.
Interface is like a blueprint for the developer where as Schema is the actual construction rules for the datatbase.
*/

const schema= new Schema<IRestaurant>({
    name:{
        type:String,
        required:true,
        trim:true
    },
    description:String,
    image: {
        type: String,
        required:true
    },
    ownerId: {
        type: String,
        required:true
    },
    phone: {
        type: Number,
        required:true
    },
    isVerified:{
        type: Boolean,
        required:true
    },
    autoLocation:{
        type:{
            type:String,
            enum: ["Point"],
            required: true,
        },
        coordinates:{
            type: [Number],
            required: true
        },
        formattedAddress:{
            type: String,

        },
    },
    isOpen:{
        type: Boolean,
        default: false
    }

},
{timestamps: true}
);

// To get the geoIndex for the nearby search

schema.index({autoLocation:"2dsphere"});


export default mongoose.model<IRestaurant>("Restaurant",schema);