"use client";

import { DirectionProvider as RadixDirectionProvider } from "@radix-ui/react-direction";

export function DirectionProvider({ dir, children }) {
  return (
    <RadixDirectionProvider dir={dir}>
      {children}
    </RadixDirectionProvider>
  );
}
