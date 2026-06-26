import mongoose, { Schema, Document } from "mongoose";

export interface ICart extends Document {
  userId: mongoose.Types.ObjectId;
  restaurantId: mongoose.Types.ObjectId;
  itemId: mongoose.Types.ObjectId;
  quauntity: number;
  cretedAt: Date;
  updatedAt: Date;
}

const schema = new Schema<ICart>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    restaurantId: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      index: true,
    },
    itemId: {
      type: Schema.Types.ObjectId,
      ref: "MenuItem",
      required: true,
      index: true,
    },
    quauntity: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

schema.index({ userId: 1, restaurantId: 1, itemId: 1 }, { unique: true });
//Prevent the same user from adding the same menu item from the same restaurant to the cart multiple times as separate documents.

export default mongoose.model<ICart>("Cart", schema);

/*
According to our schema, one cart document represents one menu item.
So if three items are added from the same restaurant they will appear as 3 different documents in the database.
*/
