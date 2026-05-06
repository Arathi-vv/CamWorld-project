const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const dropUnusedCollections = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const db = mongoose.connection.db;
        
        const unusedCollections = [
            'addresses',
            'servicerequests',
            'refundconfigs',
            'orderitems'
        ];

        console.log('--- Checking for collections to remove ---');
        const existingCollections = await db.listCollections().toArray();
        const existingNames = existingCollections.map(c => c.name);

        for (const name of unusedCollections) {
            if (existingNames.includes(name)) {
                console.log(`Dropping collection: ${name}`);
                await db.dropCollection(name);
                console.log(`Successfully dropped: ${name}`);
            } else {
                console.log(`Collection not found (already removed?): ${name}`);
            }
        }

        console.log('--- Finished cleanup ---');
        process.exit(0);
    } catch (err) {
        console.error('Error during cleanup:', err);
        process.exit(1);
    }
};

dropUnusedCollections();
