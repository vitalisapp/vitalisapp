#!/usr/bin/env node
// Prints a NEW VAPID key pair for Web Push. Run it ONCE, then store the values in your
// host's environment variables (e.g. Render dashboard) and in backend/.env for local use.
// Never commit the private key. Changing keys later invalidates every existing subscription.
const webpush = require('web-push');
const keys = webpush.generateVAPIDKeys();
console.log('Add these to the backend environment:\n');
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
console.log('VAPID_SUBJECT=mailto:you@example.com   # or your https site URL');
