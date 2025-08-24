const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/login', adminController.getLogin);
router.post('/login', adminController.postLogin);
router.get('/logout', protect, adminController.logout);

router.get('/dashboard', protect, adminController.getDashboard);

router.get('/products/add', protect, adminController.getAddProductForm);

// MODIFIED: Changed from upload.single('image') to upload.array('images', 5)
// This allows uploading up to 5 files from a form input named "images".
router.post('/products/add', protect, upload.array('images', 5), adminController.postAddProduct);

router.get('/products/edit/:id', protect, adminController.getEditProductForm);

// MODIFIED: Changed from upload.single('image') to upload.array('images', 5)
// This allows uploading new images while editing.
router.post('/products/edit/:id', protect, upload.array('images', 5), adminController.postEditProduct);

router.post('/products/delete/:id', protect, adminController.postDeleteProduct);

router.get('/', (req, res) => {
    if (req.session.isAuthenticated) {
        res.redirect('/admin/dashboard');
    } else {
        res.redirect('/admin/login');
    }
});

module.exports = router;