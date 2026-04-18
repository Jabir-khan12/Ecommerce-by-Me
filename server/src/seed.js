/**
 * Database Seed Script
 * Run: node server/src/seed.js
 * Creates an admin user, categories, and sample products for testing.
 */
require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const User = require('./models/User');
    const Category = require('./models/Category');
    const Product = require('./models/Product');

    // --- Admin User ---
    const existingAdmin = await User.findOne({ email: 'admin@estore.com' });
    let admin;
    if (!existingAdmin) {
      admin = await User.create({
        name: 'Admin',
        email: 'admin@estore.com',
        password: 'Admin@123456',
        role: 'admin',
        isEmailVerified: true,
        isActive: true,
      });
      console.log('👤 Admin created: admin@estore.com / Admin@123456');
    } else {
      admin = existingAdmin;
      console.log('👤 Admin already exists');
    }

    // --- Test Customer ---
    const existingCustomer = await User.findOne({ email: 'customer@estore.com' });
    if (!existingCustomer) {
      await User.create({
        name: 'John Doe',
        email: 'customer@estore.com',
        password: 'Customer@123456',
        role: 'customer',
        isEmailVerified: true,
        isActive: true,
      });
      console.log('👤 Customer created: customer@estore.com / Customer@123456');
    } else {
      console.log('👤 Customer already exists');
    }

    // --- Categories ---
    const categoryNames = [
      { name: 'Electronics', description: 'Smartphones, laptops, gadgets and more' },
      { name: 'Clothing', description: 'Men\'s, women\'s, and children\'s fashion' },
      { name: 'Home & Kitchen', description: 'Furniture, appliances, and home decor' },
      { name: 'Books', description: 'Fiction, non-fiction, and educational' },
      { name: 'Sports & Outdoors', description: 'Sports equipment and outdoor gear' },
      { name: 'Beauty & Health', description: 'Skincare, makeup, and wellness' },
    ];

    const categories = {};
    for (const cat of categoryNames) {
      const exists = await Category.findOne({ name: cat.name });
      if (!exists) {
        const created = await Category.create(cat);
        categories[cat.name] = created;
        console.log(`📂 Category: ${cat.name}`);
      } else {
        categories[cat.name] = exists;
      }
    }

    // --- Sample Products ---
    const existingProducts = await Product.countDocuments();
    if (existingProducts === 0) {
      const sampleProducts = [
        {
          name: 'Wireless Bluetooth Earbuds Pro',
          description: 'Premium wireless earbuds with active noise cancellation, 30-hour battery life, and crystal-clear sound quality. IPX5 water resistant for workouts.',
          price: 79.99,
          compareAtPrice: 129.99,
          category: categories['Electronics']._id,
          seller: admin._id,
          stock: 150,
          brand: 'SoundTech',
          tags: ['wireless', 'earbuds', 'bluetooth', 'noise-cancelling'],
          isFeatured: true,
          images: [{ public_id: 'seed_earbuds', url: 'https://placehold.co/800x800/3b82f6/ffffff?text=Earbuds+Pro' }],
        },
        {
          name: 'Smart Watch Ultra',
          description: 'Advanced smartwatch with health monitoring, GPS, and 5-day battery. Compatible with iOS and Android. Titanium case with sapphire crystal display.',
          price: 299.99,
          compareAtPrice: 399.99,
          category: categories['Electronics']._id,
          seller: admin._id,
          stock: 75,
          brand: 'TechGear',
          tags: ['smartwatch', 'fitness', 'health', 'gps'],
          isFeatured: true,
          images: [{ public_id: 'seed_watch', url: 'https://placehold.co/800x800/6366f1/ffffff?text=Smart+Watch' }],
        },
        {
          name: 'Premium Cotton T-Shirt',
          description: 'Ultra-soft 100% Pima cotton t-shirt with a relaxed fit. Pre-shrunk and machine washable. Available in multiple colors.',
          price: 29.99,
          category: categories['Clothing']._id,
          seller: admin._id,
          stock: 500,
          brand: 'ComfortWear',
          tags: ['cotton', 'tshirt', 'casual', 'men'],
          isFeatured: false,
          images: [{ public_id: 'seed_tshirt', url: 'https://placehold.co/800x800/10b981/ffffff?text=Cotton+T-Shirt' }],
        },
        {
          name: 'Leather Crossbody Bag',
          description: 'Handcrafted genuine leather crossbody bag with adjustable strap. Multiple compartments for organized storage. Classic design that never goes out of style.',
          price: 89.99,
          compareAtPrice: 119.99,
          category: categories['Clothing']._id,
          seller: admin._id,
          stock: 60,
          brand: 'LeatherCraft',
          tags: ['leather', 'bag', 'crossbody', 'women', 'accessories'],
          isFeatured: true,
          images: [{ public_id: 'seed_bag', url: 'https://placehold.co/800x800/f59e0b/ffffff?text=Leather+Bag' }],
        },
        {
          name: 'Robot Vacuum Cleaner',
          description: 'Smart robot vacuum with LiDAR navigation, 3000Pa suction power, and app control. Self-charging with 180-minute runtime.',
          price: 349.99,
          compareAtPrice: 499.99,
          category: categories['Home & Kitchen']._id,
          seller: admin._id,
          stock: 40,
          brand: 'CleanBot',
          tags: ['vacuum', 'robot', 'smart-home', 'cleaning'],
          isFeatured: true,
          images: [{ public_id: 'seed_vacuum', url: 'https://placehold.co/800x800/8b5cf6/ffffff?text=Robot+Vacuum' }],
        },
        {
          name: 'Stainless Steel Water Bottle',
          description: 'Double-wall insulated stainless steel water bottle. Keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, 750ml capacity.',
          price: 24.99,
          category: categories['Sports & Outdoors']._id,
          seller: admin._id,
          stock: 200,
          brand: 'HydroFlask',
          tags: ['water-bottle', 'insulated', 'stainless-steel', 'eco-friendly'],
          isFeatured: false,
          images: [{ public_id: 'seed_bottle', url: 'https://placehold.co/800x800/ef4444/ffffff?text=Water+Bottle' }],
        },
        {
          name: 'JavaScript: The Definitive Guide',
          description: 'The comprehensive guide to the JavaScript programming language, 7th edition. Covers ES2020+ features, Node.js, and modern web development.',
          price: 39.99,
          compareAtPrice: 49.99,
          category: categories['Books']._id,
          seller: admin._id,
          stock: 100,
          brand: "O'Reilly",
          tags: ['javascript', 'programming', 'web-development', 'book'],
          isFeatured: false,
          images: [{ public_id: 'seed_jsbook', url: 'https://placehold.co/800x800/475569/ffffff?text=JS+Book' }],
        },
        {
          name: 'Vitamin C Serum',
          description: '20% Vitamin C serum with Hyaluronic Acid and Vitamin E. Brightens skin, reduces dark spots, and boosts collagen production. 30ml.',
          price: 19.99,
          compareAtPrice: 34.99,
          category: categories['Beauty & Health']._id,
          seller: admin._id,
          stock: 300,
          brand: 'GlowSkin',
          tags: ['skincare', 'serum', 'vitamin-c', 'anti-aging'],
          isFeatured: true,
          images: [{ public_id: 'seed_serum', url: 'https://placehold.co/800x800/ec4899/ffffff?text=Vitamin+C+Serum' }],
        },
        {
          name: 'Mechanical Keyboard RGB',
          description: 'Full-size mechanical keyboard with Cherry MX Blue switches, per-key RGB backlighting, USB-C, and aluminium frame. N-key rollover.',
          price: 109.99,
          category: categories['Electronics']._id,
          seller: admin._id,
          stock: 80,
          brand: 'KeyCraft',
          tags: ['keyboard', 'mechanical', 'rgb', 'gaming'],
          isFeatured: false,
          images: [{ public_id: 'seed_keyboard', url: 'https://placehold.co/800x800/0ea5e9/ffffff?text=Mech+Keyboard' }],
        },
        {
          name: 'Yoga Mat Premium',
          description: 'Extra thick 6mm premium yoga mat with non-slip surface. Eco-friendly TPE material, includes carrying strap. 183cm x 61cm.',
          price: 34.99,
          category: categories['Sports & Outdoors']._id,
          seller: admin._id,
          stock: 120,
          brand: 'FlexFit',
          tags: ['yoga', 'mat', 'fitness', 'exercise'],
          isFeatured: false,
          images: [{ public_id: 'seed_yogamat', url: 'https://placehold.co/800x800/84cc16/ffffff?text=Yoga+Mat' }],
        },
      ];

      for (const product of sampleProducts) {
        await Product.create(product);
        console.log(`📦 Product: ${product.name}`);
      }
    } else {
      console.log(`📦 ${existingProducts} products already exist — skipping`);
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('\n🔑 Test Accounts:');
    console.log('   Admin:    admin@estore.com    / Admin@123456');
    console.log('   Customer: customer@estore.com / Customer@123456');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
