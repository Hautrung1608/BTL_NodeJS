const db = require('../config/db');

// Lấy sách kèm tên author và category
const SELECT_BOOK = `
  SELECT b.id, b.title, b.author_id, a.name AS author_name,
         b.category_id, c.name AS category_name, b.quantity
  FROM book b
  LEFT JOIN author    a ON b.author_id = a.id
  LEFT JOIN category  c ON b.category_id = c.id`;

function validate(body) {
  const { title, author_id, category_id, quantity } = body;
  if (!title || author_id == null || category_id == null) {
    return 'Thiếu trường title, author_id hoặc category_id';
  }
  if (quantity != null && (!Number.isInteger(Number(quantity)) || Number(quantity) < 0)) {
    return 'quantity phải là số nguyên >= 0';
  }
  return null;
}

// GET /api/books
exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await db.query(SELECT_BOOK);
    res.json(rows);
  } catch (err) { next(err); }
};

// GET /api/books/:id
exports.getById = async (req, res, next) => {
  try {
    const [rows] = await db.query(`${SELECT_BOOK} WHERE b.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy book' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// POST /api/books
exports.create = async (req, res, next) => {
  try {
    const error = validate(req.body);
    if (error) return res.status(400).json({ message: error });

    const { title, author_id, category_id, quantity = 0 } = req.body;
    const [result] = await db.query(
      'INSERT INTO book (title, author_id, category_id, quantity) VALUES (?, ?, ?, ?)',
      [title, author_id, category_id, quantity]
    );
    res.status(201).json({ id: result.insertId, title, author_id, category_id, quantity });
  } catch (err) { next(err); }
};

// PUT /api/books/:id
exports.update = async (req, res, next) => {
  try {
    const error = validate(req.body);
    if (error) return res.status(400).json({ message: error });

    const { title, author_id, category_id, quantity = 0 } = req.body;
    const [result] = await db.query(
      'UPDATE book SET title = ?, author_id = ?, category_id = ?, quantity = ? WHERE id = ?',
      [title, author_id, category_id, quantity, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy book' });
    res.json({ id: Number(req.params.id), title, author_id, category_id, quantity });
  } catch (err) { next(err); }
};

// DELETE /api/books/:id
exports.remove = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM book WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Không tìm thấy book' });
    res.json({ message: 'Xóa book thành công' });
  } catch (err) { next(err); }
};
