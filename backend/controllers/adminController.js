const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const productsFilePath = path.join(__dirname, '..', 'data', 'products.json');

const readProducts = () => {
    try {
        if (!fs.existsSync(productsFilePath)) return [];
        const data = fs.readFileSync(productsFilePath, 'utf8');
        return data.trim() === '' ? [] : JSON.parse(data);
    } catch (error)
    {
        console.error("Error reading products.json:", error);
        return [];
    }
};

const writeProducts = (data) => {
    fs.writeFileSync(productsFilePath, JSON.stringify(data, null, 2), 'utf8');
};

// --- Authentication and Dashboard (No changes needed) ---
exports.getLogin = (req, res) => {
    res.render('login', { error: null, title: 'Admin Login' });
};

exports.postLogin = (req, res) => {
    const { username, password } = req.body;
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        req.session.isAuthenticated = true;
        return res.redirect('/admin/dashboard');
    }
    res.render('login', { error: 'Invalid username or password.', title: 'Admin Login' });
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/admin/login');
    });
};

exports.getDashboard = (req, res) => {
    const products = readProducts();
    res.render('dashboard', { products, title: 'Dashboard' });
};

exports.getAddProductForm = (req, res) => {
    res.render('add-product', { title: 'Add New Product' });
};

// --- MODIFIED TO HANDLE MULTIPLE IMAGES ---
exports.postAddProduct = (req, res) => {
    // req.files (plural) is now an array of uploaded files from multer
    if (!req.files || req.files.length === 0) {
        return res.status(400).send('At least one image file must be uploaded.');
    }
    
    const products = readProducts();
    const { name, category, price, description } = req.body;
    
    // Create an array of image paths from the uploaded files
    const imagePaths = req.files.map(file => `uploads/${file.filename}`);

    const newProduct = {
        id: crypto.randomUUID(),
        name,
        category,
        price: parseFloat(price),
        images: imagePaths, // The full array of new image paths
        image: imagePaths[0], // The first image is the main one for display
        description,
    };

    products.push(newProduct);
    writeProducts(products);
    res.redirect('/admin/dashboard');
};

exports.getEditProductForm = (req, res) => {
    const products = readProducts();
    const product = products.find(p => p.id === req.params.id);
    if (!product) return res.status(404).send('Product not found');
    res.render('edit-product', { product, title: 'Edit Product' });
};

// --- COMPLETELY REWRITTEN TO HANDLE MULTIPLE IMAGES ---
exports.postEditProduct = (req, res) => {
    const products = readProducts();
    const index = products.findIndex(p => p.id === req.params.id);

    if (index === -1) {
        return res.status(404).send('Product not found');
    }

    const productToUpdate = products[index];

    // 1. Get existing images the user wants to keep from the form checkboxes
    let keptImages = req.body.existingImages || [];
    // Ensure it's always an array, even if only one is submitted
    if (typeof keptImages === 'string') {
        keptImages = [keptImages];
    }
    
    // 2. Determine which old images to delete from the server
    const currentImages = productToUpdate.images || [];
    const imagesToDelete = currentImages.filter(img => !keptImages.includes(img));
    imagesToDelete.forEach(imgToDelete => {
        const imagePath = path.join(__dirname, '..', imgToDelete);
        if (fs.existsSync(imagePath)) {
            fs.unlink(imagePath, (err) => {
                if(err) console.error("Error deleting image:", err);
            });
        }
    });

    // 3. Get paths of any newly uploaded images
    const newImagePaths = req.files ? req.files.map(file => `uploads/${file.filename}`) : [];

    // 4. Combine the kept old images with the new ones
    const updatedImagePaths = [...keptImages, ...newImagePaths];

    // 5. Update the product object in the array
    products[index] = {
        id: req.params.id,
        name: req.body.name,
        category: req.body.category,
        price: parseFloat(req.body.price),
        images: updatedImagePaths, // The new, full array of images
        image: updatedImagePaths[0] || '', // Set the main image to the first one, or empty if none
        description: req.body.description,
    };

    writeProducts(products);
    res.redirect('/admin/dashboard');
};

// --- MODIFIED TO HANDLE MULTIPLE IMAGES ---
exports.postDeleteProduct = (req, res) => {
    let products = readProducts();
    const productToDelete = products.find(p => p.id === req.params.id);

    // If the product has an 'images' array, loop through and delete each image
    if (productToDelete && productToDelete.images && Array.isArray(productToDelete.images)) {
        productToDelete.images.forEach(imgPath => {
            const fullPath = path.join(__dirname, '..', imgPath);
            if (fs.existsSync(fullPath)) {
                fs.unlink(fullPath, (err) => {
                    if(err) console.error("Error deleting product image:", err);
                });
            }
        });
    }

    const updatedProducts = products.filter(p => p.id !== req.params.id);
    writeProducts(updatedProducts);
    res.redirect('/admin/dashboard');
};