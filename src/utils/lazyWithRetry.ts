import React, { ComponentType, lazy } from 'react';

export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  fallbackComponent?: T
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch {
      try {
        await new Promise((resolve) => setTimeout(resolve, 250));
        return await importer();
      } catch (err) {
        if (fallbackComponent) {
          return { default: fallbackComponent };
        }
        throw err;
      }
    }
  });
}

export const NullFallbackComponent: React.FC = () => null;
