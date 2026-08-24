const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const ordersPath = path.join(__dirname, '../data/orders.json');

// POST — create new order
router.post('/', (req, res) => {
  try {
    const { name, phone, course_id, course_name, duration, price_pkr, message } = req.body;

    if (!name || !phone || !course_id) {
      return res.status(400).json({ success: false, message: 'Name, phone and course_id are required' });
    }

    const data = fs.readFileSync(ordersPath, 'utf-8');
    const orders = JSON.parse(data);

    const newOrder = {
      id: uuidv4(),
      name,
      phone,
      course_id,
      course_name: course_name || '',
      duration: duration || '',
      price_pkr: price_pkr || 0,
      message: message || '',
      status: 'pending',
      created_at: new Date().toISOString()
    };

    orders.push(newOrder);
    fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2));

    res.json({
      success: true,
      message: 'Order received! We will contact you on WhatsApp shortly.',
      order_id: newOrder.id,
      whatsapp_link: `https://wa.me/923707162776?text=${encodeURIComponent(
        `Hi! I am ${name}. I want to order ${course_name} (${duration}). Price: PKR ${price_pkr}. Phone: ${phone}`
      )}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET all orders (admin)
router.get('/', (req, res) => {
  try {
    const data = fs.readFileSync(ordersPath, 'utf-8');
    const orders = JSON.parse(data);
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// PATCH — update order status (admin)
router.patch('/:id', (req, res) => {
  try {
    const data = fs.readFileSync(ordersPath, 'utf-8');
    const orders = JSON.parse(data);
    const idx = orders.findIndex(o => o.id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Order not found' });
    orders[idx].status = req.body.status || orders[idx].status;
    orders[idx].updated_at = new Date().toISOString();
    fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2));
    res.json({ success: true, order: orders[idx] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
