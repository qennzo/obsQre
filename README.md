# <img src="on48.png" width="32" alt=""> obsQre

**Ultralight dark mode extension by Qennzo.**

Manifest V3 · Vivaldi and Chromium · v2.9.1 · 5,754 bytes zipped

Dark mode is on by default for supported websites. Click the moon to restore a site's original appearance. obsQre remembers the exception across visits and tabs on that hostname.

<img src="docs/day.png" width="46%" alt="Sample article before activation"> <img src="docs/night.png" width="46%" alt="The same article in dark mode">

*The same local test article before and after activation.*

## Using obsQre

- A dim gray moon means the page is unavailable or still loading. A blue-gray moon means the site keeps its original appearance. A yellow moon means dark mode is on.
- Click again to remove the exception and turn dark mode back on. Subdomains have separate settings.
- obsQre leaves detected dark pages alone and tries supported native themes first, including Wikipedia, common theme attributes, classes and CSS light-dark(). If detection fails, it applies its own dark colors. Some sites require account settings or browser preferences that obsQre does not change.
- When YouTube signals native dark mode, the moon stays yellow and obsQre leaves the page colors alone.
- The extension looks for dark monochrome logos and keeps links blue when their original color is blue.
- Embedded frames follow the top-level site's preference where Chromium permits access. The extension also styles open shadow roots and search placeholders.
- Progress indicators, badges and colorful controls retain more of their original colors.

Closed shadow roots, components attached after scanning and restricted frames may keep their original styles. Some sites restrict logo analysis.

## Install in Vivaldi

1. Open **Releases** on this repository and download `obsQre-2.9.1.zip`. Extract it to a permanent folder.
2. Go to `vivaldi://extensions/` or `chrome://extensions/` and enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Pin obsQre to the toolbar and reload any open pages you want to test.

For a manual update, replace the files in the same folder and click **Reload** on the extension card. You can also load the repository root directly to test the readable source.

## Permissions

| Access | Purpose |
| --- | --- |
| `activeTab` | Read the current tab URL when you click the moon. |
| `storage` | Remember hostnames where you turned dark mode off. |
| HTTP and HTTPS content script | Check the saved choice on navigation and apply styles on enabled pages. |

[Privacy](PRIVACY.md) · [Version history](CHANGELOG.md) · [Build and test](DEVELOPMENT.md)

## Reporting a problem

Include the browser version, extension version, steps to reproduce and what you expected. Remove account details, private URLs and tokens before sharing screenshots or logs.

Created by **Qennzo**.
