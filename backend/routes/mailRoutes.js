// backend/routes/mailRoutes.js
const express = require('express');
const { check } = require('express-validator');
const router = express.Router();

const {
    sendContactMessage,
    sendQuoteRequest,
    sendOrderConfirmation
} = require('../controllers/mailController');

// Route for the contact form
router.post('/contact', [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('subject', 'Subject is required').not().isEmpty(),
    check('message', 'Message is required').not().isEmpty(),
], sendContactMessage);

// Route for the quote form
router.post('/quote', [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('service', 'Service selection is required').not().isEmpty(),
    check('description', 'Description is required').not().isEmpty(),
], sendQuoteRequest);

// Route for the checkout/order form
router.post('/order', [
    // Validation for shipping details
    check('firstName', 'First name is required').not().isEmpty(),
    check('lastName', 'Last name is required').not().isEmpty(),
    check('email', 'A valid email is required for confirmation').isEmail(),
    check('address', 'Address is required').not().isEmpty(),
    check('city', 'City is required').not().isEmpty(),
    check('phone', 'Phone number is required').not().isEmpty(),
    check('mpesaCode', 'M-Pesa code is required').not().isEmpty(),
], sendOrderConfirmation);

module.exports = router;