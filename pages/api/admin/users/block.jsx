
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export default async function handler(req, res) {
    if (req.method !== 'PUT') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Authorization required' });
        }

        const token = authHeader.split(' ')[1];
        let decoded;
        try {
            decoded = jwt.verify(token, JWT_SECRET);
            if (!decoded.isAdmin) {
                throw new Error('Not an admin');
            }
        } catch (err) {
            return res.status(401).json({ message: 'Invalid or expired admin token' });
        }

        const { userId, action, duration } = req.body;

        if (!userId || !action) {
            return res.status(400).json({ message: 'Missing userId or action' });
        }

        await connectDB();

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (action === 'unblock') {
            user.isBlocked = false;
            user.blockedUntil = null;
        } else if (action === 'block') {
            user.isBlocked = true;
            if (duration === 'perm') {
                user.blockedUntil = null; // Permanent
            } else {
                const days = parseInt(duration);
                if (isNaN(days)) {
                    return res.status(400).json({ message: 'Invalid duration' });
                }
                const blockUntil = new Date();
                blockUntil.setDate(blockUntil.getDate() + days);
                user.blockedUntil = blockUntil;
            }
        } else {
            return res.status(400).json({ message: 'Invalid action' });
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: `User successfully ${action === 'block' ? 'blocked' : 'unblocked'}.`,
            user: {
                id: user._id,
                isBlocked: user.isBlocked,
                blockedUntil: user.blockedUntil
            }
        });

    } catch (error) {

        res.status(500).json({ message: 'Internal server error' });
    }
}
