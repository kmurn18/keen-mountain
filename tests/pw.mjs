import { createRequire } from 'module'; export const { chromium } = createRequire(import.meta.url)('playwright');
