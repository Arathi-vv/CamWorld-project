const mongoose = require('mongoose');

const serviceBookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service' // Optional if using type string
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    },
    type: {
        type: String,
        required: true,
        enum: [
            'New Installation',
            'Maintenance',
            'Maintenance (AMC)',
            'Repair',
            'Repair / Troubleshooting',
            'Site Survey',
            'Upgrade Request',
            'Other'
        ]
    },
    description: {
        type: String,
        required: false
    },
    preferredDate: {
        type: Date,
        required: true
    },
    preferredTime: {
        type: String,
        trim: true,
        match: [/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Preferred time must be in HH:MM format']
    },
    address: {
        addressLine: { type: String, required: true },
        city: String,
        state: String,
        pincode: String
    },
    phone: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Scheduled', 'In Progress', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    technician: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    completionDate: Date,
    resolutionNotes: String,
    adminNotes: String,
    notes: String, // Keeping our new field too
    images: [String],
    amountPaid: {
        type: Number,
        default: 0
    },
    isPaid: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

const ServiceBooking = mongoose.model('ServiceBooking', serviceBookingSchema);

module.exports = ServiceBooking;
