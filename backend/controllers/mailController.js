// backend/controllers/mailController.js
const nodemailer = require('nodemailer');

// --- Nodemailer Transporter Setup ---
// It's assumed your .env file has EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// --- Helper function to format cart items for email ---
const formatCartToHTML = (cart) => {
    let subtotal = 0;
    const itemsHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        return `
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">KES ${itemTotal.toFixed(2)}</td>
            </tr>
        `;
    }).join('');

    return { itemsHTML, subtotal };
};

// --- Controller for the Contact Form ---
exports.sendContactMessage = async (req, res) => {
    const { name, email, phone, subject, message } = req.body;

    const mailOptions = {
        from: `"${name}" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO_INFO, // Sends to your info@ email
        replyTo: email,
        subject: `Contact Form: ${subject}`,
        html: `
            <h2>New Message via Contact Form</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
            <hr>
            <p><strong>Message:</strong></p>
            <p>${message}</p>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Message sent successfully!' });
    } catch (error) {
        console.error('Error sending contact email:', error);
        res.status(500).json({ message: 'Failed to send message.' });
    }
};

// --- Controller for the Quote Form ---
exports.sendQuoteRequest = async (req, res) => {
    const { name, email, phone, company, service, description } = req.body;

    const mailOptions = {
        from: `"${name}" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO_SALES, // Sends to your sales@ email
        replyTo: email,
        subject: `New Quote Request for: ${service}`,
        html: `
            <h2>New Quote Request</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Company:</strong> ${company || 'Not provided'}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
            <hr>
            <h3>Requested Service: ${service}</h3>
            <p><strong>Description:</strong></p>
            <p>${description}</p>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Quote request sent successfully!' });
    } catch (error) {
        console.error('Error sending quote email:', error);
        res.status(500).json({ message: 'Failed to send quote request.' });
    }
};

// --- Controller for the Checkout/Order Form ---
exports.sendOrderConfirmation = async (req, res) => {
    const { cartItems, ...shippingDetails } = req.body;
    const { firstName, lastName, email, address, city, county, postalCode, phone, mpesaCode } = shippingDetails;

    if (!cartItems || cartItems.length === 0) {
        return res.status(400).json({ message: 'Cannot process an empty order.' });
    }

    const { itemsHTML, subtotal } = formatCartToHTML(cartItems);
    const SHIPPING_FEE = 200; // Keep this consistent with frontend
    const total = subtotal + SHIPPING_FEE;

    // 1. Email to your sales team
    const internalMailOptions = {
        from: `"Website Order" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO_SALES, // Send order to the sales team
        subject: `New Order Received - #${mpesaCode}`,
        html: `
            <h1>New Order Received!</h1>
            <p><strong>M-Pesa Code:</strong> ${mpesaCode}</p>
            <hr>
            <h3>Customer & Shipping Details:</h3>
            <p><strong>Name:</strong> ${firstName} ${lastName}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Address:</strong><br>${address}<br>${city}, ${county}, ${postalCode}</p>
            <hr>
            <h3>Order Items:</h3>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr>
                        <th style="padding: 10px; border-bottom: 2px solid #333; text-align: left;">Product</th>
                        <th style="padding: 10px; border-bottom: 2px solid #333; text-align: center;">Quantity</th>
                        <th style="padding: 10px; border-bottom: 2px solid #333; text-align: right;">Price</th>
                    </tr>
                </thead>
                <tbody>${itemsHTML}</tbody>
                <tfoot>
                    <tr>
                        <td colspan="2" style="padding: 10px; text-align: right;"><strong>Subtotal:</strong></td>
                        <td style="padding: 10px; text-align: right;">KES ${subtotal.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="2" style="padding: 10px; text-align: right;"><strong>Shipping:</strong></td>
                        <td style="padding: 10px; text-align: right;">KES ${SHIPPING_FEE.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="2" style="padding: 10px; font-weight: bold; text-align: right;"><strong>Total:</strong></td>
                        <td style="padding: 10px; font-weight: bold; text-align: right;">KES ${total.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
        `,
    };

    // 2. Email to the customer
    const customerMailOptions = {
        from: `"Edmor Technologies" <${process.env.EMAIL_USER}>`,
        to: email, // Send to the customer's email
        subject: `Your Edmor Technologies Order Confirmation`,
        html: `
            <h1>Thank You for Your Order, ${firstName}!</h1>
            <p>We have received your order and will begin processing it shortly after confirming your payment. Your M-Pesa confirmation code is <strong>${mpesaCode}</strong>.</p>
            <p>Here is a summary of your order:</p>
            <hr>
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr>
                        <th style="padding: 10px; border-bottom: 2px solid #333; text-align: left;">Product</th>
                        <th style="padding: 10px; border-bottom: 2px solid #333; text-align: center;">Quantity</th>
                        <th style="padding: 10px; border-bottom: 2px solid #333; text-align: right;">Price</th>
                    </tr>
                </thead>
                <tbody>${itemsHTML}</tbody>
                <tfoot>
                     <tr>
                        <td colspan="2" style="padding: 10px; text-align: right;"><strong>Subtotal:</strong></td>
                        <td style="padding: 10px; text-align: right;">KES ${subtotal.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="2" style="padding: 10px; text-align: right;"><strong>Shipping:</strong></td>
                        <td style="padding: 10px; text-align: right;">KES ${SHIPPING_FEE.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td colspan="2" style="padding: 10px; font-weight: bold; text-align: right;"><strong>Total:</strong></td>
                        <td style="padding: 10px; font-weight: bold; text-align: right;">KES ${total.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
            <hr>
            <h3>Shipping To:</h3>
            <p>${firstName} ${lastName}<br>${address}<br>${city}, ${county}, ${postalCode}</p>
            <br>
            <p>If you have any questions, please contact us at ${process.env.EMAIL_TO_INFO}.</p>
        `,
    };

    try {
        // Send both emails
        await Promise.all([
            transporter.sendMail(internalMailOptions),
            transporter.sendMail(customerMailOptions)
        ]);
        res.status(200).json({ message: 'Order placed successfully!' });
    } catch (error) {
        console.error('Error sending order emails:', error);
        res.status(500).json({ message: 'Failed to place order.' });
    }
};