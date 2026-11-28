import { createUser, verifyCredentials } from '../models/users.js';

const renderRegister = (res, status = 200, error = null, values = {}) => {
    return res.status(status).render('auth/register', { title: 'Register', error, values });
};

const renderLogin = (res, status = 200, error = null) => {
    return res.status(status).render('auth/login', { title: 'Log In', error });
};

// Accept only strings so objects cannot be passed into database queries.
const isFilled = (value) => typeof value === 'string' && value.trim() !== '';

const registerPage = (req, res) => renderRegister(res);

const loginPage = (req, res) => renderLogin(res);

const register = async (req, res, next) => {
    const { displayName, username, email, password } = req.body || {};

    if (![displayName, username, email, password].every(isFilled)) {
        return renderRegister(res, 400, 'All fields are required.', req.body);
    }

    if (password.length < 8) {
        return renderRegister(res, 400, 'Password must be at least 8 characters.', req.body);
    }

    try {
        await createUser({ displayName, username, email, password });
        return res.redirect('/login');
    } catch (error) {
        // 11000 is MongoDB's duplicate key error.
        if (error.code === 11000) {
            return renderRegister(res, 409, 'That username or email is already registered.', req.body);
        }
        return next(error);
    }
};

const login = async (req, res, next) => {
    const { username, password } = req.body || {};

    if (![username, password].every(isFilled)) {
        return renderLogin(res, 400, 'Username and password are required.');
    }

    try {
        const user = await verifyCredentials(username, password);

        if (!user) {
            return renderLogin(res, 401, 'Invalid username or password.');
        }

        // A new session ID on login prevents session fixation.
        return req.session.regenerate((error) => {
            if (error) {
                return next(error);
            }
            req.session.user = user;
            return req.session.save((saveError) => {
                return saveError ? next(saveError) : res.redirect('/');
            });
        });
    } catch (error) {
        return next(error);
    }
};

const logout = (req, res, next) => {
    req.session.destroy((error) => {
        if (error) {
            return next(error);
        }
        res.clearCookie('connect.sid');
        return res.redirect('/login');
    });
};

export { login, loginPage, logout, register, registerPage };
