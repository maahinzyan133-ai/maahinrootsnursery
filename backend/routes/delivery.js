import express from 'express';

export default function registerDeliveryRoutes(app, dependencies) {
  const { pool, ApiError, asyncRoute, requireAdmin, requiredString, positiveInteger, normalizeBoolean } = dependencies;
  const router = express.Router();

  router.get('/api/delivery/check', asyncRoute(async (req, res) => {
    const pincode = String(req.query.pincode ?? '').trim();
    if (!/^\d{6}$/.test(pincode)) throw new ApiError(422, 'Enter a valid 6-digit PIN code.');
    const [[zoneRows], [settingRows]] = await Promise.all([
      pool.execute('SELECT city, state, shipping_charge, is_serviceable FROM delivery_zones WHERE pincode = ?', [pincode]),
      pool.query("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('all_india_delivery', 'base_shipping_charge', 'free_shipping_threshold')"),
    ]);
    const settings = Object.fromEntries(settingRows.map((row) => [row.setting_key, row.setting_value]));
    const zone = zoneRows[0];
    const available = zone
      ? normalizeBoolean(zone.is_serviceable)
      : settings.all_india_delivery === '1';
    res.json({
      available,
      city: zone?.city ?? null,
      state: zone?.state ?? null,
      shipping_charge: Number(zone?.shipping_charge ?? settings.base_shipping_charge ?? 49),
      free_shipping_threshold: Number(settings.free_shipping_threshold ?? 499),
    });
  }));

  router.get('/api/admin/delivery-zones', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT * FROM delivery_zones ORDER BY state, city, pincode');
    res.json(rows.map((row) => ({ ...row, shipping_charge: Number(row.shipping_charge), is_serviceable: normalizeBoolean(row.is_serviceable) })));
  }));

  router.put('/api/admin/delivery-zones/:pincode', requireAdmin, asyncRoute(async (req, res) => {
    const pincode = requiredString(req.params.pincode, 'PIN code', 6);
    const city = requiredString(req.body?.city, 'city', 150);
    const state = requiredString(req.body?.state, 'state', 150);
    const shipping = positiveInteger(req.body?.shipping_charge, 'shipping charge', { allowZero: true });
    const serviceable = Number(normalizeBoolean(req.body?.is_serviceable));
    if (!/^\d{6}$/.test(pincode)) throw new ApiError(422, 'PIN code must contain 6 digits.');
    await pool.execute(
      'INSERT INTO delivery_zones (pincode, city, state, shipping_charge, is_serviceable) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE city = VALUES(city), state = VALUES(state), shipping_charge = VALUES(shipping_charge), is_serviceable = VALUES(is_serviceable)',
      [pincode, city, state, shipping, serviceable]
    );
    res.json({ updated: true });
  }));

  router.delete('/api/admin/delivery-zones/:pincode', requireAdmin, asyncRoute(async (req, res) => {
    const pincode = requiredString(req.params.pincode, 'PIN code', 6);
    const [result] = await pool.execute('DELETE FROM delivery_zones WHERE pincode = ?', [pincode]);
    if (!result.affectedRows) throw new ApiError(404, 'Delivery PIN code not found.');
    res.json({ deleted: true });
  }));

  app.use(router);
}
