
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { getPasswordResetTemplate } from '@/utils/emailTemplates';
import { validatePassword } from '@/utils/validation';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    await connectDB();

    let { email, action, otp, newPassword } = req.body;
    
    // Sanitize inputs
    email = email?.trim().toLowerCase();
    otp = otp?.trim();

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (action === 'sendOtp') {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: 'this email address is not valid' });
      }

      // Generate 6-digit OTP
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      user.resetPasswordOtp = generatedOtp;
      user.resetPasswordOtpExpires = otpExpires;
      await user.save();

      try {
        if (!process.env.NEXT_PUBLIC_NODEMAILER_EMAIL || !process.env.NEXT_PUBLIC_NODEMAILER_PASS) {
          throw new Error('Email service not configured');
        }

        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
            pass: process.env.NEXT_PUBLIC_NODEMAILER_PASS
          }
        });

        await transporter.sendMail({
          from: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
          to: email,
          subject: 'Password Reset OTP - Arena Blaze',
          html: getPasswordResetTemplate(user.name, generatedOtp)
        });

        return res.status(200).json({
          success: true,
          message: 'OTP sent successfully'
        });
      } catch (emailError) {
        console.error('Failed to send password reset email:', emailError);
        return res.status(500).json({
          message: 'Failed to send OTP. Please try again later.',
          error: emailError.message
        });
      }
    }

    if (action === 'verifyOtp') {
      if (!otp) {
        return res.status(400).json({ message: 'OTP is required' });
      }

      console.log(`Verifying OTP for ${email}: ${otp}`);
      const userCount = await User.countDocuments({ email });
      console.log(`Found ${userCount} users with email ${email}`);

      const user = await User.findOne({
        email,
        resetPasswordOtp: otp,
        resetPasswordOtpExpires: { $gt: new Date() }
      });

      if (!user) {
        // Find user to see why it failed
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          console.log(`User found. DB OTP: ${existingUser.resetPasswordOtp}, Expires: ${existingUser.resetPasswordOtpExpires}, Current Time: ${new Date()}`);
          console.log(`OTP Match: ${existingUser.resetPasswordOtp === otp}`);
          console.log(`Expired: ${existingUser.resetPasswordOtpExpires < new Date()}`);
        } else {
          console.log('No user found with this email');
        }
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      return res.status(200).json({
        success: true,
        message: 'OTP verified successfully'
      });
    }

    if (action === 'resetPassword') {
      if (!otp || !newPassword) {
        return res.status(400).json({ message: 'OTP and new password are required' });
      }

      const user = await User.findOne({
        email,
        resetPasswordOtp: otp,
        resetPasswordOtpExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      const passwordValidation = validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ message: passwordValidation.message });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      user.resetPasswordOtp = null;
      user.resetPasswordOtpExpires = null;
      await user.save();

      return res.status(200).json({
        success: true,
        message: 'Password updated successfully'
      });
    }

    return res.status(400).json({ message: 'Invalid action' });
  } catch (error) {
    console.error('Forgot password API error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
