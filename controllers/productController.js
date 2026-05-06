const { Product, Category } = require('../models');

/**
 * Get all products with optional filters
 * Query params: category_id, is_featured, limit, offset
 */
const getProducts = async (req, res) => {
  try {
    const { category_id, is_featured, limit = 100, offset = 0 } = req.query;

    const where = { is_active: true };
    if (category_id) where.category_id = category_id;
    if (is_featured === 'true') where.is_featured = true;

    const products = await Product.findAndCountAll({
      where,
      include: [{ model: Category, attributes: ['id', 'name', 'emoji'] }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['id', 'ASC']],
      attributes: ['id', 'name', 'description', 'price', 'weight', 'emoji', 'is_featured', 'stock_qty']
    });

    res.json({
      status: 200,
      data: {
        products: products.rows,
        total: products.count,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products', status: 500 });
  }
};

/**
 * Get single product by ID
 */
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findOne({
      where: { id, is_active: true },
      include: [{ model: Category, attributes: ['id', 'name', 'emoji'] }],
      attributes: ['id', 'name', 'description', 'price', 'weight', 'emoji', 'sku', 'is_featured', 'stock_qty', 'created_at']
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found', status: 404 });
    }

    res.json({
      status: 200,
      data: { product }
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product', status: 500 });
  }
};

/**
 * Get all categories
 */
const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { is_active: true },
      attributes: ['id', 'name', 'emoji', 'description'],
      order: [['id', 'ASC']],
      include: [{
        model: Product,
        attributes: [],
        where: { is_active: true },
        required: false
      }]
    });

    res.json({
      status: 200,
      data: { categories }
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories', status: 500 });
  }
};

module.exports = {
  getProducts,
  getProductById,
  getCategories
};
