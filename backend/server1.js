require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const fs = require('fs');

const apiRoutes = require('./routes/apiRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { setAuthStatus } = require('./middleware/authMiddleware');

const app = express();

app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:8080'],
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24,
    }
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(setAuthStatus);

app.use('/admin/static', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));

app.use('/api', apiRoutes);
app.use('/admin', adminRoutes);

app.get('/', (req, res) => {
    const filePath = path.join(__dirname, '../frontend/index.html');
    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        res.status(404).send('Error: Main index.html file not found.');
    }
});

const PORT = process.env.PORT || 3000;
// --- THIS IS THE UPDATED SECTION ---
// We add '0.0.0.0' to make the server accessible on your local network
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
    // We get the local IP to provide a helpful message
    const localIp = Object.values(require('os').networkInterfaces())
        .flat()
        .find(i => i.family === 'IPv4' && !i.internal)?.address;
        
    console.log(`✅ Server is running successfully!`);
    console.log(`   - Local:    http://localhost:${PORT}`);
    if (localIp) {
        console.log(`   - Network:  http://${localIp}:${PORT}`);
    }
    console.log(`   - Admin:    http://localhost:${PORT}/admin`);
});