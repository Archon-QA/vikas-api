const { sequelize, Category, Product, User, Order } = require('../models');

// Sync database - create all tables
async function initializeDatabase() {
  try {
    console.log('🔄 Syncing database...');
    
    // Sync all models (create tables if they don't exist)
    await sequelize.sync({ alter: false });
    
    console.log('✅ Database tables created successfully!');
    
    // Check if default admin user exists
    const adminExists = await User.findOne({ where: { email: 'admin@vikaskaryana.com' } });
    
    if (!adminExists) {
      // Create default admin user
      await User.create({
        email: 'admin@vikaskaryana.com',
        password_hash: 'admin@123', // Will be hashed by model hook
        full_name: 'Vikas Karyana Admin',
        phone: '+91 98765 43210',
        role: 'admin'
      });
      console.log('✅ Default admin user created!');
      console.log('📝 Email: admin@vikaskaryana.com');
      console.log('🔑 Password: admin@123 (Change this in production!)');
    }
    
    // Create default categories if they don't exist
    const categories = [
      { name: 'Groceries & Staples', emoji: '🌾', display_order: 1 },
      { name: 'Snacks & Beverages', emoji: '🍿', display_order: 2 },
      { name: 'Spices & Masalas', emoji: '🌶️', display_order: 3 }
    ];
    
    for (const cat of categories) {
      const exists = await Category.findOne({ where: { name: cat.name } });
      if (!exists) {
        await Category.create(cat);
      }
    }
    console.log('✅ Default categories created!');
    
    // Create sample products if they don't exist
    const sampleProducts = [
      {
        name: 'Aashirvaad Atta',
        description: '5 kg premium wheat flour',
        price: 245,
        weight: '5 kg',
        emoji: '🌾',
        stock_qty: 100,
        is_featured: true,
        category_id: 1
      },
      {
        name: 'Fortune Sunflower Oil',
        description: '1 litre refined sunflower oil',
        price: 138,
        weight: '1L',
        emoji: '🛢️',
        stock_qty: 150,
        is_featured: true,
        category_id: 1
      },
      {
        name: 'Toor Dal',
        description: '1 kg premium toor dal',
        price: 115,
        weight: '1 kg',
        emoji: '🫘',
        stock_qty: 80,
        is_featured: true,
        category_id: 1
      },
      {
        name: 'Kurkure Masala Munch',
        description: '90 g spicy savory snack',
        price: 20,
        weight: '90g',
        emoji: '🍿',
        stock_qty: 200,
        is_featured: true,
        category_id: 2
      },
      {
        name: 'Tata Tea Gold',
        description: '500 g premium tea leaves',
        price: 248,
        weight: '500g',
        emoji: '☕',
        stock_qty: 120,
        is_featured: true,
        category_id: 2
      },
      {
        name: 'MDH Garam Masala',
        description: '100 g aromatic spice blend',
        price: 65,
        weight: '100g',
        emoji: '🌶️',
        stock_qty: 90,
        is_featured: true,
        category_id: 3
      }
    ];
    
    for (const prod of sampleProducts) {
      const exists = await Product.findOne({ where: { name: prod.name } });
      if (!exists) {
        await Product.create(prod);
      }
    }
    console.log('✅ Sample products created!');
    
    console.log('\n✨ Database initialization complete!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  }
}

initializeDatabase();
