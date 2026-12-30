# Building obsQre

The root folder is loadable as a Manifest V3 extension. The release package contains only the runtime files listed in `build.py`.

To make a compact build, install Python 3.10+ and Node.js with npm, then run these commands from the repository root.

```sh
npm install --no-save --package-lock=false terser@5.51.4
python build.py
```

The script writes `dist/obsQre-2.6.zip`. The distributed asset uses Zopfli compression. This local build uses standard Deflate, so the ZIP size and checksum can differ even when its extracted files match.

## Manual check

Open two tabs on the same host and a third on another host. Activate the moon in the first tab. Check that the first two change, the third stays unchanged and the setting survives a reload. Turn it off and check the original colors return.

The initial checks used Chromium with simulated extension APIs. Verify the unpacked extension in the intended browser before publishing a new release.
