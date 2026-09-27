import { db } from '@/configs/db';
import { users } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { desc } from 'drizzle-orm';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
            if (!decoded.isAdmin) {
                return res.status(403).json({ message: 'Admin access required' });
            }
        } catch (err) {
            return res.status(401).json({ message: 'Invalid token' });
        }

        const usersList = await db.select({
            id: users.id,
            name: users.name,
            email: users.email,
            phoneNumber: users.phoneNumber,
            address: users.address,
            city: users.city,
            state: users.state,
            pincode: users.pincode,
            dob: users.dob,
            gender: users.gender,
            profileImage: users.profileImage,
            isBlocked: users.isBlocked,
            blockedUntil: users.blockedUntil,
            createdAt: users.createdAt
        })
            .from(users)
            .orderBy(desc(users.createdAt));

        res.status(200).json({
            success: true,
            users: usersList
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
}
