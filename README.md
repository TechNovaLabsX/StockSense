# StockSense

## Live app and project guide

- [Open the published Vercel app](https://stocksense-six-mu.vercel.app/)
- [Download the Word project report](./docs/project-report.docx?raw=true)


Developed by Mr E HEMANATHAN

Track synthetic small-retail stock and review suggested reorder quantities.

## Quick start

Run `python -m http.server 8000` from the project directory, then open `http://localhost:8000`. The app is static and makes no requests to external services.

## Features

- Find stock by item or SKU and filter by category or low-stock status.
- Change a sample count with bounded, whole-unit validation.
- Review each low item’s reorder amount and download the currently visible rows.

## Try the sample

Select **At or below minimum** to see three fixture items. Change SKU `HT-01` from 6 to 11: it is no longer low and disappears from the filtered list. Reset filters without losing the tab edit; reload to restore the starting fixture.

## Data and limits

All inventory is synthetic and starts from `script.js`. A reorder is suggested only at or below its minimum; amount is target minus count, never below zero. No real inventory, suppliers, orders, saving, or account sync. Counts are stored in memory only.

## Files

- `index.html`: accessible controls, summary, chart and table structure.
- `style.css`: responsive visual design.
- `script.js`: embedded fixture, calculations and local CSV export.
- `test_app.py`: independent Chromium test for the main workflow, known results, an actual CSV download and network isolation, at phone and desktop widths.

## Run the tests

Install Playwright for Python and a Chromium browser (`python -m pip install playwright`, then `python -m playwright install chromium`). Run `python test_app.py`. An existing Chromium can be selected with the `CHROMIUM_EXECUTABLE` environment variable.
