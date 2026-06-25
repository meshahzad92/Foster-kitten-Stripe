#!/usr/bin/env node

/**
 * Simple script to copy the existing icon to all required sizes
 * In production, you should properly resize these icons
 */

const fs = require('fs');
const path = require('path');

const sourceIcon = path.join(__dirname, '../public/icons/icon-192x192.png');
const sizes = [72, 96, 128, 144, 152, 167, 180, 384, 512];

// Check if source exists
if (!fs.existsSync(sourceIcon)) {
  console.error('Source icon not found at:', sourceIcon);
  console.error('Please ensure you have icon-192x192.png in public/icons/');
  process.exit(1);
}

// Create temporary copies (in production, use proper image resizing)
sizes.forEach(size => {
  const targetPath = path.join(__dirname, `../public/icons/icon-${size}x${size}.png`);
  if (!fs.existsSync(targetPath)) {
    console.log(`Creating placeholder for icon-${size}x${size}.png`);
    fs.copyFileSync(sourceIcon, targetPath);
  }
});

console.log('\n⚠️  Note: These are placeholder icons!');
console.log('For production, properly resize your icons using:');
console.log('- ImageMagick: convert icon-192x192.png -resize 72x72 icon-72x72.png');
console.log('- Online tool: https://www.pwabuilder.com/imageGenerator');
console.log('\n✅ Placeholder icons created successfully!');