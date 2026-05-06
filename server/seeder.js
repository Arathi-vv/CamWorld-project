const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Import Models
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const ServiceBooking = require('./models/ServiceBooking');
const Category = require('./models/Category');
const Coupon = require('./models/Coupon');
const Refund = require('./models/Refund');
const Notification = require('./models/Notification');
const Wishlist = require('./models/Wishlist');
const LoginHistory = require('./models/LoginHistory');
const Feedback = require('./models/Feedback');
const Review = require('./models/Review');
const Cart = require('./models/Cart');
const Payment = require('./models/Payment');
const Inventory = require('./models/Inventory');
const Service = require('./models/Service');
const OTP = require('./models/OTP');
const { recalculateProductReviewMetrics } = require('./utils/reviewUtils');

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const users = [
    {
        name: 'Admin User',
        email: 'admin@gmail.com',
        password: 'admin@123',
        role: 'admin',
        phone: '9998887770',
        address: { fullName: 'Admin User', phone: '9998887770', addressLine: '123 Admin St', city: 'Tech City', state: 'KA', pincode: '560001', country: 'India' },
        isVerified: true
    },
    {
        name: 'John Technician',
        email: 'tech@camworld.com',
        password: 'password123',
        role: 'technician',
        phone: '9998887771',
        address: { fullName: 'John Technician', phone: '9998887771', addressLine: '456 Tech Lane', city: 'Bangalore', state: 'KA', pincode: '560002', country: 'India' },
        isVerified: true
    },
    {
        name: 'Alex Field Tech',
        email: 'alex@camworld.com',
        password: 'password123',
        role: 'technician',
        phone: '9876543210',
        address: { fullName: 'Alex Field Tech', phone: '9876543210', addressLine: '12 Field Rd', city: 'New Delhi', state: 'Delhi', pincode: '110001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Jane Customer',
        email: 'jane@example.com',
        password: 'password123',
        role: 'user',
        phone: '9998887772',
        address: { fullName: 'Jane Customer', phone: '9998887772', addressLine: '789 User Blvd', city: 'Mumbai', state: 'MH', pincode: '400001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Mike Smith',
        email: 'mike@example.com',
        password: 'password123',
        role: 'user',
        phone: '9988776655',
        address: { fullName: 'Mike Smith', phone: '9988776655', addressLine: 'Building 4B, Sector 5', city: 'Pune', state: 'MH', pincode: '411001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Sara Khan',
        email: 'sara@example.com',
        password: 'password123',
        role: 'user',
        phone: '9123456789',
        address: { fullName: 'Sara Khan', phone: '9123456789', addressLine: 'Green Park Apt', city: 'Hyderabad', state: 'TS', pincode: '500001', country: 'India' },
        isVerified: true
    },
    {
        name: 'David Lee',
        email: 'david@example.com',
        password: 'password123',
        role: 'user',
        phone: '9887766554',
        address: { fullName: 'David Lee', phone: '9887766554', addressLine: 'High Rise 7', city: 'Chennai', state: 'TN', pincode: '600001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Anjali Sharma',
        email: 'anjali@example.com',
        password: 'password123',
        role: 'user',
        phone: '9776655443',
        address: { fullName: 'Anjali Sharma', phone: '9776655443', addressLine: 'Valley View', city: 'Shimla', state: 'HP', pincode: '171001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Rahul Verma',
        email: 'rahul@example.com',
        password: 'password123',
        role: 'user',
        phone: '9665544332',
        address: { fullName: 'Rahul Verma', phone: '9665544332', addressLine: 'Metro Colony', city: 'Gurgaon', state: 'HR', pincode: '122001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Priya Mani',
        email: 'priya@example.com',
        password: 'password123',
        role: 'user',
        phone: '9554433221',
        address: { fullName: 'Priya Mani', phone: '9554433221', addressLine: 'Ocean Breeze', city: 'Kochi', state: 'KL', pincode: '682001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Arathi',
        email: 'arathivv8086@gmail.com',
        password: 'Arathi@11',
        role: 'user',
        phone: '9000000000',
        address: { fullName: 'Arathi', phone: '9000000000', addressLine: 'User Address', city: 'City', state: 'State', pincode: '600001', country: 'India' },
        isVerified: true
    },
    {
        name: 'Vikram Singh',
        email: 'vikram@example.com',
        password: 'password123',
        role: 'user',
        phone: '9443322110',
        address: { fullName: 'Vikram Singh', phone: '9443322110', addressLine: 'Palace Road', city: 'Jaipur', state: 'RJ', pincode: '302001', country: 'India' },
        isVerified: true
    }
];

const products = [
    // NVR & IP Camera
    {
        name: 'Hikvision 16 Channel 4K NVR (DS-7616NI-Q2)',
        description: 'Hikvision 16 Channel Ultra HD 4K NVR for IP cameras. Supports up to 8MP resolution recording.',
        brand: 'Hikvision',
        category: 'NVR & IP Camera',
        price: 9990,
        discount: 10,
        stock: 30,
        images: ['/uploads/nvr_recorder_pro.png'],
        status: 'available',
        specs: { resolution: '4K', channels: '16', type: 'NVR' }
    },
    {
        name: 'Dahua 4MP IP Dome Camera (IPC-HDBW2431R-ZS)',
        description: 'Dahua 4MP WDR IR Eyeball Network Camera with motorized vari-focal lens.',
        brand: 'Dahua',
        category: 'NVR & IP Camera',
        price: 8450,
        discount: 5,
        stock: 45,
        images: ['/uploads/ip_camera_pro.png'],
        status: 'available',
        specs: { resolution: '4MP', connectivity: 'IP', cameraType: 'Dome' }
    },
    {
        name: 'CP Plus 32 Channel 4K Professional NVR',
        description: 'CP Plus 32 Channel Network Video Recorder with 4 SATA ports and 4K output support.',
        brand: 'CP Plus',
        category: 'NVR & IP Camera',
        price: 24500,
        discount: 15,
        stock: 12,
        images: ['/uploads/nvr_recorder_pro.png'],
        status: 'available',
        specs: { resolution: '4K', channels: '32', type: 'NVR' }
    },
    // DVRs
    {
        name: 'CP Plus 8 Channel HD DVR (CP-UVR-0801E1-H)',
        description: 'CP Plus 8 Channel High Definition Digital Video Recorder. Supports HDCVI, AHD, TVI, CVBS, IP Video inputs.',
        brand: 'CP Plus',
        category: 'DVRs',
        price: 4500,
        discount: 5,
        stock: 25,
        images: ['/uploads/dvr_recorder_pro.png'],
        status: 'available',
        specs: { channels: '8', type: 'DVR' }
    },
    {
        name: 'Hikvision 4 Channel Turbo HD DVR (DS-7204HGHI-K1)',
        description: 'Hikvision 4 Channel 1080p Lite 1U Turbo HD DVR.',
        brand: 'Hikvision',
        category: 'DVRs',
        price: 2800,
        discount: 0,
        stock: 40,
        images: ['/uploads/dvr_recorder_pro.png'],
        status: 'available',
        specs: { channels: '4', type: 'DVR' }
    },
    {
        name: 'Dahua 16 Channel XVR (DHI-XVR5116HS-I2)',
        description: 'Dahua 16 Channel Penta-brid 1080p Digital Video Recorder with AI coding and face recognition.',
        brand: 'Dahua',
        category: 'DVRs',
        price: 8200,
        discount: 10,
        stock: 15,
        images: ['/uploads/dvr_recorder_pro.png'],
        status: 'available',
        specs: { channels: '16', type: 'XVR' }
    },
    // CCTV Camera
    {
        name: 'Dahua 2MP Analog Bullet Camera (HAC-HFW1200T)',
        description: 'Dahua 2MP HDCVI IR Bullet Camera. High definition analog camera for outdoor use.',
        brand: 'Dahua',
        category: 'CCTV Camera',
        price: 2100,
        discount: 0,
        stock: 100,
        images: ['/uploads/analog_bullet_pro.png'],
        status: 'available',
        specs: { resolution: '2MP', connectivity: 'Analog', cameraType: 'Bullet' }
    },
    {
        name: 'CP Plus 5MP Analog Dome Camera (CP-GTC-DT50L2)',
        description: 'CP Plus 5MP Full HD Analog Dome Camera with 20m IR distance.',
        brand: 'CP Plus',
        category: 'CCTV Camera',
        price: 2800,
        discount: 10,
        stock: 60,
        images: ['/uploads/analog_dome_pro.png'],
        status: 'available',
        specs: { resolution: '5MP', connectivity: 'Analog', cameraType: 'Dome' }
    },
    {
        name: 'Hikvision 5MP Full-color Bullet Camera',
        description: 'Hikvision ColorVu 5MP Fixed Bullet Camera. Provides 24/7 colorful images with F1.0 aperture.',
        brand: 'Hikvision',
        category: 'CCTV Camera',
        price: 3500,
        discount: 5,
        stock: 50,
        images: ['/uploads/analog_bullet_pro.png'],
        status: 'available',
        specs: { resolution: '5MP', connectivity: 'Turbo HD', cameraType: 'Bullet' }
    },
    // Accessories
    {
        name: 'Seagate Skyhawk 4TB Surveillance HDD',
        description: 'Seagate Skyhawk 4TB Internal Hard Drive optimized for 24x7 surveillance workloads.',
        brand: 'Seagate',
        category: 'Accessories',
        price: 7800,
        discount: 5,
        stock: 50,
        images: ['/uploads/hard_drive_pro.png'],
        status: 'available',
        specs: { capacity: '4TB', type: 'Hard Drive' }
    },
    {
        name: 'D-Link Cat-6 UTP Cable (305m)',
        description: 'High quality Cat6 UTP Solid Copper Ethernet cable for networking.',
        brand: 'D-Link',
        category: 'Accessories',
        price: 8200,
        discount: 0,
        stock: 15,
        images: ['/uploads/cat6_cable_pro.png'],
        status: 'available',
        specs: { length: '305m', type: 'Cat6' }
    },
    {
        name: '8 Channel 10A CCTV Power Supply',
        description: 'Centralized power supply box for up to 8 cameras with individual fuse protection.',
        brand: 'Generic',
        category: 'Accessories',
        price: 1250,
        discount: 0,
        stock: 45,
        images: ['/uploads/power_supply_pro.png'],
        status: 'available',
        specs: { output: '12V 10A', channels: '8' }
    },
    // Video Door Phone
    {
        name: 'Panasonic 7 Inch Video Door Phone (VL-SW251BX)',
        description: 'Panasonic 7" Screen Video Door Phone with wireless handheld monitor unit.',
        brand: 'Panasonic',
        category: 'Video Door Phone',
        price: 16500,
        discount: 10,
        stock: 10,
        images: ['/uploads/vdp_monitor_pro.png'],
        status: 'available',
        specs: { screen: '7 Inch', type: 'Wireless' }
    },
    {
        name: 'Hikvision IP Video Intercom Kit (DS-KIS604-P)',
        description: 'Hikvision Pro Series IP Video Intercom Kit with app notification support.',
        brand: 'Hikvision',
        category: 'Video Door Phone',
        price: 14500,
        discount: 5,
        stock: 12,
        images: ['/uploads/ip_intercom_pro.png'],
        status: 'available',
        specs: { screen: '7 Inch', type: 'IP' }
    },
    {
        name: 'Panasonic Wireless Handheld VDP Monitor',
        description: 'Additional wireless handheld monitor unit for Panasonic Video Door Phone systems.',
        brand: 'Panasonic',
        category: 'Video Door Phone',
        price: 8500,
        discount: 0,
        stock: 20,
        images: ['/uploads/handheld_vdp_pro.png'],
        status: 'available',
        specs: { screen: '2.4 Inch', type: 'Wireless' }
    },
    // Biometrics & Access Control
    {
        name: 'Essl K90 Fingerprint System',
        description: 'Time and Attendance System with Fingerprint, RFID Card and TCP/IP connectivity.',
        brand: 'Essl',
        category: 'Biometrics & Access Control',
        price: 4800,
        discount: 0,
        stock: 50,
        images: ['/uploads/fingerprint_system_pro.png'],
        status: 'available',
        specs: { capacity: '3000 Users', connectivity: 'TCP/IP' }
    },
    {
        name: 'Realtime T502 Face Recognition',
        description: 'Advanced Face and Fingerprint recognition attendance system with battery backup.',
        brand: 'Realtime',
        category: 'Biometrics & Access Control',
        price: 8500,
        discount: 10,
        stock: 20,
        images: ['/uploads/face_recognition_pro.png'],
        status: 'available',
        specs: { capacity: '1000 Faces', connectivity: 'WiFi/TCP/IP' }
    },
    {
        name: 'Matrix COSEC Fingerprint Controller',
        description: 'Premium biometric door controller for high-security access control requirements.',
        brand: 'Matrix',
        category: 'Biometrics & Access Control',
        price: 12800,
        discount: 5,
        stock: 15,
        images: ['/uploads/fingerprint_system_pro.png'],
        status: 'available',
        specs: { connectivity: 'PoE', type: 'Access Control' }
    },
    // Gate Automation
    {
        name: 'Somfy Freevia 600 Sliding Gate Motor',
        description: 'High quality sliding gate motor for residential gates up to 600kg.',
        brand: 'Somfy',
        category: 'Gate Automation',
        price: 32000,
        discount: 12,
        stock: 8,
        images: ['/uploads/sliding_gate_motor_pro.png'],
        status: 'available',
        specs: { weightLimit: '600kg', type: 'Sliding Gate' }
    },
    {
        name: 'BFT Phobos BT A25 Swing Gate Kit',
        description: 'Automatic swing gate kit for residential gates up to 2.5m per leaf.',
        brand: 'BFT',
        category: 'Gate Automation',
        price: 48000,
        discount: 15,
        stock: 5,
        images: ['/uploads/swing_gate_kit_pro.png'],
        status: 'available',
        specs: { weightLimit: '250kg', type: 'Swing Gate' }
    },
    {
        name: 'ZKTeco Automatic Boom Barrier',
        description: 'High speed automatic parking boom barrier with 4m telescopic arm.',
        brand: 'ZKTeco',
        category: 'Gate Automation',
        price: 35000,
        discount: 0,
        stock: 6,
        images: ['/uploads/gate_automation_motor.png'],
        status: 'available',
        specs: { armLength: '4m', speed: '3s' }
    },
    // Solar System Inverters
    {
        name: 'Luminous NXG 1450 Solar Hybrid Inverter',
        description: 'Luminous Solar Hybrid Inverter for home use with intelligent MPPT charging.',
        brand: 'Luminous',
        category: 'Solar System Inverters',
        price: 13500,
        discount: 10,
        stock: 15,
        images: ['/uploads/solar_inverter_pro.png'],
        status: 'available',
        specs: { capacity: '1.45kVA', type: 'Hybrid' }
    },
    {
        name: 'Microtek Solar PCU 2335 24V',
        description: 'Microtek solar power conditioning unit with pure sine wave output.',
        brand: 'Microtek',
        category: 'Solar System Inverters',
        price: 26800,
        discount: 8,
        stock: 10,
        images: ['/uploads/solar_inverter_pro.png'],
        status: 'available',
        specs: { capacity: '2.3kVA', type: 'Solar PCU' }
    },
    {
        name: 'Exide Solar Hybrid Inverter 1kVA',
        description: 'Exide solar hybrid inverter with high efficiency charging and battery protection.',
        brand: 'Exide',
        category: 'Solar System Inverters',
        price: 11500,
        discount: 5,
        stock: 20,
        images: ['/uploads/solar_inverter_pro.png'],
        status: 'available',
        specs: { capacity: '1kVA', type: 'Hybrid' }
    }
];

const services = [
    {
        name: 'CCTV Installation (4 Cam Set)',
        category: 'Installation',
        description: 'Professional installation of 4 CCTV cameras including wiring and configuration.',
        price: 1500,
        estimatedDuration: '4-5 hours',
        image: '/uploads/cctv_nvr_set.png'
    },
    {
        name: 'Biometric Setup',
        category: 'Configuration',
        description: 'Installation and software setup of biometric attendance systems.',
        price: 2500,
        estimatedDuration: '2 hours',
        image: '/uploads/biometrics_access_control.png'
    },
    {
        name: 'Gate Motor Repair',
        category: 'Maintenance',
        description: 'Troubleshooting and repairing sliding or swing gate motors.',
        price: 3500,
        estimatedDuration: '3 hours',
        image: '/uploads/gate_automation_motor.png'
    },
    {
        name: 'Solar Inverter Service',
        category: 'Maintenance',
        description: 'Cleaning and periodic maintenance of solar inverter units.',
        price: 800,
        estimatedDuration: '1 hour',
        image: '/uploads/solar_inverter_system.png'
    }
];

const coupons = [
    { code: 'WELCOME10', discountType: 'percentage', discountAmount: 10, minPurchase: 1000, isActive: true, expiresAt: new Date(Date.now() + 30 * 86400000) },
    { code: 'FIXED500', discountType: 'fixed', discountAmount: 500, minPurchase: 5000, isActive: true, expiresAt: new Date(Date.now() + 30 * 86400000) },
    { code: 'FESTIVE25', discountType: 'percentage', discountAmount: 25, minPurchase: 10000, isActive: true, expiresAt: new Date(Date.now() + 15 * 86400000) }
];

const seedData = async () => {
    try {
        await connectDB();

        console.log('Cleaning existing data...');
        const models = [
            User, Product, Order, ServiceBooking, Category, 
            Coupon, Refund, Notification, Wishlist, 
            LoginHistory, Feedback, Review, Cart, 
            Payment, Inventory, Service, OTP
        ];
        
        for (const model of models) {
            if (model && model.deleteMany) {
                await model.deleteMany();
            }
        }

        console.log('Seeding Users...');
        const createdUsers = [];
        for (const user of users) {
            const createdUser = await User.create(user);
            createdUsers.push(createdUser);
        }
        const admin = createdUsers[0];
        const techs = createdUsers.filter(u => u.role === 'technician');
        const customers = createdUsers.filter(u => u.role === 'user');

        console.log('Seeding Products...');
        const createdProducts = await Product.insertMany(products);

        console.log('Seeding Categories...');
        const uniqueCategories = [...new Set(products.map(p => p.category))];
        const categoryData = uniqueCategories.map(name => ({
            name,
            slug: name.toLowerCase().replace(/ & /g, '-').replace(/\s+/g, '-'),
            description: `Professional and industrial ${name} solutions for enhanced security.`
        }));
        await Category.insertMany(categoryData);

        console.log('Seeding Reviews...');
        const reviews = [];
        for (let i = 0; i < 8; i++) {
            reviews.push({
                productId: createdProducts[i % createdProducts.length]._id,
                user: customers[i % customers.length]._id,
                name: customers[i % customers.length].name,
                rating: 4 + (i % 2),
                comment: i % 2 === 0 ? 'Excellent product, very clear image!' : 'Solid build quality and easy to install.',
                status: 'approved'
            });
        }
        await Review.insertMany(reviews);

        for (const product of createdProducts) {
             await recalculateProductReviewMetrics(product);
             await product.save();
        }

        console.log('Seeding Services Catalog...');
        const expandedServices = [
            ...services,
            { name: 'AMC Basic (Yearly)', category: 'Maintenance', description: 'Annual Maintenance Contract for home users.', price: 5000, estimatedDuration: '1 year', image: '/uploads/cctv_nvr_set.png' },
            { name: 'IP Camera Cloud Setup', category: 'Configuration', description: 'Configure cloud storage and remote viewing for IP cameras.', price: 1200, estimatedDuration: '1 hour', image: '/uploads/cctv_nvr_set.png' }
        ];
        const createdServices = await Service.insertMany(expandedServices);

        console.log('Seeding Coupons...');
        const expandedCoupons = [
            ...coupons,
            { code: 'SAVE1000', discountType: 'fixed', discountAmount: 1000, minPurchase: 8000, isActive: true, expiresAt: new Date(Date.now() + 30 * 86400000) },
            { code: 'SECURE20', discountType: 'percentage', discountAmount: 20, minPurchase: 15000, isActive: true, expiresAt: new Date(Date.now() + 60 * 86400000) },
            { code: 'DIWALI50', discountType: 'percentage', discountAmount: 15, minPurchase: 5000, isActive: true, expiresAt: new Date(Date.now() + 10 * 86400000) }
        ];
        await Coupon.insertMany(expandedCoupons);

        console.log('Seeding Inventory Logs...');
        for (const product of createdProducts) {
            await Inventory.create({
                productId: product._id,
                change: product.stock,
                reason: 'initial-stock',
                newStock: product.stock,
                notes: 'Seeding complete'
            });
        }

        console.log('Seeding Orders...');
        for (let i = 0; i < 8; i++) {
            const customer = customers[i % customers.length];
            const p1 = createdProducts[i % createdProducts.length];
            const p2 = createdProducts[(i + 5) % createdProducts.length];
            const orderStatus = ['pending', 'shipped', 'delivered', 'cancelled', 'cancel-pending', 'return-pending', 'returned', 'delivered'][i % 8];
            
            const order = await Order.create({
                user: customer._id,
                orderItems: [
                    { name: p1.name, qty: 1, image: p1.images[0], price: p1.price, product: p1._id },
                    { name: p2.name, qty: 1, image: p2.images[0], price: p2.price, product: p2._id }
                ],
                shippingAddress: customer.address,
                paymentMethod: i % 2 === 0 ? 'UPI' : 'Card',
                itemsPrice: p1.price + p2.price,
                shippingPrice: 100,
                taxPrice: (p1.price + p2.price) * 0.18,
                totalPrice: (p1.price + p2.price) * 1.18 + 100,
                isPaid: i !== 0,
                paidAt: i !== 0 ? new Date() : null,
                status: orderStatus,
                deliveredAt: orderStatus === 'delivered' ? new Date() : null
            });

            if (order.isPaid) {
                await Payment.create({
                    orderId: order._id,
                    user: customer._id,
                    method: order.paymentMethod,
                    amount: order.totalPrice,
                    status: 'succeeded',
                    transactionId: 'TXN_' + Math.floor(Math.random() * 1000000)
                });
            }
        }

        console.log('Seeding Service Bookings...');
        for (let i = 0; i < 6; i++) {
            const customer = customers[i % customers.length];
            const tech = techs[i % techs.length];
            const bookingType = ['New Installation', 'Site Survey', 'Maintenance', 'Repair', 'Upgrade Request', 'Maintenance (AMC)'][i % 6];
            
            await ServiceBooking.create({
                user: customer._id,
                service: createdServices[i % createdServices.length]._id,
                type: bookingType,
                description: 'Service request number ' + (i + 1),
                preferredDate: new Date(Date.now() + (i + 1) * 86400000),
                preferredTime: '11:00',
                address: customer.address,
                phone: customer.phone,
                status: i % 2 === 0 ? 'Pending' : 'Scheduled',
                technician: i % 2 !== 0 ? tech._id : null
            });
        }

        console.log('Seeding Wishlist...');
        for (let i = 0; i < 6; i++) {
            const customer = customers[i % customers.length];
            await Wishlist.create({
                user: customer._id,
                items: [{ product: createdProducts[i % createdProducts.length]._id }]
            });
        }

        console.log('Seeding Notifications...');
        for (let i = 0; i < 2; i++) {
            for (const customer of customers) {
                await Notification.create({
                    user: customer._id,
                    title: i === 0 ? 'Welcome to CamWorld!' : 'Flash Sale Alert!',
                    message: i === 0 ? 'Explore our latest CCTV collections.' : 'Get 20% off on all Hikvision products.',
                    type: i === 0 ? 'account' : 'offer'
                });
            }
        }

        console.log('Seeding Feedback...');
        for (let i = 0; i < 6; i++) {
            const customer = customers[i % customers.length];
            await Feedback.create({
                user: customer._id,
                name: customer.name,
                email: customer.email,
                message: 'Feedback entry #' + (i + 1),
                feedbackType: i % 2 === 0 ? 'Appreciation' : 'Suggestion'
            });
        }

        console.log('Seeding Cart...');
        for (let i = 0; i < 6; i++) {
            const customer = customers[i % customers.length];
            const p = createdProducts[i % createdProducts.length];
            await Cart.create({
                user: customer._id,
                items: [{ product: p._id, qty: 1, price: p.price }]
            });
        }

        console.log('Seeding Refunds...');
        const ordersForRefund = await Order.find({ status: 'delivered' });
        for (let i = 0; i < Math.min(6, ordersForRefund.length); i++) {
            await Refund.create({
                order: ordersForRefund[i]._id,
                user: ordersForRefund[i].user,
                product: ordersForRefund[i].orderItems[0].product,
                reason: 'Sample refund reason ' + (i + 1),
                refundAmount: ordersForRefund[i].orderItems[0].price,
                status: i % 2 === 0 ? 'pending' : 'approved'
            });
        }

        console.log('Seeding Login History...');
        for (let i = 0; i < 8; i++) {
            const customer = customers[i % customers.length];
            await LoginHistory.create({
                user: customer._id,
                ipAddress: '192.168.1.' + (10 + i),
                device: i % 2 === 0 ? 'Chrome on Windows' : 'Safari on iPhone',
                status: 'Success'
            });
        }

        console.log('Seeding OTP...');
        for (let i = 0; i < 6; i++) {
            const customer = customers[i % customers.length];
            await OTP.create({
                userId: customer._id,
                otp: '123' + i + '45',
                type: 'verification',
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            });
        }

        console.log('Successfully Seeded Comprehensive Data in All Tables!');
        process.exit();
    } catch (error) {
        console.error('Seeder Error:', error);
        process.exit(1);
    }
};

// Run Seeder
console.log('Starting comprehensive seeder execution...');
seedData();
