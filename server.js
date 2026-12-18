require('dotenv').config();
const path = require('path');
const express = require('express');
const apiRoutes = require('./routes');

const app = express();
app.use(express.json());

// Giao diện web (public/index.html) tại http://localhost:3000
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api', (req, res) => {
  res.json({
    message: 'Bookstore REST API',
    endpoints: ['/api/categories', '/api/publishers', '/api/authors', '/api/books'],
  });
});

app.use('/api', apiRoutes);

// 404 cho route không tồn tại
app.use((req, res) => res.status(404).json({ message: 'Route không tồn tại' }));

// Xử lý lỗi chung (bao gồm lỗi MySQL)
app.use((err, req, res, next) => {
  console.error(err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON không hợp lệ' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'author_id hoặc category_id không tồn tại' });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ message: 'Không thể xóa vì đang có sách tham chiếu tới bản ghi này' });
  }
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Dữ liệu bị trùng (ví dụ email đã tồn tại)' });
  }
  res.status(500).json({ message: 'Lỗi server', error: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server chạy tại http://localhost:${PORT}`));
