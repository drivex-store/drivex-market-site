"use client";

import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ScrollLockProvider } from "@/providers/ScrollLockProvider";
import { AnimationProvider } from "@/providers/AnimationProvider";
import { UserProvider } from "@/providers/UserProvider";
import { NotificationProvider } from "@/providers/NotificationProvider";
import { CategoryProvider } from "@/providers/CategoryProvider";
import { ListSizeProvider } from "@/providers/ListSizeProvider";
import { CookieConsentProvider } from "@/providers/CookieConsentProvider";
import PageReady from "@/components/animations/PageReady";
// Component order follows the 2026-11-28 HTML RSC tree.
// Four unnamed modules (543860, 830380, 791141, 809335) have intentionally
// NOT been guessed. This file is an architectural scaffold, not an original.
export default function Providers({ children }) {
  return (
    <ThemeProvider>
      <ScrollLockProvider>
        <AnimationProvider>
          <UserProvider initialUser={null} initialProfile={null}>
            <NotificationProvider>
              <CategoryProvider>
                <ListSizeProvider>
                 <PageReady />
                  {children}
                  {/* RSC sibling of route content within ListSizeProvider */}
                  <CookieConsentProvider />
                </ListSizeProvider>
              </CategoryProvider>
            </NotificationProvider>
          </UserProvider>
        </AnimationProvider>
      </ScrollLockProvider>
    </ThemeProvider>
  );
}
