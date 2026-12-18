const express = require('express');

// Tạo router CRUD chuẩn REST từ một controller
function crudRouter(controller) {
  const router = express.Router();
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);
  return router;
}

const router = express.Router();
router.use('/categories', crudRouter(require('../controllers/categoryController')));
router.use('/publishers', crudRouter(require('../controllers/publisherController')));
router.use('/authors', crudRouter(require('../controllers/authorController')));
router.use('/books', crudRouter(require('../controllers/bookController')));

module.exports = router;
