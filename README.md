# Battle Pups

A low-light holdover reference for game ballistics. A static site: no build step or dependencies.

## Run locally

Run `python3 -m http.server` in this directory and open `http://localhost:8000`. The data is fetched as JSON, so opening `index.html` directly may not work.

## Data

Edit `data/ballistics.json` to change the readings or add guns. Each gun needs a unique key, `meta.mil_to_moa`, `meta.zero_bias_offsets_mil`, and `ballistics` rows with `distance_m` and `drop_100m_zero_mil`. Available zeros come from the bias keys and require matching distances in the ballistics table.

The raw column shows the uncorrected 100 m zero drop. Two correction columns show `drop at distance - drop at zero + bias at zero`, for the nearest available zero at or below the distance and the next zero above it. At exact zero distances, the lower column uses that zero (and includes its bias). An unavailable zero displays `N/A`; the site does not extrapolate. MOA converts all mil values using `mil_to_moa`. Up arrows mean hold over, down arrows mean hold under, and a dash means no correction at the displayed precision. Colours link corrections to the corresponding hundred-metre range band; alternating row shading aids scanning.

The optional 6–10× reticle readings are the supplied values for a **100 m zero**, independent of the two correction columns. Negative marks indicate positions above the graduated reference; values beyond the maximum mark are flagged.

The MK22 raw values are transcribed from the supplied 100–1000 m range card in 25 m steps, with the supplied per-zero mil biases stored separately. Both rifles use the same correction formula.

Selected rows are saved in the browser, separately for each gun. **Clear all pins** at the top clears every gun's saved pins. Rows are 32 px tall (40 px at whole hundreds) for a more readable range card, roughly twice the previous vertical spacing. Data and readings are game-specific and depend on the accuracy of the supplied measurements.

## GitHub Pages

In repository Settings → Pages, select **Deploy from a branch**, then choose the `main` branch and `/ (root)`. Once enabled, changes pushed to `main` deploy automatically.
