const Category = require('./Category');
const Product = require('./Product');
const User = require('./User');
const Order = require('./Order');

// Define relationships
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });

Order.belongsTo(User, { foreignKey: 'delivery_staff_id', as: 'delivery_staff' });
User.hasMany(Order, { foreignKey: 'delivery_staff_id', as: 'deliveries' });

module.exports = {
  Category,
  Product,
  User,
  Order,
  sequelize: require('../config/database').sequelize
};
