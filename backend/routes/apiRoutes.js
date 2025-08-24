const express = require('express');
const { body } = require('express-validator');
const fs = require('fs');
const path = require('path');
const mailController = require('../controllers/mailController');

const router = express.Router();

// Get all products for the shop
router.get('/products', (req, res) => {
    const productsPath = path.join(__dirname, '..', 'data', 'products.json');
    try {
        fs.readFile(productsPath, 'utf8', (err, data) => {
            if (err) {
                console.error('Cannot read products data for API.', err);
                return res.status(500).json({ message: 'Cannot read products data.' });
            }
            res.json(JSON.parse(data));
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error while fetching products.' });
    }
});

// Contact form submission
router.post('/contact', [
    body('name').trim().notEmpty().withMessage('Name is required').escape(),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('subject').trim().notEmpty().withMessage('Subject is required').escape(),
    body('message').trim().notEmpty().withMessage('Message is required').escape(),
], mailController.sendContactMessage);

// Quote form submission
router.post('/quote', [ /* ... validation rules ... */ ], mailController.sendQuoteRequest);


module.exports = router;