import mongoose, { Document, Schema } from 'mongoose';

export interface IUserMongo extends Document {
    name: string;
    email: string;
    todos: mongoose.Types.ObjectId[];
}

const UserSchema = new Schema<IUserMongo>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    todos: [{ type: Schema.Types.ObjectId, ref: 'Todo' }],
}, { timestamps: true });

export const UserMongo = mongoose.model<IUserMongo>('User', UserSchema);
