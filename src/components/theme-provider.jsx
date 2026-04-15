"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
// التحديث
export function ThemeProvider({ children, ...props }) {
  return (
<NextThemesProvider
  {...props}
  attribute="class"
  defaultTheme="light"
  enableSystem={false}
  storageKey="makkiyoon-theme"
>
  {children}
</NextThemesProvider>
  );
}


