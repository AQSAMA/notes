# Asset Requirements

This directory should contain the following image assets for the Expo app:

## Required Files

1. **icon.png** (1024x1024)
   - Main app icon
   - Used for iOS and Android app stores

2. **splash.png** (1284x2778)
   - Splash screen image
   - Displayed while app loads

3. **adaptive-icon.png** (1024x1024)
   - Android adaptive icon foreground
   - Should have transparent background

4. **favicon.png** (48x48)
   - Web favicon
   - Used when running in browser

## Creating Placeholder Assets

You can create simple placeholder assets using any image editor or use the following command with ImageMagick:

```bash
# Create a simple 1024x1024 icon (requires ImageMagick)
convert -size 1024x1024 xc:#3B82F6 -fill white -gravity center -pointsize 400 -annotate 0 "N" icon.png
convert -size 1024x1024 xc:#3B82F6 -fill white -gravity center -pointsize 400 -annotate 0 "N" adaptive-icon.png

# Create splash screen
convert -size 1284x2778 xc:#000000 -fill white -gravity center -pointsize 200 -annotate 0 "Notes" splash.png

# Create favicon
convert -size 48x48 xc:#3B82F6 -fill white -gravity center -pointsize 24 -annotate 0 "N" favicon.png
```

## Notes

- All images should be PNG format
- The icon should not have transparency (for iOS)
- The adaptive icon should have a safe zone (the center 66% will always be visible)
- For production, replace these with properly designed assets