# Battle Pups

A low-light holdover reference for game ballistics. A static site: no build step or dependencies.

## Run locally

Run `python3 -m http.server` in this directory and open `http://localhost:8000`. The data is fetched as JSON, so opening `index.html` directly may not work.

## Data

Edit `data/ballistics.json` to change the readings or add guns. Each gun needs a unique key, `meta.mil_to_moa`, `meta.zero_bias_offsets_mil`, and `ballistics` rows with `distance_m`, `drop_100m_zero_mil`, and `active_zero_m`. Fixed-zero choices come from the bias keys and require a matching distance in the ballistics table.

The holdover is `drop at distance - drop at selected zero + bias at selected zero`, in mils. The default automatic setting uses each row's `active_zero_m`; the fixed-zero setting uses the selected zero for every row. MOA converts the adjusted mil value using `mil_to_moa`. A negative holdover means hold below the aim point. Values are rounded for display.

The optional 6–10× reticle readings are the supplied values for a **100 m zero**, not adjusted for the selected zero. They are only shown when that fixed zero is selected. Negative marks indicate positions above the graduated reference; values beyond the maximum mark are flagged.

Selected rows are saved in the browser, separately for each gun. Data and readings are game-specific and depend on the accuracy of the supplied measurements.

## GitHub Pages

In repository Settings → Pages, select **Deploy from a branch**, then choose the `main` branch and `/ (root)`. Once enabled, changes pushed to `main` deploy automatically.
