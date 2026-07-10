import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions, type ViewStyle } from 'react-native';

export const BREAKPOINTS = {
  tablet: 768,
  laptop: 1024,
  desktop: 1280,
} as const;

const SIDEBAR_WIDTH = 240;

/** Detect mobile layout based on viewport width (SSR-safe via useEffect). */
// MVP: Always return true to force mobile layout on all platforms
function useIsMobileLayout() {
  return true;
}

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();
  const isMobile = useIsMobileLayout();
  const isDesktopWeb = false; // Always false for MVP - force mobile layout on all platforms
  const isTablet = false; // Always false for MVP - force mobile layout on all platforms
  const isLaptop = false; // Always false for MVP - force mobile layout on all platforms
  const isDesktop = false; // Always false for MVP - force mobile layout on all platforms
  const showSidebar = false; // Always false for MVP - force mobile layout on all platforms

  const contentMaxWidth = isDesktop ? 1200 : isLaptop ? 960 : isTablet ? 720 : undefined;
  const horizontalPadding = isDesktop ? 40 : isLaptop ? 32 : isTablet ? 28 : undefined;

  return {
    width,
    isMobile,
    isDesktopWeb,
    isTablet,
    isLaptop,
    isDesktop,
    showSidebar,
    sidebarWidth: SIDEBAR_WIDTH,
    contentMaxWidth,
    horizontalPadding,
  };
}

/** Full-width page shell for screens that aren't a single ScrollView. */
export function usePageWrapperStyle(): ViewStyle {
  const { isDesktopWeb, contentMaxWidth, horizontalPadding } = useResponsiveLayout();

  if (!isDesktopWeb) {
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
  const { isDesktopWeb, contentMaxWidth, showSidebar, horizontalPadding } = useResponsiveLayout();

  if (!isDesktopWeb) {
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