const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail', // or your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// utility for feedback storage
const feedbackPath = path.join(__dirname, 'feedback.json');
function saveFeedback(entry) {
  // ensure data.json storage
  let arr = [];
  if (fs.existsSync(feedbackPath)) {
    try {
      arr = JSON.parse(fs.readFileSync(feedbackPath));
    } catch (_) { arr = []; }
  }
  arr.push(entry);
  fs.writeFileSync(feedbackPath, JSON.stringify(arr, null, 2));

  // also write a plain text note in notes/feedback.txt
  const notesDir = path.join(__dirname, 'notes');
  if (!fs.existsSync(notesDir)) fs.mkdirSync(notesDir);
  const noteFile = path.join(notesDir, 'feedback.txt');
  const line = `[${entry.date}] ${entry.name} (rating: ${entry.rating})${entry.comment ? ' - ' + entry.comment : ''}\r\n`;
  fs.appendFileSync(noteFile, line);
}

// Contact form endpoint
app.post('/contact', async (req, res) => {
  const { name, email, message } = req.body;

  const mailOptions = {
    from: email,
    to: 'yokanand30012@gmail.com', // Your email
    subject: `Portfolio Contact: ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Message sent successfully!' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ success: false, message: 'Failed to send message.' });
  }
});

// Feedback endpoint
app.post('/feedback', (req, res) => {
  const { name, rating, comment } = req.body;
  if (!name || !rating) {
    return res.status(400).json({ success: false, message: 'Name and rating required.' });
  }
  const entry = { name, rating, comment, date: new Date().toISOString() };
  try {
    saveFeedback(entry);
    res.json({ success: true, message: 'Feedback recorded.' });
  } catch (err) {
    console.error('Feedback save error', err);
    res.status(500).json({ success: false, message: 'Could not save feedback.' });
  }
});

// optional: endpoint to view feedback
app.get('/feedback', (req, res) => {
  if (fs.existsSync(feedbackPath)) {
    const data = fs.readFileSync(feedbackPath);
    return res.type('json').send(data);
  }
  res.json([]);
});

// simple basic-auth middleware for admin routes
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.set('WWW-Authenticate', 'Basic');
    return res.status(401).send('Authentication required');
  }
  const token = authHeader.split(' ')[1] || '';
  const [user, pass] = Buffer.from(token, 'base64').toString().split(':');
  const adminUser = process.env.ADMIN_USER;
  const adminPass = process.env.ADMIN_PASS;
  if (user === adminUser && pass === adminPass) {
    return next();
  }
  res.status(403).send('Forbidden');
}

// admin-only download of plaintext feedback file
app.get('/download', requireAdmin, (req, res) => {
  const filePath = path.join(__dirname, 'notes', 'feedback.txt');
  if (fs.existsSync(filePath)) {
    return res.download(filePath);
  }
  res.status(404).send('No feedback file found');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});