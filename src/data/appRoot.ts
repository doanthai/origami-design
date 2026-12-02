import { createContext, useContext, type RefObject } from 'react';

/** The `.app` element: screens portal coach tours / full-bleed overlays into it so they cover the whole app. */
export const AppRootCtx = createContext<RefObject<HTMLDivElement> | null>(null);
export const useAppRoot = () => useContext(AppRootCtx);
