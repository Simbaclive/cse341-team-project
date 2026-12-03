import bcrypt from 'bcrypt';
import Role from './schemas/roles.js';
import User from './schemas/users.js';

const SALT_ROUNDS = 10;

/** Creates a user with the standard "user" role. Only the password hash is saved. */
const createUser = async ({ displayName, username, email, password }) => {
    const role = await Role.findOne({ name: 'user' });

    if (!role) {
        throw new Error('Roles are missing. Run "npm run db:import" first.');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    return User.create({ displayName, username, email, passwordHash, role: role._id });
};

/** Returns the safe session data for valid credentials, otherwise null. */
const verifyCredentials = async (username, password) => {
    const user = await User.findOne({ username: username.trim().toLowerCase() }).populate('role');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return null;
    }

    return {
        id: String(user._id),
        displayName: user.displayName,
        username: user.username,
        email: user.email,
        role: user.role.name
    };
};

export { createUser, verifyCredentials };
