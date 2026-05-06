const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');

dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const cats = await Category.find({});
    console.log('Categories found:', cats.length);
    cats.forEach(c => console.log(`- ${c.name}`));
    process.exit(0);
}).catch(err => {
    console.error(err);
    process.exit(1);
});
