import nodemailer from 'nodemailer';
import { getContactTemplate } from '@/utils/emailTemplates';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL,
        pass: process.env.NEXT_PUBLIC_NODEMAILER_PASS,
      },
    });

    const mailOptions = {
      from: email,
      to: process.env.NEXT_PUBLIC_NODEMAILER_EMAIL, // Send to admin
      subject: `New Contact Form Message from ${name}`,
      html: getContactTemplate(name, email, message)
    };

    await transporter.sendMail(mailOptions);

    return res.status(200).json({ message: 'Email sent successfully' });
  } catch (error) {

    return res.status(500).json({ message: 'Failed to send email', error: error.message });
  }
}
