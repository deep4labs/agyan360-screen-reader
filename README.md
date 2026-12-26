# अGyan360 Smart Reader

Mobile-first, bilingual (Hindi/English) browser prototype for the अGyan360 online reading experience.

## Current prototype

- Responsive ebook library and chapter reader
- Hindi/English interface and sample chapter text
- 20-second page timer
- Timer expiry shows a warning overlay
- Next page is manual; no auto-advance
- Previous/next navigation and chapter progress indicator
- Demo watermark
- Browser-local reading progress

## Run

Open `index.html` in a modern browser, or publish this repository as a static site with GitHub Pages.

## Important limitations — not production-ready

This is a frontend prototype only. It does **not** yet provide:

- User accounts or authentication
- Server-enforced one complete chapter per day
- Secure protected content delivery
- Server-side reading progress or access logs
- Premium entitlements or payment processing
- Guaranteed copy/screenshot/recording prevention
- Automated test suite or verified production deployment

LocalStorage and client-side JavaScript can be changed or bypassed. Do not put private or paid ebook content into this prototype.

## Product direction

- Product: अGyan360 Smart Reader
- Languages: Hindi + English
- Experience: app-like, mobile-first web app
- Goal: balanced learning, reading engagement, website discovery and sustainable future monetization
- WordPress.com Free remains the content discovery / traffic hub; this reader is a separate static app.
- Free-first; no paid service required for this UI prototype.

## Next engineering milestone

Add a backend/authentication layer and verify daily chapter access rules server-side before using this for real user accounts or protected content. Then run mobile, access-control, timer and regression tests and record the results.
