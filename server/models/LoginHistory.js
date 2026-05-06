const mongoose = require('mongoose');

const loginHistorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    ipAddress: String,
    device: String,
    status: {
        type: String,
        enum: ['Success', 'Failed', 'Success (Google)'],
        default: 'Success'
    }
}, {
    timestamps: true
});

const LoginHistory = mongoose.model('LoginHistory', loginHistorySchema);

module.exports = LoginHistory;
