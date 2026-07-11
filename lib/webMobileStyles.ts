/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Mobile Web Optimizations
 * 
 * These adjustments make the web version feel more native on mobile browsers
 * by addressing common responsive issues.
 */

import { Platform } from 'react-native';

// Only apply on web platform
export const isWeb = Platform.OS === 'web';

// CSS injection for web-only features
export const injectWebMobileCSS = () => {
  if (!isWeb || typeof document === 'undefined') return;

  const existingStyle = document.getElementById('mobile-web-overrides');
  if (existingStyle) return;

  const css = `
    /* Improve touch targets on mobile web */
    @media (hover: none) and (pointer: coarse) {
      button, a, [role="button"] {
        min-height: 44px;
        min-width: 44px;
      }
    }
    
    /* Smooth scrolling on mobile */
    html {
      scroll-behavior: smooth;
      -webkit-text-size-adjust: 100%;
    }
    
    /* Remove blue highlight on tap (mobile web) */
    * {
      -webkit-tap-highlight-color: transparent;
    }
    
    /* Better scrollbar appearance */
    ::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(126, 200, 184, 0.3);
      border-radius: 3px;
    }
    
    /* Safe area padding for mobile browsers with notches */
    @supports(padding: max(0px)) {
      body {
        padding-left: env(safe-area-inset-left);
        padding-right: env(safe-area-inset-right);
      }
    }
    
    /* Prevent horizontal scrolling on small screens */
    body {
      overflow-x: hidden;
      max-width: 100%;
    }
  `;

  const styleElement = document.createElement('style');
  styleElement.id = 'mobile-web-overrides';
  styleElement.textContent = css;
  document.head.appendChild(styleElement);
};