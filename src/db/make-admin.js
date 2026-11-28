import { closeDb, connectToDb } from './connect.js';

// Usage: npm run db:make-admin -- <username>
const username = process.argv[2]?.toLowerCase();

try {
    if (!username) {
        throw new Error('Usage: npm run db:make-admin -- <username>');
    }

    const db = await connectToDb();
    const role = await db.collection('roles').findOne({ name: 'admin' });

    if (!role) {
        throw new Error('Roles are missing. Run "npm run db:import" first.');
    }

    const result = await db.collection('users').updateOne({ username }, { $set: { role: role._id } });
    console.log(result.matchedCount ? `${username} is now an admin.` : `User ${username} not found.`);
} finally {
    await closeDb();
}
