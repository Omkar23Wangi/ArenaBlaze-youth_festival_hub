import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export default async function handler(req, res) {
    const { method } = req;
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization token missing' });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
        decoded = jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }

    if (decoded.type !== 'user') {
        return res.status(403).json({ message: 'Access denied' });
    }

    await connectDB();

    switch (method) {
        case 'GET':
            try {
                const user = await User.findById(decoded.userId).select('-password');
                if (!user) {
                    return res.status(404).json({ message: 'User not found' });
                }
                res.status(200).json({ success: true, user });
            } catch (error) {
                res.status(500).json({ message: 'Server error' });
            }
            break;

        case 'PUT':
            try {
                const {
                    name,
                    phoneNumber,
                    address,
                    city,
                    state,
                    pincode,
                    dob,
                    gender,
                    profileImage
                } = req.body;
                const updateData = {
                    name,
                    phoneNumber,
                    address,
                    city,
                    state,
                    pincode,
                    dob,
                    gender,
                    profileImage
                };
                Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

                const updatedUser = await User.findByIdAndUpdate(
                    decoded.userId,
                    { $set: updateData },
                    { new: true, runValidators: true }
                ).select('-password');

                if (!updatedUser) {
                    return res.status(404).json({ message: 'User not found' });
                }

                res.status(200).json({ success: true, user: updatedUser });
            } catch (error) {

                res.status(500).json({ message: error.message || 'Server error' });
            }
            break;

        default:
            res.setHeader('Allow', ['GET', 'PUT']);
            res.status(405).end(`Method ${method} Not Allowed`);
    }
}
