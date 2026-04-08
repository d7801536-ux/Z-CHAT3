# Z Chat

Z Chat is a responsive realtime web app built with HTML, CSS, Vanilla JavaScript, Firebase, WebRTC, and a small Node backend for Razorpay verification.

## Included

- Email/password login with remember-me persistence
- Step-based registration with validation, password strength, and verification-code step
- Responsive mobile drawer and desktop multi-panel layout
- Realtime presence and WebRTC voice/video calling
- Premium payments in INR using Razorpay
- Free, Moderate, and Premium plan handling
- Offline banner, queued message sync, and service worker shell caching
- Payment webhook verification and payment history API
- Fallback 404 and 500 pages

## Frontend Files

- `index.html`
- `style.css`
- `app.js`
- `sw.js`
- `404.html`
- `500.html`

## Backend Files

- `server/index.js`
- `server/package.json`

## Firebase Setup

1. Create a Firebase project.
2. Enable Authentication with Email/Password.
3. Enable Firestore.
4. Add your web config in `app.js` if you are using a different project.
5. Create Firestore indexes if Firebase asks for them when querying `users` or `payments`.

## Server Environment Variables

Create a `.env` for the Node server with:

```env
PORT=3001
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

## Run Backend

```bash
cd server
npm install
npm start
```

## Razorpay Webhook

Configure Razorpay to send events to:

```text
POST https://your-domain.example/razorpay-webhook
```

Alias also available:

```text
POST https://your-domain.example/webhook
```

Recommended events:

- `payment.captured`
- `payment.failed`

## User Plans

- `free`
  - basic messaging
  - basic voice calling
  - limited AI access
- `moderate`
  - video calls
  - more AI access
  - better room access
- `premium`
  - screen sharing
  - all AI tabs
  - premium badge and full access

## Notes

- Payment verification is server-side only.
- Secret keys never belong in the frontend.
- `setSinkId()` support for speaker routing depends on the browser.
- Mobile loudspeaker vs earpiece switching is still browser/platform-limited on the web.

## Recommended Next Steps

- Add Firebase Storage for real avatar uploads
- Replace the in-app verification-code demo with real email/SMS OTP delivery
- Add stronger Firestore security rules
- Add integration tests for payments, auth, and calls
