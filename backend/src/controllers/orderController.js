const Order = require('../models/orderModel');
const jwt = require('jsonwebtoken');
const Product = require('../models/productModel');
const { normalizeOrderItems, quoteOrder } = require('../services/orderPricing');

const JWT_SECRET =
  process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Create new order (requires authentication)
const createOrder = async (req, res) => {
  try {
    const { items: requestedItems, customerName, phone, address, paymentMethod, totalAmount: expectedTotal } =
      req.body;

    const quantities = normalizeOrderItems(requestedItems);
    if (!quantities) {
      return res
        .status(400)
        .json({ error: 'Giỏ hàng không hợp lệ. Vui lòng kiểm tra mặt hàng và số lượng.' });
    }
    if (!customerName || !phone) {
      return res
        .status(400)
        .json({ error: 'customerName and phone are required' });
    }

    // Parse token from Authorization header (required)
    let userId = null;
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          error: 'Vui lòng đăng nhập để đặt hàng',
        });
      }

      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.id;
    } catch (err) {
      return res.status(401).json({
        error: 'Token không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại',
      });
    }

    const products = await Product.find({ _id: { $in: [...quantities.keys()] } }).lean();
    const quote = quoteOrder(quantities, products);
    if (!quote) {
      return res.status(409).json({ error: 'Có mặt hàng không còn khả dụng. Vui lòng kiểm tra lại giỏ.' });
    }
    if (expectedTotal !== quote.totalAmount) {
      return res.status(409).json({ error: 'Giá đã thay đổi. Xóa các món khỏi giỏ rồi thêm lại từ danh mục để lấy giá mới.' });
    }

    const orderData = {
      items: quote.items,
      customerName,
      phone,
      address,
      paymentMethod,
      totalAmount: quote.totalAmount,
      user: userId,
    };

    // Attach user data
    try {
      const User = require('../models/userModel');
      const user = await User.findById(userId).lean();
      if (user) {
        // prefer username if set, otherwise fallback to name
        orderData.username = user.username || user.name || undefined;
      }
    } catch (err) {
      console.error('Error loading user to attach username to order:', err);
    }

    const order = new Order(orderData);
    await order.save();

    res.status(201).json({ success: true, orderId: order._id, totalAmount: quote.totalAmount });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Lỗi server khi tạo đơn hàng' });
  }
};

module.exports = { createOrder };
