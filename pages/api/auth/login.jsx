
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import Admin from '@/models/Admin';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    await connectDB();

    const adminUser = await Admin.findOne({ email });
    if (adminUser) {
      const isAdminPasswordValid = await bcrypt.compare(password, adminUser.password);
      if (!isAdminPasswordValid) {
        return res.status(401).json({ message: 'Invalid admin credentials' });
      }

      const token = jwt.sign(
        { email: adminUser.email, isAdmin: true, type: 'admin' },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        success: true,
        isAdmin: true,
        token,
        admin: {
          username: adminUser.email
        }
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.isBlocked) {
      const now = new Date();

      if (!user.blockedUntil || now < new Date(user.blockedUntil)) {
        const message = !user.blockedUntil
          ? "Your account has been permanently blocked. Contact support for more info."
          : `Your account is temporarily blocked until ${new Date(user.blockedUntil).toLocaleString()}.`;

        return res.status(403).json({
          success: false,
          message
        });
      } else {

        user.isBlocked = false;
        user.blockedUntil = null;
        await user.save();
      }
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, type: 'user' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      success: true,
      isAdmin: false,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    console.error('Login error detailed:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

