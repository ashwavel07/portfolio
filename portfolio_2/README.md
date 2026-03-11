# Yokanandh S.S Portfolio

A modern, responsive portfolio website with Node.js backend for contact form handling.

## Features

- Custom flaming arrow cursor
- Smooth animations and reveals
- Responsive design
- Contact form with email integration
- Feedback form that stores entries on the server
- Project showcase

## Setup

1. Clone or download the project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `.env`:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   # admin credentials for downloading server feedback
   ADMIN_USER=yoka
   ADMIN_PASS=1234yoka
   ```
   (these are the default values; change them if you need stronger security.)

4. Run the server:
   ```bash
   npm start
   ```

5. Open `http://localhost:3000` in your browser

## Admin Feedback Download

Only users who know the admin username/password can retrieve the server feedback file.
After logging in via the prompt on the portfolio page ("Admin: Download Server Feedback" button),
the browser will request `GET /download` with Basic Auth and receive the `notes/feedback.txt` file.
Alternatively you can hit the endpoint directly with curl:

```bash
curl -u $ADMIN_USER:$ADMIN_PASS http://localhost:3000/download -o feedback.txt
```

## Development

For development with auto-restart:
```bash
npm run dev
```

## Technologies

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Email: Nodemailer
- Icons: Font Awesome

## Contact

Yokanandh S.S - yokanand30012@gmail.com

## Feedback Storage

Submitted feedback is saved in `feedback.json` in the project root. You can view all entries via `GET /feedback` when the server is running.

You can view all entries via `GET /feedback` when the server is running.