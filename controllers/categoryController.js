const db = require('../config/db');

// GET /api/categories
exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM category');
    res.json(rows);
  } catch (err) { next(err); }
};

// GET /api/categories/:id
exports.getById = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM category WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy category' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// POST /api/categories
exports.create = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Thiếu trường name' });

    const [result] = await db.query(
      'INSERT INTO category (name, description) VALUES (?, ?)',
      [name, description ?? null]
    );
    res.status(201).json({ id: result.insertId, name, description: description ?? null });
  } catch (err) { next(err); }
};

// PUT /api/categories/:id
exports.update = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Thiếu trường name' });

    const [result] = await db.query(
      'UPDATE category SET name = ?, description = ? WHERE id = ?',
      [name, description ?? null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy category' });
    res.json({ id: Number(req.params.id), name, description: description ?? null });
  } catch (err) { next(err); }
};

// DELETE /api/categories/:id
exports.remove = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM category WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy category' });
    res.json({ message: 'Xóa category thành công' });
  } catch (err) { next(err); }
};
