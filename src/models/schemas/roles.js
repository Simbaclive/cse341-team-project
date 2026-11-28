import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true, enum: ['user', 'admin'] }
});

export default mongoose.model('Role', roleSchema, 'roles');
