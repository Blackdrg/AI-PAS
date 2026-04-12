const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { protect } = require('../middleware/auth');

// @route   POST /api/report/email
// @desc    Email the dashboard report to the logged-in user
// @access  Private
router.post('/email', protect, async (req, res) => {
  const { pdfData } = req.body;
  const user = req.user;

  if (!pdfData) {
    return res.status(400).json({ message: 'PDF data is required' });
  }

  if (!user || !user.email) {
    return res.status(400).json({ message: 'User email not found' });
  }

  // 1. Configure Nodemailer transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // 2. Define email options
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Your Dashboard Report',
    text: `Hi ${user.name},\n\nPlease find your requested dashboard report attached.\n\nBest regards,\nYour AI Automation Team`,
    html: `<p>Hi ${user.name},</p><p>Please find your requested dashboard report attached.</p><p>Best regards,<br/>Your AI Automation Team</p>`,
    attachments: [
      {
        filename: `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`,
        content: pdfData.split('base64,')[1],
        encoding: 'base64',
        contentType: 'application/pdf',
      },
    ],
  };

  // 3. Send the email
  await transporter.sendMail(mailOptions);
  res.status(200).json({ success: true, message: 'Report sent successfully!' });
});

module.exports = router;