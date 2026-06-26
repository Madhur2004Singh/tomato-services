import mongoose,{Document,Schema} from 'mongoose';

//Schema is for MongoDB(runtime)
//Interface is for typescript(compile time)

//Interface makes sure typescript knows the structure and it can enfore types as typescript cannot read schema.
export interface IUser extends Document{
    name: string,
    email: string,
    image: string,
    role: string
}

const schema: Schema<IUser>= new Schema({ // This defines the shape of a user document in Typescript.
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    image: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        default: null,
    },
},{
    timestamps: true,// So that we get the createdAt and the updatedAt
});

const User=mongoose.model<IUser>("User",schema);
export default User;