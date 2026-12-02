# Colour Treatment

Turn black-and-white illustrations into colour-treated editorial artwork, right in the browser. Upload an image, pick a colour, export a PNG. Grain, stippling and transparency are preserved. Nothing is uploaded anywhere: all processing happens locally.

**Live tool:** `https://YOUR-USERNAME.github.io/colour-treatment/`

## How the treatment works

Three layers, calculated per pixel with standard blend-mode maths (the same composition you would build in Figma):

| Layer | Content | Blend mode | Opacity |
| --- | --- | --- | --- |
| Top | Duplicate of the B&W image | Luminosity | 20% |
| Middle | Solid colour (default `#A3EB76`), clipped to the image alpha | Color Dodge | 100% |
| Bottom | Original B&W image | Normal | 100% |

Exposure, Contrast, Highlights and Shadows are applied to the B&W image first, so the bottom layer and the Luminosity duplicate always match. Transparent pixels are never coloured, so there are no halos.

## Using the web tool

1. Drop in a PNG, JPEG or WebP, or click **Upload**.
2. Change the colour with the picker or the HEX field.
3. Optionally adjust Exposure, Contrast, Highlights, Shadows and Luminosity opacity.
4. Use **Split** to compare before and after, then **Export PNG**.

Export is lossless, at the original resolution, with transparency kept.

## Figma plugin

The `figma-plugin/` folder is the same engine as a Figma plugin.

1. Download this repo.
2. In the Figma desktop app: Plugins, Development, Import plugin from manifest, then choose `figma-plugin/manifest.json`.
3. Select a layer and run **Colour Treatment**.

Image fills are read at original resolution and written back as a new copy beside the layer (or replace the fill). Figma limits images to 4096px, so larger images are scaled down on apply.

To publish it privately to a team, create a plugin in Figma to get an ID and replace `REPLACE_WITH_ID_FROM_FIGMA` in the manifest.

## Run locally

No build step. Open `index.html` in a browser.

## Licence

MIT
