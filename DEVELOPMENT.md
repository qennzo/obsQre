# Building obsQre

The root folder is loadable as a Manifest V3 extension. The release package contains only the runtime files listed in `build.py`.

To make a compact build, install Python 3.10+ and Node.js with npm, then run these commands from the repository root.

```sh
npm install --no-save --package-lock=false terser@5.51.4
python build.py
```

The script writes `dist/obsQre-2.9.1.zip`. The distributed asset uses Zopfli compression. This local build uses standard Deflate, so the ZIP size and checksum can differ even when its extracted files match.

## Manual check

Open two tabs on the same host and a third on another host. Verify dark mode starts automatically. Click the moon in the first tab. Both tabs on that hostname should return to their original appearance, including after reload. The third should remain dark. Click again to remove the exception. Test a legacy enabled entry as well.

Check a cross-origin frame, a nested frame, an open shadow root and a search field. Toggle twice and verify that the original styles return. Check hover and keyboard focus on transparent buttons, including CSS transitions. Hover a card away from its arrow. Verify the circle stays visible and returns to its resting shade after the transition. Check progress indicators and coupon badges on a dark background.

Test a page with data-theme="light" and a matching dark theme. Check that activation uses the native palette and restores the original attribute when disabled. Compare padded image corners before and after hover. Check the dimmed moon on restricted pages.

Test YouTube with html[dark] present at load and added later. Check that the selected filter, search controls and sidebar retain their native colors, including after navigation. Toggle the extension off and confirm later theme changes do not activate it.

The initial checks used Chromium with simulated extension APIs. Verify the unpacked extension in the intended browser before publishing a new release.
