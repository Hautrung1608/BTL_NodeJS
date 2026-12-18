-- Tạo CSDL và 4 bảng: category, publisher, author, book
CREATE DATABASE IF NOT EXISTS bookstore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bookstore;

DROP TABLE IF EXISTS book;
DROP TABLE IF EXISTS category;
DROP TABLE IF EXISTS publisher;
DROP TABLE IF EXISTS author;

CREATE TABLE category (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description VARCHAR(255)
);

CREATE TABLE publisher (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE
);

CREATE TABLE author (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE
);

CREATE TABLE book (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  author_id   INT NOT NULL,
  category_id INT NOT NULL,
  quantity    INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_book_author    FOREIGN KEY (author_id)   REFERENCES author(id),
  CONSTRAINT fk_book_category  FOREIGN KEY (category_id) REFERENCES category(id)
);

-- Dữ liệu mẫu
INSERT INTO category (name, description) VALUES
  ('Lập trình', 'Sách về lập trình máy tính'),
  ('Văn học',   'Tiểu thuyết, truyện ngắn'),
  ('Kinh tế',   'Sách kinh doanh, tài chính');

INSERT INTO publisher (name, email) VALUES
  ('NXB Trẻ',        'nxbtre@gmail.com'),
  ('NXB Kim Đồng',   'nxbkimdong@gmail.com'),
  ('NXB Giáo dục',   'nxbgiaoduc@gmail.com');

INSERT INTO author (name, email) VALUES
  ('Robert Kiyosaki', 'robert@richdad.com'),
  ('Tô Hoài',         'tohoai@gmail.com'),
  ('Nguyễn Văn A',    'nva@gmail.com');

INSERT INTO book (title, author_id, category_id, quantity) VALUES
  ('Lập trình NodeJS cơ bản', 3, 1, 20),
  ('Dế Mèn phiêu lưu ký',     2, 2, 15),
  ('Cha giàu cha nghèo',      1, 3, 30);

-- SEED-2: dữ liệu bổ sung (tra id theo tên nên chạy riêng được trên CSDL đã có)
INSERT INTO author (name, email) VALUES
  ('Nam Cao',          'namcao@gmail.com'),
  ('Nguyễn Nhật Ánh',  'nguyennhatanh@gmail.com'),
  ('Stephen Hawking',  'hawking@cam.ac.uk');

INSERT INTO category (name, description) VALUES
  ('Thiếu nhi',    'Sách dành cho thiếu nhi'),
  ('Khoa học',     'Sách khoa học phổ thông'),
  ('Kỹ năng sống', 'Sách phát triển bản thân');

INSERT INTO publisher (name, email) VALUES
  ('NXB Hội Nhà Văn',      'nxbhoinhavan@gmail.com'),
  ('NXB Tổng hợp TP.HCM',  'nxbtonghoptphcm@gmail.com'),
  ('NXB Lao Động',         'nxblaodong@gmail.com');

INSERT INTO book (title, author_id, category_id, quantity) VALUES
  ('Chí Phèo',
    (SELECT id FROM author WHERE name = 'Nam Cao'),
    (SELECT id FROM category WHERE name = 'Văn học'), 12),
  ('Lão Hạc',
    (SELECT id FROM author WHERE name = 'Nam Cao'),
    (SELECT id FROM category WHERE name = 'Văn học'), 10),
  ('Cho tôi xin một vé đi tuổi thơ',
    (SELECT id FROM author WHERE name = 'Nguyễn Nhật Ánh'),
    (SELECT id FROM category WHERE name = 'Thiếu nhi'), 25),
  ('Mắt biếc',
    (SELECT id FROM author WHERE name = 'Nguyễn Nhật Ánh'),
    (SELECT id FROM category WHERE name = 'Văn học'), 18),
  ('Lược sử thời gian',
    (SELECT id FROM author WHERE name = 'Stephen Hawking'),
    (SELECT id FROM category WHERE name = 'Khoa học'), 8);
