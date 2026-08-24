const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const contactPath = path.join(__dirname, '../data/contact_messages.json');

// POST contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields (name, email, subject, message) are required.' });
    }

    // Save to local JSON database
    const fileData = fs.readFileSync(contactPath, 'utf-8');
    const messages = JSON.parse(fileData || '[]');

    const newMessage = {
      id: Date.now().toString(),
      name,
      email,
      subject,
      message,
      created_at: new Date().toISOString()
    };

    messages.push(newMessage);
    fs.writeFileSync(contactPath, JSON.stringify(messages, null, 2));

    // Try to send email
    let emailSent = false;
    let emailPreviewUrl = null;
    let errorDetails = null;

    try {
      // Configuration check
      const host = process.env.SMTP_HOST || 'smtp.ethereal.email';
      const port = parseInt(process.env.SMTP_PORT || '587');
      let user = process.env.SMTP_USER;
      let pass = process.env.SMTP_PASS;

      // If Ethereal fallback is needed and credentials aren't configured, create a mock test account
      if (host === 'smtp.ethereal.email' && (!user || !pass)) {
        const testAccount = await nodemailer.createTestAccount();
        user = testAccount.user;
        pass = testAccount.pass;
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for 465, false for other ports
        auth: { user, pass }
      });

      const mailOptions = {
        from: `"${name}" <${email}>`,
        to: process.env.RECEIVER_EMAIL || 'wetechtoolzpk@gmail.com', // User's email
        subject: `[CourseHub Contact] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        html: `
          <h3>New Message from CourseHub PK Contact Form</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
        `
      };

      const info = await transporter.sendMail(mailOptions);
      emailSent = true;

      // If using Ethereal, generate a preview URL to inspect the sent email
      if (host === 'smtp.ethereal.email') {
        emailPreviewUrl = nodemailer.getTestMessageUrl(info);
      }
    } catch (mailErr) {
      console.error('Mail sending error:', mailErr.message);
      errorDetails = mailErr.message;
    }

    res.json({
      success: true,
      message: 'Message sent successfully! We will contact you soon.',
      saved_locally: true,
      email_sent: emailSent,
      preview_url: emailPreviewUrl,
      error: errorDetails
    });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error while processing message', error: err.message });
  }
});

// GET all contact messages (admin check)
router.get('/', (req, res) => {
  try {
    const fileData = fs.readFileSync(contactPath, 'utf-8');
    const messages = JSON.parse(fileData || '[]');
    res.json({ success: true, count: messages.length, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
