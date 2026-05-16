
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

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
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'arenablaze-secret-key-2025');
            if (!decoded.isAdmin) {
                return res.status(403).json({ message: 'Admin access required' });
            }
        } catch (err) {
            return res.status(401).json({ message: 'Invalid token' });
        }

        await connectDB();
        const users = await User.find({})
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            users
        });
    } catch (error) {

        res.status(500).json({ message: 'Server error' });
    }
}
