import { db } from '@/configs/db';
import { users } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';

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

        const [user] = await db.select().from(users).where(eq(users.id, Number(userId))).limit(1);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        let isBlockedVal = false;
        let blockedUntilVal = null;

        if (action === 'unblock') {
            isBlockedVal = false;
            blockedUntilVal = null;
        } else if (action === 'block') {
            isBlockedVal = true;
            if (duration === 'perm') {
                blockedUntilVal = null;
            } else {
                const days = parseInt(duration);
                if (isNaN(days)) {
                    return res.status(400).json({ message: 'Invalid duration' });
                }
                const blockUntil = new Date();
                blockUntil.setDate(blockUntil.getDate() + days);
                blockedUntilVal = blockUntil;
            }
        } else {
            return res.status(400).json({ message: 'Invalid action' });
        }

        const [updatedUser] = await db.update(users)
            .set({ isBlocked: isBlockedVal, blockedUntil: blockedUntilVal })
            .where(eq(users.id, user.id))
            .returning();

        res.status(200).json({
            success: true,
            message: `User successfully ${action === 'block' ? 'blocked' : 'unblocked'}.`,
            user: {
                id: updatedUser.id,
                isBlocked: updatedUser.isBlocked,
                blockedUntil: updatedUser.blockedUntil
            }
        });

    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
}
