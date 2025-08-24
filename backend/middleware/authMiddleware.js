const protect = (req, res, next) => {
    // If the user is authenticated in the session, carry on
    if (req.session.isAuthenticated) {
        return next();
    }
    // If they aren't, redirect them to the login page
    res.redirect('/admin/login');
};

// Middleware to pass auth status to all views
const setAuthStatus = (req, res, next) => {
    res.locals.isAuthenticated = req.session.isAuthenticated || false;
    next();
};


module.exports = { protect, setAuthStatus };