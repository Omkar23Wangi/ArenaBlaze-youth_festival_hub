import { db } from '@/configs/db';
import { users } from '@/configs/schema';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { getPasswordResetTemplate } from '@/utils/emailTemplates';
import { validatePassword } from '@/utils/validation';
import { eq, and, gt } from 'drizzle-orm';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    let { email, action, otp, newPassword } = req.body;
    
    email = email?.trim().toLowerCase();
    otp = otp?.trim();

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (action === 'sendOtp') {
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!user) {
        return res.status(404).json({ message: 'this email address is not valid' });
      }

      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); 

      await db.update(users).set({
        resetPasswordOtp: generatedOtp,
        resetPasswordOtpExpires: otpExpires
      }).where(eq(users.id, user.id));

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

      const [user] = await db.select().from(users).where(
        and(
          eq(users.email, email),
          eq(users.resetPasswordOtp, otp),
          gt(users.resetPasswordOtpExpires, new Date())
        )
      ).limit(1);

      if (!user) {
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

      const [user] = await db.select().from(users).where(
        and(
          eq(users.email, email),
          eq(users.resetPasswordOtp, otp),
          gt(users.resetPasswordOtpExpires, new Date())
        )
      ).limit(1);

      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      const passwordValidation = validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ message: passwordValidation.message });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await db.update(users).set({
        password: hashedPassword,
        resetPasswordOtp: null,
        resetPasswordOtpExpires: null
      }).where(eq(users.id, user.id));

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
