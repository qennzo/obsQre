# <img src="on48.png" width="32" alt=""> obsQre

**Ultralight dark mode for Chromium browsers, by Qennzo.**

Dark mode starts automatically on supported websites. Click the moon to keep a site in its original colors. obsQre remembers that choice across visits and tabs.

**v2.9.1** · **5,754 bytes zipped** · Manifest V3 · No account required

[Download a release](https://github.com/qennzo/obsQre/releases/latest) · [Install](#installation) · [Browser guide](#browser-guide) · [Troubleshooting](#troubleshooting) · [Privacy](PRIVACY.md)

## See the difference

| Original page | With obsQre |
| :---: | :---: |
| [![Light storefront with a lavender mountain banner, three watches, prices, a cart and a green shipping bar](docs/day.png)](docs/day.png) | [![Dark storefront with light text, a shaded gradient, dark favorite buttons and the same three watch colors](docs/night.png)](docs/night.png) |

Select either screenshot to inspect it at full size. Both show the same local storefront in Chromium, rendered with the obsQre 2.9.1 content script and simulated extension controls.

- **Banner and navigation** — The pale side of the gradient darkens behind the headline. The mountain illustration keeps its colors. The catalog link stays blue while the navigation labels turn light.
- **Product cards** — Compare the pine, sandstone and midnight watch faces. The product images keep their rounded corners, and the heart buttons gain dark backgrounds.
- **Prices and status** — The sale price and crossed-out price remain distinct. The discount, cart count and shipping progress bar keep their accent colors.

## Installation

1. Download the **obsQre ZIP** under **Assets** on the [Releases page](https://github.com/qennzo/obsQre/releases). For version 2.9.1, choose `obsQre-2.9.1.zip`. GitHub also offers source archives for developers.
2. Extract the ZIP into a permanent folder. The installable package contains `manifest.json`, `l.js` and `on48.png`. Keep the folder in place while the extension is installed.
3. Open your browser's extension manager using the [browser guide](#browser-guide). Paste the address into the browser's address bar.
4. Enable **Developer mode**, choose **Load unpacked** and select the folder that directly contains `manifest.json`. In Spanish, look for **Modo de desarrollador** and **Cargar descomprimida** or **Cargar extensión sin empaquetar**.
5. Open the extensions menu and pin obsQre if your browser offers pinning. Reload any tabs that were already open.
6. Visit an ordinary HTTPS page with a light background. The moon should turn yellow. Click it twice to check that the original appearance returns and dark mode switches back on.

### Browser guide

Use a current desktop browser that supports Chromium Manifest V3 extensions, extension service workers and loading unpacked folders. The same ZIP works across compatible browsers on Windows, macOS, Linux and ChromeOS where the browser and device policy allow it.

| Browser | Extension manager | Where to look |
| --- | --- | --- |
| Google Chrome | `chrome://extensions/` | Extensions → Manage extensions |
| Chromium and ungoogled-chromium | `chrome://extensions/` | Extensions or More tools → Extensions |
| Microsoft Edge | `edge://extensions/` | Extensions → Manage extensions. Developer mode is usually in the sidebar. |
| Brave | `brave://extensions/` | Menu → Extensions |
| Vivaldi | `vivaldi://extensions/` | Tools → Extensions |
| Opera and Opera GX | `opera://extensions/` | Extensions → Extensions. Look for **Load unpacked** after enabling Developer mode. |
| Arc for desktop | `chrome://extensions/` | Open the address in a new tab or use Manage Extensions if available. |
| Other Chromium browsers | Try `chrome://extensions/` | Use the browser's own **Extensions** or **Manage extensions** page if the address redirects. |

**Browser missing from the table?** Check whether the extension manager offers **Developer mode → Load unpacked** and accepts a Manifest V3 folder. If it does, follow the same steps above. Browser forks can change these controls or disable APIs. This table is an installation guide, and individual builds have not all been tested.

Firefox and Safari require separate builds. Mobile browsers and browsers that accept only store installations are outside this guide. A managed work or school device may prevent local installation.

## Using the moon

| Moon | Meaning | What a click does |
| --- | --- | --- |
| Yellow | Enabled for this site. A native dark theme may already be doing the work. | Restore the site's appearance and save an exception. |
| Blue-gray | Disabled for this hostname. | Remove the exception and enable dark mode again. |
| Dim gray | The page is still loading or the browser prevents access. | Wait for loading to finish. Restricted pages remain unavailable. |

**Example** — Turn obsQre off at `shop.example.com/products` and the checkout at `shop.example.com/cart` also uses the original appearance. Other open tabs on that hostname update together. The separate hostname `help.example.com` keeps its own setting.

Turning obsQre off lets the site choose its own colors. A site with its own dark theme can therefore stay dark. To pause obsQre everywhere, disable it in the extension manager.

## How dark mode works

1. **Check the site's theme.** obsQre checks background and text colors and recognizes several native theme signals. On YouTube, it watches for the native dark theme even after the page loads. On Wikipedia, it uses the site's night theme when available.
2. **Try a native switch.** On compatible sites, obsQre checks common theme classes, attributes and CSS `light-dark()`. It verifies the resulting palette and undoes unsuccessful switches. It does not click account settings.
3. **Adapt the page when needed.** The fallback adjusts light backgrounds, gradients, text, search placeholders and interactive controls. It checks which links were blue and looks for dark monochrome logos that need more contrast.
4. **Follow page changes.** The fallback processes newly inserted content, accessible embedded frames and open shadow roots. Embedded pages use the outer site's preference when available.

Detection is heuristic. Closed shadow roots, protected frames, some image-based text and components that load their theme later can keep unexpected colors. A site may also require a signed-in preference or a browser setting to use its own dark theme.

## Updates and removal

**Update manually** — Extract the new release into the same folder, replacing the old extension files. Open the extension manager, click **Reload** on the obsQre card and refresh open tabs. Keeping the same folder and browser profile helps preserve site exceptions. Unpacked installations do not automatically install new GitHub releases.

**Upgrading from 2.8 or earlier** — Starting with 2.9, supported sites use dark mode by default. Previous versions only recorded enabled sites. Click the moon once on any site you want to exclude.

**Remove** — Choose **Remove** in the extension manager. This clears the extension's local preferences. You can then delete the extracted folder.

## Permissions and privacy

| Access | Why obsQre uses it |
| --- | --- |
| `activeTab` | Read the current tab's URL when you click the moon to identify the hostname. |
| `storage` | Save site exceptions locally in your browser profile. |
| HTTP and HTTPS pages, including eligible frames | Read page styles and apply dark mode automatically without requiring a click on each visit. |

The browser may report broad website access because the content script runs on supported sites. obsQre has no analytics service. Logo detection may request an image again from its original host, which can see that request. See the [privacy details](PRIVACY.md).

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The browser cannot find the manifest. | Extract the ZIP first. Open the selected folder and check that `manifest.json` is directly inside it. |
| **Load unpacked** is missing. | Enable Developer mode in the extension manager. Check whether your browser build or administrator permits local extensions. |
| The moon stays dim. | Try a regular HTTPS tab. Internal settings, new-tab pages, extension stores and some built-in viewers restrict scripts. Local `file://` pages are outside the extension's URL matches. |
| The moon is yellow but the page looks unchanged. | The site may already be dark. Check the extension's site-access settings and reload the tab after installation or an update. |
| Colors look wrong or two themes overlap. | Pause other dark-mode extensions and browser-level forced darkening, then reload. Use the moon to exclude the affected hostname if needed. |
| An update seems to have disappeared. | Confirm the loaded folder still exists, reload the extension card and refresh the page. |

### Report a website issue

[Open an issue](https://github.com/qennzo/obsQre/issues) with your browser and version, operating system, obsQre version, a public URL and steps to reproduce the problem. Include whether the site's native dark theme was active. A pair of screenshots with the moon on and off helps isolate the change. Remove personal data, private URLs and tokens first.

## Development

The repository root can be loaded directly as an unpacked extension. The release builder packages only the three runtime files. Documentation and screenshots stay out of the installable ZIP.

[Build and test](DEVELOPMENT.md) · [Version history](CHANGELOG.md) · [Release notes and checksum](RELEASE.md)
