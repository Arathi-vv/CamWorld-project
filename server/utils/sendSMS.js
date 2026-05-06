/**
 * Utility to send SMS/WhatsApp notifications
 * For production, integrate with Twilio, Vonage, or a WhatsApp Business API provider.
 */
const sendSMS = async ({ phone, message }) => {
    try {
        // Log to console for development simulation
        console.log('--------------------------------------------------');
        console.log(`📱 SMS/WHATSAPP SENT TO: ${phone}`);
        console.log(`💬 MESSAGE: ${message}`);
        console.log('--------------------------------------------------');

        // Example integration for Twilio (commented out):
        /*
        const client = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
        });
        */

        return true;
    } catch (error) {
        console.error('SMS Sending Error:', error);
        return false;
    }
};

module.exports = sendSMS;
