const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        required: true
    },
    brand: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    images: [{
        type: String
    }],
    specs: {
        resolution: String,
        cameraType: {
            type: String,
            enum: ['Dome', 'Bullet', 'PTZ', 'Turret', 'Eyeball', 'Other'],
            default: 'Other'
        },
        nightVisionRange: String,
        warranty: String,
        storageCapacity: String,
        connectivity: String
    },
    rating: {
        type: Number,
        required: true,
        default: 0
    },
    numReviews: {
        type: Number,
        required: true,
        default: 0
    },
    status: {
        type: String,
        enum: ['available', 'out_of_stock'],
        default: 'available'
    },
    manualUrl: {
        type: String,
        default: ''
    },
    isNonRefundable: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

productSchema.virtual('finalPrice').get(function () {
    return this.price - (this.price * (this.discount / 100));
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
