import mongoose, { Document, Schema } from 'mongoose';

export interface ITodoMongo extends Document {
    title: string;
    completed: boolean;
    user: mongoose.Types.ObjectId;
}

const TodoSchema = new Schema<ITodoMongo>({
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export const TodoMongo = mongoose.model<ITodoMongo>('Todo', TodoSchema);
