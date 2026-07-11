# Zubtrah - Mobile Web Deployment Guide

## Quick Start - Deploy Mobile Web

```bash
# Build the web version
npm run build:web

# The dist/ folder now contains:
# - index.html with PWA support
# - manifest.json for "Add to Home Screen"
# - All JavaScript and CSS assets
```

## What's Included in the Mobile Web Build

### PWA Features
- **Install Prompt**: Banner appears on mobile browsers offering to install the app
- **Standalone Display**: Opens full-screen like a native app when installed
- **iOS Support**: `apple-mobile-web-app-capable` for home screen installation
- **Theme Colors**: Teal theme (#1A6B5A) integrated throughout

### Mobile Optimizations
- Viewport-fit=cover for safe areas on devices with notches
- CSS injection for touch targets (44px minimum)
- Smooth scrolling on mobile browsers
- No tap highlight on mobile web

## Pages Verified Responsive
- ✅ Home (index.tsx) - Horizontal scroll cards, mobile header
- ✅ Renewals (renewals.tsx) - Filter tabs, list layout
- ✅ Add Subscription (add-subscription.tsx) - Form layout, keyboard handling
- ✅ Settings (settings.tsx) - Settings cards, toggle switches
- ✅ Profile (profile.tsx) - Profile card, stats section
- ✅ Login/Signup - Card-based forms with proper input sizing

## Deployment Options

### Option 1: Static Hosting (Recommended)
Upload the `dist/` folder to any static hosting service:

- **Vercel**: `vercel --prod` (if using Vercel)
- **Netlify**: Drag & drop `dist/` to Netlify dashboard
- **GitHub Pages**: Push to `gh-pages` branch
- **Firebase**: `firebase deploy --only hosting`
- **AWS S3**: Upload to S3 bucket with static website hosting

### Option 2: EAS Build for Native Apps
For true native mobile apps in App Stores:

```bash
# Install EAS CLI
npm install -g eas-cli

# Build for iOS (requires Apple Developer account)
eas build --platform ios

# Build for Android (requires Google Developer account)
eas build --platform android
```

## Post-Deployment

Users can:
1. Visit your web URL on mobile
2. See "Install app for a better experience" banner
3. Tap Install and add to home screen
4. Use the app like a native app

---

**Note**: The current implementation uses mobile-first layout for all platforms (see `useResponsiveLayout.ts` forcing `isMobile = true`). This ensures consistent mobile experience across web and native.