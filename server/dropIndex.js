const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const dropIndex = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');
        const db = mongoose.connection.db;
        const collection = db.collection('refunds');
        const indexes = await collection.indexes();
        console.log('Indexes before:', indexes.map(i => i.name));
        
        if (indexes.find(i => i.name === 'returnId_1')) {
            await collection.dropIndex('returnId_1');
            console.log('Dropped returnId_1 index');
        }
        
        await mongoose.disconnect();
        console.log('Disconnected');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

dropIndex();
