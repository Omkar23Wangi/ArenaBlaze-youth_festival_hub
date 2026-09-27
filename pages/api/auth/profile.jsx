import { db } from '@/configs/db';
import { users } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { getPasswordResetTemplate } from '@/utils/emailTemplates';
import { validatePassword } from '@/utils/validation';
import { eq, and, gt } from 'drizzle-orm';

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

    switch (method) {
        case 'GET':
            try {
                const [user] = await db.select({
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
                }).from(users).where(eq(users.id, Number(decoded.userId))).limit(1);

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
                let {
                    name,
                    phoneNumber,
                    address,
                    city,
                    state,
                    pincode,
                    dob,
                    gender,
                    profileImage,
                    action,
                    otp,
                    newPassword
                } = req.body;

                otp = otp?.trim();

                if (action === 'sendOtp') {
                    const [user] = await db.select().from(users).where(eq(users.id, Number(decoded.userId))).limit(1);
                    if (!user) {
                        return res.status(404).json({ message: 'User not found' });
                    }

                    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
                    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

                    await db.update(users).set({
                        resetPasswordOtp: generatedOtp,
                        resetPasswordOtpExpires: otpExpires
                    }).where(eq(users.id, Number(decoded.userId)));

                    const transporter = nodemailer.createTransport({
                        service: 'gmail',
                        auth: {
                            user: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
                            pass: process.env.NEXT_PUBLIC_NODEMAILER_PASS
                        }
                    });

                    await transporter.sendMail({
                        from: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
                        to: user.email,
                        subject: 'Password Update OTP - Arena Blaze',
                        html: getPasswordResetTemplate(user.name, generatedOtp)
                    });

                    return res.status(200).json({ success: true, message: 'OTP sent successfully' });
                }

                if (action === 'verifyOtp') {
                    if (!otp) {
                        return res.status(400).json({ message: 'OTP is required' });
                    }

                    console.log(`Verifying Profile OTP for USER ID ${decoded.userId}: ${otp}`);

                    const [user] = await db.select().from(users).where(
                        and(
                            eq(users.id, Number(decoded.userId)),
                            eq(users.resetPasswordOtp, otp),
                            gt(users.resetPasswordOtpExpires, new Date())
                        )
                    ).limit(1);

                    if (!user) {
                        return res.status(400).json({ message: 'Invalid or expired OTP' });
                    }

                    return res.status(200).json({ success: true, message: 'OTP verified successfully' });
                }

                if (action === 'changePassword') {
                    if (!otp || !newPassword) {
                        return res.status(400).json({ message: 'OTP and new password are required' });
                    }

                    const [user] = await db.select().from(users).where(
                        and(
                            eq(users.id, Number(decoded.userId)),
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
                    }).where(eq(users.id, Number(decoded.userId)));

                    return res.status(200).json({ success: true, message: 'Password updated successfully' });
                }

                const updateData = {
                    name,
                    phoneNumber,
                    address,
                    city,
                    state,
                    pincode,
                    dob: dob ? new Date(dob) : undefined,
                    gender,
                    profileImage
                };
                Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

                const [updatedUser] = await db.update(users)
                    .set(updateData)
                    .where(eq(users.id, Number(decoded.userId)))
                    .returning();

                if (!updatedUser) {
                    return res.status(404).json({ message: 'User not found' });
                }

                delete updatedUser.password;

                res.status(200).json({ success: true, user: updatedUser });
            } catch (error) {
                console.error('Profile update error:', error);
                res.status(500).json({ message: error.message || 'Server error' });
            }
            break;

        default:
            res.setHeader('Allow', ['GET', 'PUT']);
            res.status(405).end(`Method ${method} Not Allowed`);
    }
}
