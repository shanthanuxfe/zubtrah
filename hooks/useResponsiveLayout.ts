import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions, type ViewStyle } from 'react-native';

export const BREAKPOINTS = {
  tablet: 768,
  laptop: 1024,
  desktop: 1280,
} as const;

const SIDEBAR_WIDTH = 240;

/**
 * Detect mobile layout based on viewport width and actual device characteristics.
 * On web, uses CSS media query detection for mobile devices to avoid SSR issues.
 * On native platforms, always returns true.
 */
function useIsMobileLayout() {
  const { width } = useWindowDimensions();
  
  // On native platforms, always use mobile layout
  if (Platform.OS !== 'web') {
    return true;
  }
  
  // For SSR/static export: use media query detection to detect actual mobile devices
  // This prevents layout shift when a desktop browser loads mobile layout initially
  if (typeof window !== 'undefined') {
    // Check for mobile device characteristics (hover: none + pointer: coarse)
    const isMobileDevice = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches;
    // Or check if viewport width is below tablet breakpoint
    const isNarrowViewport = width < BREAKPOINTS.tablet;
    
    // Mobile layout if: actual mobile device OR narrow viewport on web
    // This ensures mobile layout on phones, and proper responsive layout on tablets+
    return isMobileDevice || isNarrowViewport;
  }
  
  // During SSR (no window object), default to mobile layout for static export safety
  // This will be corrected on client-side after hydration
  return true;
}

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();
  const isMobile = useIsMobileLayout();
  
  // isDesktopWeb: Any web with width >= tablet (includes tablet, laptop, desktop)
  // This is used to distinguish "mobile layout" vs "desktop/tablet/laptop layout"
  const isDesktopWeb = Platform.OS === 'web' && width >= BREAKPOINTS.tablet && !isMobile;
  const isTablet = Platform.OS === 'web' && width >= BREAKPOINTS.tablet && width < BREAKPOINTS.laptop;
  const isLaptop = Platform.OS === 'web' && width >= BREAKPOINTS.laptop && width < BREAKPOINTS.desktop;
  const isDesktop = Platform.OS === 'web' && width >= BREAKPOINTS.desktop;
  
  // Show sidebar only on desktop (>= 1280px) and NOT on mobile devices
  const showSidebar = isDesktop && !isMobile;
  
  // isLaptopLayout: For laptop-sized screens with grid layout (1024-1280px)
  // Only true for actual non-mobile devices at laptop width
  const isLaptopLayout = isLaptop && !isMobile;

  const contentMaxWidth = isDesktop ? 1200 : isLaptop ? 960 : isTablet ? 720 : undefined;
  const horizontalPadding = isDesktop ? 40 : isLaptop ? 32 : isTablet ? 28 : undefined;

  return {
    width,
    isMobile,
    isDesktopWeb,
    isTablet,
    isLaptop,
    isLaptopLayout,
    isDesktop,
    showSidebar,
    sidebarWidth: SIDEBAR_WIDTH,
    contentMaxWidth,
    horizontalPadding,
  };
}

/** Full-width page shell for screens that aren't a single ScrollView. */
export function usePageWrapperStyle(): ViewStyle {
  const { isDesktop, contentMaxWidth, horizontalPadding, showSidebar } = useResponsiveLayout();

  if (!isDesktop) {
    return { flex: 1 };
  }

  return {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    ...(contentMaxWidth ? { maxWidth: contentMaxWidth } : {}),
    ...(horizontalPadding != null ? { paddingHorizontal: horizontalPadding } : {}),
  };
}

/** Applies centered max-width containers on desktop web only; mobile styles pass through unchanged. */
export function usePageContentStyle(baseStyle?: ViewStyle): ViewStyle {
  const { isDesktop, contentMaxWidth, showSidebar, horizontalPadding } = useResponsiveLayout();

  if (!isDesktop) {
    return baseStyle ?? {};
  }

  return {
    ...baseStyle,
    width: '100%',
    alignSelf: 'center',
    ...(contentMaxWidth ? { maxWidth: contentMaxWidth } : {}),
    ...(horizontalPadding != null
      ? { paddingHorizontal: horizontalPadding }
      : {}),
    ...(showSidebar && baseStyle?.paddingBottom === 100
      ? { paddingBottom: 48 }
      : showSidebar && baseStyle?.paddingBottom == null
        ? { paddingBottom: 48 }
        : {}),
  };
}