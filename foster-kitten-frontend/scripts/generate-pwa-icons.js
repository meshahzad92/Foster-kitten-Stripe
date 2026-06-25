#!/usr/bin/env node

import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ICON_SIZES = [
  72, 96, 128, 144, 152, 192, 384, 512
];

const APPLE_SPLASH_SIZES = [
  { width: 640, height: 1136, name: 'apple-splash-640-1136' },
  { width: 750, height: 1334, name: 'apple-splash-750-1334' },
  { width: 828, height: 1792, name: 'apple-splash-828-1792' },
  { width: 1125, height: 2436, name: 'apple-splash-1125-2436' },
  { width: 1242, height: 2208, name: 'apple-splash-1242-2208' },
  { width: 1242, height: 2688, name: 'apple-splash-1242-2688' },
  { width: 1536, height: 2048, name: 'apple-splash-1536-2048' },
  { width: 1668, height: 2224, name: 'apple-splash-1668-2224' },
  { width: 1668, height: 2388, name: 'apple-splash-1668-2388' },
  { width: 2048, height: 2732, name: 'apple-splash-2048-2732' }
];

async function generateIcons() {
  const sourceIcon = path.join(__dirname, '../public/icons/icon-192x192.png');
  const iconsDir = path.join(__dirname, '../public/icons');
  
  // Ensure icons directory exists
  await fs.mkdir(iconsDir, { recursive: true });
  
  console.log('Generating PWA icons...');
  
  // Generate standard icons
  for (const size of ICON_SIZES) {
    // Skip if it's the source size to avoid overwriting
    if (size === 192) {
      console.log(`✓ Using existing ${size}x${size} icon`);
      continue;
    }
    
    const outputPath = path.join(iconsDir, `icon-${size}x${size}.png`);
    
    await sharp(sourceIcon)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .png()
      .toFile(outputPath);
    
    console.log(`✓ Generated ${size}x${size} icon`);
  }
  
  // Generate maskable icon (with padding)
  const maskableSize = 512;
  const maskablePath = path.join(iconsDir, 'icon-maskable.png');
  
  await sharp(sourceIcon)
    .resize(Math.round(maskableSize * 0.8), Math.round(maskableSize * 0.8), {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 0 }
    })
    .extend({
      top: Math.round(maskableSize * 0.1),
      bottom: Math.round(maskableSize * 0.1),
      left: Math.round(maskableSize * 0.1),
      right: Math.round(maskableSize * 0.1),
      background: { r: 139, g: 92, b: 246, alpha: 1 } // Purple background
    })
    .png()
    .toFile(maskablePath);
  
  console.log('✓ Generated maskable icon');
  
  // Generate Apple touch icon
  const appleTouchPath = path.join(iconsDir, 'apple-touch-icon.png');
  await sharp(sourceIcon)
    .resize(180, 180)
    .png()
    .toFile(appleTouchPath);
  
  console.log('✓ Generated Apple touch icon');
  
  // Generate favicon
  const faviconPath = path.join(__dirname, '../public/favicon.ico');
  await sharp(sourceIcon)
    .resize(32, 32)
    .toFile(faviconPath);
  
  console.log('✓ Generated favicon');
  
  console.log('\nGenerating Apple splash screens...');
  
  // Generate Apple splash screens
  for (const splash of APPLE_SPLASH_SIZES) {
    const outputPath = path.join(iconsDir, `${splash.name}.png`);
    
    // Create splash screen with purple background and centered logo
    const logoSize = Math.min(splash.width, splash.height) * 0.3;
    
    // First resize the logo
    const logoBuffer = await sharp(sourceIcon)
      .resize(Math.round(logoSize), Math.round(logoSize), {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .toBuffer();
    
    // Then create the splash screen
    await sharp({
      create: {
        width: splash.width,
        height: splash.height,
        channels: 4,
        background: { r: 139, g: 92, b: 246, alpha: 1 }
      }
    })
    .composite([{
      input: logoBuffer,
      top: Math.round((splash.height - logoSize) / 2),
      left: Math.round((splash.width - logoSize) / 2)
    }])
    .png()
    .toFile(outputPath);
    
    console.log(`✓ Generated ${splash.name}`);
  }
  
  console.log('\n✅ All icons generated successfully!');
}

generateIcons().catch(console.error);