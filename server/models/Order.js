const mongoose = require('mongoose');

const orderSchema = mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        account: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Account' },
        orderId: { type: String, required: true, unique: true },
        paymentProof: { type: String }, // Cloudinary URL to screenshot
        status: {
            type: String,
            required: true,
            default: 'pending',
            enum: ['pending', 'processing', 'completed', 'cancelled']
        },
        paymentMethod: { type: String, required: true, default: 'manual' },
        quantity: { type: Number, required: true, default: 1, min: 1 },
        totalPrice: { type: Number },
        deliveredCredentials: { type: String },
        warrantyStatus: {
            type: String,
            enum: ['none', 'requested', 'replaced', 'rejected'],
            default: 'none'
        },
        warrantyNote: { type: String },
        warrantyResponse: { type: String },
        warrantyRequestedAt: { type: Date },
        deliveredAt: { type: Date },
    },
    { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
