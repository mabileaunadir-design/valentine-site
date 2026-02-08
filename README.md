# Valentine's Day Proposal Page

A cute, interactive Valentine's Day proposal website built with Next.js, TypeScript, and TailwindCSS. Ask "Mathilda, do you want to be my Valentine?" with a playful "No" button that dodges, celebrate with animations when accepted, and collect an address via email.

## ✨ Features

🎨 **Mobile-First Design** - Works smoothly on iPhone, Android, and desktop
💖 **Interactive Buttons**
  - "No" button mischievously moves away (dodges) but NEVER leaves bounds
  - "Yes" button grows as "No" is clicked
  - On mobile, "No" dodges ~70% of the time (let some clicks land!)
  - When "Yes" gets too big (2.4x), it auto-pops with explosion animation

🎉 **Celebration Animations**
  - Heart burst radiating from center
  - Falling confetti with hearts and sparkles
  - Lightweight CSS animations, no heavy libraries

📧 **Two Email Notifications**
  - Automatic "YES clicked" email when Yes is accepted (click or auto-pop)
  - "Address submitted" email with full details when form is completed
  - Session ID correlates both notifications
  - SMTP-based via Nodemailer, works on Vercel

🔒 **Rate Limiting & Security**
  - Per-IP rate limiting (10 /hour for Yes, 5 /hour for form)
  - Input validation and sanitization
  - Session tracking for fraud detection

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Email**: Nodemailer (SMTP)
- **Runtime**: Node.js 20+

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your SMTP credentials:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your email provider details. See examples below.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm start
```

## Environment Configuration

### Using Gmail with App Password (Recommended)

**Prerequisites:**
- Gmail account with 2-Factor Authentication (2FA) enabled
- Do NOT use your regular Gmail password

**Steps:**

1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Select "Mail" and "Windows Computer" (or your device)
3. Click "Generate" to get a 16-character app password
4. Use this password (remove spaces) in `.env.local`

**Example `.env.local`:**

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx
MAIL_TO=mabileaunadir@gmail.com
MAIL_FROM="Mathilda's Valentine <your-email@gmail.com>"
```

### Using Other SMTP Providers

**SendGrid:**
```
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=SG.xxxxxxxxxxxx
MAIL_TO=mabileaunadir@gmail.com
MAIL_FROM="Mathilda's Valentine <noreply@example.com>"
```

**Office 365:**
```
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
MAIL_TO=mabileaunadir@gmail.com
MAIL_FROM="Mathilda's Valentine <your-email@outlook.com>"
```

## Testing Email Locally (Mailtrap - FREE)

To test without sending real emails:

1. Sign up at [mailtrap.io](https://mailtrap.io) (free)
2. Create a new inbox
3. Copy SMTP credentials to `.env.local`:

```
SMTP_HOST=live.smtp.mailtrap.io
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-mailtrap-username
SMTP_PASS=your-mailtrap-password
MAIL_TO=mabileaunadir@gmail.com
MAIL_FROM="Mathilda's Valentine <mailtrap@example.com>"
```

All emails will be captured in your inbox sandbox. Perfect for testing before deploying!

## Deployment to Vercel

Vercel is the easiest deployment option (made by Next.js creators).

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git push -u origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up / Log in with GitHub
3. Click "Import Project"
4. Select your GitHub repo
5. Click "Deploy"

### 3. Add Environment Variables

In Vercel Dashboard:
1. Go to your project settings
2. Navigate to "Environment Variables"
3. Add all variables from `.env.local`:
   - SMTP_HOST
   - SMTP_PORT
   - SMTP_SECURE
   - SMTP_USER
   - SMTP_PASS
   - MAIL_TO
   - MAIL_FROM

4. Click "Save" and redeploy (or auto-redeploy)

Your app is now live! 🚀

## Interaction Flow

### Initial State
- User sees the proposal card with the question
- Two buttons: "No" (playful, moves) and "Yes" (normal size)
- Floating hearts animation in background

### If User Tries to Click "No"
1. Button moves to a random position within bounds
2. On mobile, ~70% of attempts trigger dodge (let some through)
3. When user successfully clicks "No":
   - Counter increments
   - "Yes" button grows (scale = 1 + 0.12 × noCount)
   - "No" button shrinks slightly
   - Playful message appears

### If "Yes" Button Gets Large Enough
- When scale ≥ 2.4, it auto-pops with explosion animation
- Heart burst radiates from center
- Falling confetti effect
- Automatically proceeds as if "Yes" was clicked
- Triggers /api/yes-clicked notification

### If User Clicks "Yes" (Manually)
1. Immediately sends to /api/yes-clicked
2. Celebration animation plays (burst + confetti)
3. Form appears with fields:
   - Full Name (optional)
   - Address (required, multiline)
   - Special Note (optional)

### On Form Submit
1. Validates address is present
2. Sends to /api/valentine endpoint
3. Email notification arrives
4. Success message: "Sent! Your gift is on the way! 💝"
5. Form disabled to prevent duplicates

## Email Notifications

You receive TWO emails:

### Email 1: "YES Clicked" (Immediate)
```
Subject: 💖 Valentine YES clicked!

Content:
- Timestamp (Local + ISO)
- Session ID (for correlation)
- Number of "No" clicks
- User Agent
- IP Address
```

### Email 2: "Address Submitted" (After Form)
```
Subject: 📬 Valentine address submitted

Content:
- Timestamp (Local + ISO)
- Session ID (matches Email 1)
- No Button Clicks
- Name (if provided)
- Address
- Special Note (if provided)
- User Agent
- IP Address
```

Use the Session ID to match both emails together!

## Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── yes-clicked/
│   │   │   └── route.ts       # POST /api/yes-clicked
│   │   └── valentine/
│   │       └── route.ts       # POST /api/valentine
│   ├── page.tsx               # Main page with state
│   ├── layout.tsx             # Root layout
│   └── globals.css            # Global styles + animations
├── components/
│   ├── CelebrationOverlay.tsx # Heart burst + confetti
│   ├── HeartBackground.tsx    # Floating hearts
│   ├── ValentineCard.tsx      # Proposal card + buttons
│   └── SuccessForm.tsx        # Address form
├── .env.local                 # Your secrets (gitignored)
├── .env.local.example         # Config template
├── tailwind.config.ts         # TailwindCSS config
├── tsconfig.json              # TypeScript config
├── next.config.ts             # Next.js config
├── package.json               # Dependencies
└── README.md                  # This file
```

## Customization

### Change the Question

Edit [app/page.tsx](app/page.tsx) or [components/ValentineCard.tsx](components/ValentineCard.tsx):
```tsx
<h1>Mathilda, do you want to be my Valentine?</h1>
```

### Change the Pop Threshold

In [components/ValentineCard.tsx](components/ValentineCard.tsx):
```tsx
const POP_THRESHOLD = 2.4; // Change this number
```

### Adjust Button Growth Rate

In [components/ValentineCard.tsx](components/ValentineCard.tsx):
```tsx
const yesScale = 1 + 0.12 * noCount; // Change 0.12 to your preference
```

### Change Colors

Edit [app/globals.css](app/globals.css) and [components/ValentineCard.tsx](components/ValentineCard.tsx) to modify pink/red/green theme.

### Adjust Mobile Dodge Probability

In [components/ValentineCard.tsx](components/ValentineCard.tsx):
```tsx
if (Math.random() > 0.7) { // Higher number = dodge more frequently
```

## Troubleshooting

### "Missing SMTP configuration" error

**Solution**: Make sure `.env.local` exists in the project root and has:
- SMTP_HOST
- SMTP_PORT
- SMTP_SECURE
- SMTP_USER
- SMTP_PASS

Example: `cat .env.local` to verify all vars are present.

### Email not sending

1. **Verify SMTP credentials**
   - Test with Mailtrap first (free, reliable)
   - Gmail: Ensure you're using an App Password, not regular password
   - Office 365: Ensure 2FA is enabled

2. **Check firewall/VPN**
   - SMTP typically uses port 587 (TLS) or 465 (SSL)
   - Some VPNs/corporate networks block SMTP
   - Try switching SMTP_SECURE and SMTP_PORT

3. **Check server logs**
   - In Vercel: View deployment logs for errors
   - Locally: `npm run dev` shows errors in terminal

4. **Test endpoint directly**
   ```bash
   curl -X POST http://localhost:3000/api/yes-clicked \
     -H "Content-Type: application/json" \
     -d '{"sessionId":"test","noCount":0}'
   ```

### "Too many requests" error

Rate limiting is per-IP and per hour:
- 10 requests/hour for /api/yes-clicked
- 5 requests/hour for /api/valentine

Solutions:
- Wait 1 hour for limit reset
- Use different IP (VPN)
- Use Mailtrap for testing (avoids rate limits)

### Buttons not working on mobile

- Ensure you're testing on real device or mobile browser emulation
- Try refreshing the page
- Check browser console for JavaScript errors
- Test with Chrome DevTools mobile mode

### "No" button sometimes doesn't move

On mobile, the "No" button only dodges ~70% of the time (intentional). This lets some clicks land so the game isn't impossible.

To change dodge frequency: Edit [components/ValentineCard.tsx](components/ValentineCard.tsx) line with `Math.random() > 0.7`

## Performance & Optimization

✅ Lightweight animations - pure CSS, no heavy libraries
✅ Small bundle size - ~50KB gzipped
✅ Mobile optimized - touch events + pointer events
✅ Rate limiting - prevents abuse and spam
✅ No external dependencies (beyond Nodemailer)

## Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Android)

## Security Notes

- ✅ No hardcoded secrets - all from .env.local
- ✅ Input validation on all endpoints
- ✅ Rate limiting per IP
- ✅ Session ID tracking for fraud detection
- ✅ No personal data stored - only sent via email

## License

MIT - Use freely for personal projects!

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify .env.local is set up correctly
3. Review server logs (Vercel or locally)
4. Test with Mailtrap first

---

Made with 💖 for Mathilda

