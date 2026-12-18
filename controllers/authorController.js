const db = require('../config/db');

// GET /api/authors
exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM author');
    res.json(rows);
  } catch (err) { next(err); }
};

// GET /api/authors/:id
exports.getById = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM author WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy author' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// POST /api/authors
exports.create = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name) return res.status(400).json({ message: 'Thiếu trường name' });

    const [result] = await db.query(
      'INSERT INTO author (name, email) VALUES (?, ?)',
      [name, email ?? null]
    );
    res.status(201).json({ id: result.insertId, name, email: email ?? null });
  } catch (err) { next(err); }
};

// PUT /api/authors/:id
exports.update = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name) return res.status(400).json({ message: 'Thiếu trường name' });

    const [result] = await db.query(
      'UPDATE author SET name = ?, email = ? WHERE id = ?',
      [name, email ?? null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy author' });
    res.json({ id: Number(req.params.id), name, email: email ?? null });
  } catch (err) { next(err); }
};

// DELETE /api/authors/:id
exports.remove = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM author WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy author' });
    res.json({ message: 'Xóa author thành công' });
  } catch (err) { next(err); }
};
