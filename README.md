# BTL NodeJS – RESTful API CRUD (Category, Publisher, Author, Book)

NodeJS + Express + MySQL (mysql2).

## Cài đặt

1. Tạo CSDL: chạy file `database.sql` trong MySQL (Workbench, phpMyAdmin, hoặc `mysql -u root -p < database.sql`).
2. Copy `.env.example` thành `.env` rồi sửa user/password MySQL.
3. Cài thư viện và chạy:
   ```
   npm install
   npm start
   ```
   Mở `http://localhost:3000` để dùng giao diện web (thêm/sửa/xóa, tìm kiếm cho cả 4 bảng).
   API nằm dưới `http://localhost:3000/api/...`.

## Cấu trúc

```
config/db.js                  Kết nối MySQL (pool)
controllers/*.js              Xử lý CRUD cho từng bảng
routes/index.js               Định tuyến /api/...
server.js                     Khởi động Express, xử lý lỗi
public/                       Giao diện web (index.html, style.css, app.js)
database.sql                  Tạo bảng + dữ liệu mẫu
```

## API

| Method | URL                   | Mô tả           |
|--------|-----------------------|-----------------|
| GET    | /api/categories       | Lấy tất cả      |
| GET    | /api/categories/:id   | Lấy theo id     |
| POST   | /api/categories       | Thêm mới        |
| PUT    | /api/categories/:id   | Cập nhật        |
| DELETE | /api/categories/:id   | Xóa             |

Tương tự cho `/api/publishers`, `/api/authors` và `/api/books`.

### Body mẫu (JSON)

Category: `{ "name": "Khoa học", "description": "Sách khoa học" }`
Publisher: `{ "name": "NXB Hội Nhà Văn", "email": "hnv@gmail.com" }`
Author: `{ "name": "Nam Cao", "email": "namcao@gmail.com" }`
Book: `{ "title": "Sách mới", "author_id": 1, "category_id": 2, "quantity": 10 }`

### Ví dụ với curl

```
curl http://localhost:3000/api/books
curl -X POST http://localhost:3000/api/categories -H "Content-Type: application/json" -d "{\"name\":\"Khoa học\",\"description\":\"Sách khoa học\"}"
curl -X PUT http://localhost:3000/api/books/1 -H "Content-Type: application/json" -d "{\"title\":\"NodeJS nâng cao\",\"author_id\":3,\"category_id\":1,\"quantity\":5}"
curl -X DELETE http://localhost:3000/api/books/1
```

## Ghi chú

- `book.author_id` là khóa ngoại tới `author(id)`, `book.category_id` tới `category(id)`.
- Lỗi khóa ngoại trả về 400 (thêm sách với id không tồn tại) hoặc 409 (xóa author/category đang có sách).
