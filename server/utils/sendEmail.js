const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, message) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log("Email credentials not set in .env. Skipping email notification.");
            return false;
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS, // App Password
            },
        });

        const mailOptions = {
            from: `BiggestLogs System <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text: message,
        };

        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${to}: ${subject}`);
        return true;
    } catch (error) {
        console.error('Failed to send email notification:', error.message);
        return false;
    }
};

const sendAdminNotification = async (subject, message) => {
    const adminEmail = process.env.ADMIN_EMAIL || 'afaceabolade@gmail.com';
    return sendEmail(adminEmail, subject, message);
};

sendAdminNotification.sendEmail = sendEmail;
module.exports = sendAdminNotification;
