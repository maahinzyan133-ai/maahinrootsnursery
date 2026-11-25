import express from 'express';

export default function registerOrdersRoutes(app, dependencies) {
  const { pool, crypto, ApiError, asyncRoute, requireAdmin, requiredString, positiveInteger, normalizeBoolean, orderRow } = dependencies;
  const router = express.Router();

  router.post('/api/orders', asyncRoute(async (req, res) => {
    const name = requiredString(req.body?.customer_name, 'customer name', 255);
    const phone = requiredString(req.body?.phone, 'phone', 30).replace(/\s/g, '');
    const address = requiredString(req.body?.address_line, 'address', 2000);
    const city = requiredString(req.body?.city, 'city', 150);
    const state = requiredString(req.body?.state, 'state', 150);
    const pincode = requiredString(req.body?.pincode, 'pincode', 6);
    if (!/^\d{6}$/.test(pincode)) {
      throw new ApiError(422, 'Enter a valid 6-digit pincode.');
    }
    if (!/^\d{10}$/.test(phone)) throw new ApiError(422, 'Phone number must contain 10 digits.');
    const items = req.body.items;
    if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
      throw new ApiError(422, 'Your cart is empty or contains too many products.');
    }
    const quantities = new Map();
    const submittedPrices = new Map();
    for (const item of items) {
      const id = positiveInteger(item?.product_id, 'product ID');
      const quantity = positiveInteger(item?.quantity, 'quantity');
      const unitPrice = positiveInteger(item?.unit_price, 'unit price', { allowZero: true });
      if (quantity > 99) throw new ApiError(422, 'Invalid product quantity.');
      if (submittedPrices.has(id) && submittedPrices.get(id) !== unitPrice) {
        throw new ApiError(422, 'A product has conflicting prices in your cart.');
      }
      quantities.set(id, (quantities.get(id) ?? 0) + quantity);
      submittedPrices.set(id, unitPrice);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [zoneRows] = await connection.execute(
        'SELECT city, state, shipping_charge, is_serviceable FROM delivery_zones WHERE pincode = ? FOR UPDATE',
        [pincode]
      );
      const [settingRows] = await connection.query(
        "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('all_india_delivery', 'base_shipping_charge', 'free_shipping_threshold')"
      );
      const settings = Object.fromEntries(settingRows.map((row) => [row.setting_key, row.setting_value]));
      const zone = zoneRows[0];
      if (zone ? !normalizeBoolean(zone.is_serviceable) : settings.all_india_delivery !== '1') {
        throw new ApiError(422, 'Delivery is not available for this PIN code.');
      }
      const ids = [...quantities.keys()];
      const [products] = await connection.query(
        'SELECT id, name, price, sale_price, stock, is_active FROM products WHERE id IN (?) FOR UPDATE',
        [ids]
      );
      const productsById = new Map(products.map((product) => [Number(product.id), product]));
      const orderItems = [];
      let subtotal = 0;
      for (const [id, quantity] of quantities) {
        const product = productsById.get(id);
        if (!product || !product.is_active) throw new ApiError(422, 'A product in your cart is no longer available.');
        if (Number(product.stock) < quantity) throw new ApiError(422, `Not enough stock for ${product.name}.`);
        const price = product.sale_price === null ? Number(product.price) : Number(product.sale_price);
        if (submittedPrices.get(id) !== price) {
          throw new ApiError(409, 'A product price changed. Please review your cart and try again.');
        }
        subtotal += price * quantity;
        orderItems.push({ product_id: id, name: product.name, quantity, price });
      }
      const threshold = Number(settings.free_shipping_threshold ?? 499);
      const shippingRate = Number(zone?.shipping_charge ?? settings.base_shipping_charge ?? 49);
      const shipping = subtotal >= threshold ? 0 : shippingRate;
      const couponCode = typeof req.body.coupon_code === 'string' ? req.body.coupon_code.trim().toUpperCase() : '';
      let discount = 0;
      if (couponCode) {
        const [couponRows] = await connection.execute(
          'SELECT discount_percent FROM coupons WHERE code = ? AND active = 1 AND (expires_at IS NULL OR expires_at >= CURDATE()) AND (max_uses = 0 OR used < max_uses) FOR UPDATE',
          [couponCode]
        );
        if (!couponRows.length) throw new ApiError(422, 'This coupon is invalid, expired, or fully redeemed.');
        discount = Math.floor(subtotal * Number(couponRows[0].discount_percent) / 100);
        await connection.execute('UPDATE coupons SET used = used + 1 WHERE code = ?', [couponCode]);
      }
      const orderNumber = `MG-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
      await connection.execute(
        'INSERT INTO orders (order_number, customer_name, phone, address_line, city, state, pincode, items, subtotal, discount, coupon_code, shipping, total, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          orderNumber, name, phone, address, city, state, pincode,
          JSON.stringify(orderItems), subtotal, discount, couponCode || null, shipping,
          Math.max(0, subtotal - discount) + shipping, 'Processing',
        ]
      );
      for (const [id, quantity] of quantities) {
        const [result] = await connection.execute(
          'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
          [quantity, id, quantity]
        );
        if (!result.affectedRows) throw new ApiError(409, 'Product stock changed. Please review your cart and try again.');
        await connection.execute(
          'INSERT INTO inventory_movements (product_id, quantity_change, reason) VALUES (?, ?, ?)',
          [id, -quantity, `Order ${orderNumber}`]
        );
      }
      await connection.commit();
      res.status(201).json({ order_number: orderNumber, total: Math.max(0, subtotal - discount) + shipping });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }));

  router.get('/api/orders', asyncRoute(async (req, res) => {
    const phone = String(req.query.phone ?? '').replace(/\s/g, '');
    const orderNumber = String(req.query.order_number ?? '').trim().toUpperCase();
    if (!/^\d{10}$/.test(phone) || !/^MG-[A-F0-9]{8,12}$/.test(orderNumber)) {
      throw new ApiError(422, 'Enter a valid mobile number and order number from your confirmation.');
    }
    const [rows] = await pool.execute(
      "SELECT * FROM orders WHERE REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ? AND order_number = ? ORDER BY created_at DESC",
      [phone, orderNumber]
    );
    res.json(rows.map(orderRow));
  }));

  router.get('/api/admin/orders', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json(rows.map(orderRow));
  }));

  router.patch('/api/admin/orders/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'order ID');
    const { status } = req.body ?? {};
    if (!['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      throw new ApiError(422, 'Invalid order status.');
    }
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute('SELECT status, items, order_number FROM orders WHERE id = ? FOR UPDATE', [id]);
      if (!rows.length) throw new ApiError(404, 'Order not found.');
      const current = rows[0];
      if (current.status === 'Cancelled' && status !== 'Cancelled') {
        throw new ApiError(409, 'Cancelled orders cannot be re-opened. Create a new order instead.');
      }
      if (status === 'Cancelled' && current.status !== 'Cancelled') {
        const items = typeof current.items === 'string' ? JSON.parse(current.items) : current.items;
        for (const item of items) {
          await connection.execute('UPDATE products SET stock = stock + ? WHERE id = ?', [Number(item.quantity), Number(item.product_id)]);
          await connection.execute(
            'INSERT INTO inventory_movements (product_id, quantity_change, reason) VALUES (?, ?, ?)',
            [Number(item.product_id), Number(item.quantity), `Cancelled order ${current.order_number}`]
          );
        }
      }
      await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    res.json({ updated: true });
  }));

  router.get('/api/admin/customers', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(
      "SELECT MIN(id) AS id, MAX(customer_name) AS name, phone, COUNT(*) AS orders, SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END) AS total_order_value, MIN(created_at) AS joined_at FROM orders GROUP BY phone ORDER BY joined_at DESC"
    );
    res.json(rows.map((customer) => ({
      ...customer,
      id: String(customer.id),
      orders: Number(customer.orders),
      total_order_value: Number(customer.total_order_value),
    })));
  }));

  app.use(router);
}
