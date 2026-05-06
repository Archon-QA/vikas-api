const { Product, Category } = require('../models');

/**
 * Get all products (admin view with all details)
 * Query params: category_id, search, limit, offset, is_active
 */
const getAllProducts = async (req, res) => {
  try {
    const { category_id, search, limit = 20, offset = 0, is_active } = req.query;

    const where = {};
    if (category_id) where.category_id = category_id;
    if (is_active !== undefined) where.is_active = is_active === 'true';
    if (search) {
      where.name = { [require('sequelize').Op.iLike]: `%${search}%` };
    }

    const products = await Product.findAndCountAll({
      where,
      include: [{ model: Category, attributes: ['id', 'name', 'emoji'], as: 'category' }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['id', 'DESC']],
      attributes: [
        'id', 'name', 'description', 'price', 'weight', 'emoji', 'sku',
        'stock_qty', 'is_featured', 'is_active', 'category_id', 'image_url',
        'created_at', 'updated_at'
      ]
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
 * Create new product
 * Body: name, description, price, weight, stock_qty, category_id, emoji, sku, is_featured, image_url
 */
const createProduct = async (req, res) => {
  try {
    const { name, description, price, weight, stock_qty, category_id, emoji, sku, is_featured, image_url } = req.body;

    // Validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Product name is required', status: 400 });
    }

    if (!price || price <= 0) {
      return res.status(400).json({ error: 'Valid price is required', status: 400 });
    }

    if (!category_id) {
      return res.status(400).json({ error: 'Category is required', status: 400 });
    }

    // Check category exists
    const category = await Category.findByPk(category_id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found', status: 404 });
    }

    // Check duplicate SKU
    if (sku) {
      const existing = await Product.findOne({ where: { sku } });
      if (existing) {
        return res.status(400).json({ error: 'SKU already exists', status: 400 });
      }
    }

    const product = await Product.create({
      name: name.trim(),
      description: description?.trim() || null,
      price: parseFloat(price),
      weight: weight?.trim() || null,
      stock_qty: parseInt(stock_qty) || 100,
      category_id: parseInt(category_id),
      emoji: emoji || '📦',
      sku: sku?.trim() || null,
      is_featured: is_featured === true || is_featured === 'true',
      image_url: image_url?.trim() || null,
      is_active: true
    });

    const productWithCategory = await Product.findByPk(product.id, {
      include: [{ model: Category, attributes: ['id', 'name', 'emoji'] }]
    });

    res.status(201).json({
      status: 201,
      message: 'Product created successfully',
      data: { product: productWithCategory }
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product', status: 500 });
  }
};

/**
 * Update product by ID
 * Body: name, description, price, weight, stock_qty, category_id, emoji, sku, is_featured, is_active, image_url
 */
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, weight, stock_qty, category_id, emoji, sku, is_featured, is_active, image_url } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found', status: 404 });
    }

    // Validate updates
    if (name !== undefined && (!name || name.trim().length === 0)) {
      return res.status(400).json({ error: 'Product name cannot be empty', status: 400 });
    }

    if (price !== undefined && (!price || price <= 0)) {
      return res.status(400).json({ error: 'Valid price is required', status: 400 });
    }

    if (category_id !== undefined) {
      const category = await Category.findByPk(category_id);
      if (!category) {
        return res.status(404).json({ error: 'Category not found', status: 404 });
      }
    }

    // Check SKU uniqueness (if changed)
    if (sku && sku !== product.sku) {
      const existing = await Product.findOne({ where: { sku } });
      if (existing) {
        return res.status(400).json({ error: 'SKU already exists', status: 400 });
      }
    }

    // Update fields
    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (weight !== undefined) updateData.weight = weight?.trim() || null;
    if (stock_qty !== undefined) updateData.stock_qty = parseInt(stock_qty);
    if (category_id !== undefined) updateData.category_id = parseInt(category_id);
    if (emoji !== undefined) updateData.emoji = emoji;
    if (sku !== undefined) updateData.sku = sku?.trim() || null;
    if (is_featured !== undefined) updateData.is_featured = is_featured === true || is_featured === 'true';
    if (is_active !== undefined) updateData.is_active = is_active === true || is_active === 'true';
    if (image_url !== undefined) updateData.image_url = image_url?.trim() || null;

    await product.update(updateData);

    const updatedProduct = await Product.findByPk(id, {
      include: [{ model: Category, attributes: ['id', 'name', 'emoji'] }]
    });

    res.json({
      status: 200,
      message: 'Product updated successfully',
      data: { product: updatedProduct }
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product', status: 500 });
  }
};

/**
 * Delete product by ID (soft delete - mark as inactive)
 */
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found', status: 404 });
    }

    // Soft delete by marking inactive
    await product.update({ is_active: false });

    res.json({
      status: 200,
      message: 'Product deleted successfully',
      data: { product_id: id }
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product', status: 500 });
  }
};

/**
 * Get product statistics (low stock, featured, etc.)
 */
const getProductStats = async (req, res) => {
  try {
    const totalProducts = await Product.count({ where: { is_active: true } });
    const featuredProducts = await Product.count({ where: { is_featured: true, is_active: true } });
    const lowStockProducts = await Product.count({ where: { stock_qty: { [require('sequelize').Op.lt]: 10 }, is_active: true } });
    
    const lowStockList = await Product.findAll({
      where: { stock_qty: { [require('sequelize').Op.lt]: 10 }, is_active: true },
      attributes: ['id', 'name', 'stock_qty'],
      order: [['stock_qty', 'ASC']],
      limit: 10
    });

    res.json({
      status: 200,
      data: {
        total_active: totalProducts,
        featured: featuredProducts,
        low_stock_count: lowStockProducts,
        low_stock_products: lowStockList
      }
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: 'Failed to get product statistics', status: 500 });
  }
};

module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductStats
};
