import { db } from '@/configs/db';
import { users } from '@/configs/schema';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { getOTPTemplate } from '@/utils/emailTemplates';
import { eq } from 'drizzle-orm';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const {
      name,
      email,
      phoneNumber,
      address,
      city,
      state,
      pincode,
      dob,
      gender,
      profileImage,
      password,
      action,
      otp
    } = req.body;

    if (action === 'sendOtp') {
      if (!name || !email || !phoneNumber) {
        return res.status(400).json({ message: 'Please fill name, email and phone number to send OTP' });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }

      try {
        if (!process.env.NEXT_PUBLIC_NODEMAILER_EMAIL || !process.env.NEXT_PUBLIC_NODEMAILER_PASS) {
          return res.status(500).json({
            message: 'Email service not configured properly.',
          });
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
          subject: 'Registration OTP - Arena Blaze Youth Festival',
          html: getOTPTemplate(name, otp)
        });

        return res.status(200).json({
          success: true,
          message: 'OTP sent successfully'
        });
      } catch (error) {
        return res.status(500).json({
          message: 'Failed to send OTP.',
          error: error.message
        });
      }
    }

    if (action === 'register') {
      if (!name || !email || !phoneNumber || !password ||
        !address || !city || !state || !pincode || !dob || !gender) {
        return res.status(400).json({ message: 'Please fill all required fields' });
      }

      const [existingUser] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingUser) {
        return res.status(400).json({ message: 'User already registered with this email' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const [user] = await db.insert(users).values({
        name,
        email,
        phoneNumber,
        address,
        city,
        state,
        pincode,
        dob: new Date(dob),
        gender,
        profileImage,
        password: hashedPassword
      }).returning();

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        userId: user.id
      });
    }
  } catch (error) {
    console.error('Registration error detailed:', error);
    if (error.code === '23505') {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}