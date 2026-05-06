const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Wishlist = require('./models/Wishlist');
const dotenv = require('dotenv');
dotenv.config();

const check = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const count = await Wishlist.countDocuments();
    const wishlists = await Wishlist.find().populate('user', 'email').populate('items.product', 'name');
    console.log(`Wishlist count: ${count}`);
    wishlists.forEach(w => {
        console.log(`- User: ${w.user?.email || 'N/A'}, Items: ${w.items.length}`);
        w.items.forEach(i => console.log(`  - ${i.product?.name || 'Unknown'}`));
    });
    process.exit();
};
check();
