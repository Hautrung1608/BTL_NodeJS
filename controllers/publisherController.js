const db = require('../config/db');

// GET /api/publishers
exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM publisher');
    res.json(rows);
  } catch (err) { next(err); }
};

// GET /api/publishers/:id
exports.getById = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM publisher WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy publisher' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// POST /api/publishers
exports.create = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name) return res.status(400).json({ message: 'Thiếu trường name' });

    const [result] = await db.query(
      'INSERT INTO publisher (name, email) VALUES (?, ?)',
      [name, email ?? null]
    );
    res.status(201).json({ id: result.insertId, name, email: email ?? null });
  } catch (err) { next(err); }
};

// PUT /api/publishers/:id
exports.update = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name) return res.status(400).json({ message: 'Thiếu trường name' });

    const [result] = await db.query(
      'UPDATE publisher SET name = ?, email = ? WHERE id = ?',
      [name, email ?? null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy publisher' });
    res.json({ id: Number(req.params.id), name, email: email ?? null });
  } catch (err) { next(err); }
};

// DELETE /api/publishers/:id
exports.remove = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM publisher WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy publisher' });
    res.json({ message: 'Xóa publisher thành công' });
  } catch (err) { next(err); }
};
