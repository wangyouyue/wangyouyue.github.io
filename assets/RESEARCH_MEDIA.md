# Research media

## TPHT poster and video

- Creator: Chongzhi Yin.
- Source: *TPHT diagnostic visualisation of selected super-droplet histories in a DYCOMS-II RF02 stratocumulus simulation*.
- Record and citation: https://doi.org/10.5281/zenodo.20658816
- Source video: https://zenodo.org/records/20658816/files/tpht_predecessor_final10_07_3d_no_subsample_alpha0025_qr045_0-4200s.mp4?download=1
- License: Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/.
- `tpht-poster.jpg` is a frame extracted at video time 46 s, displaying simulation time 61.3 min. The full frame was resized from 2560 × 1536 to 1280 × 768 and encoded as JPEG. No plotted data or labels were altered.
- Source-file MD5 verified against Zenodo: `f263f8f039328542a065a68460ac959b`.
- The source MP4 contains one H.264 video stream, 2560 × 1536 pixels at 8 fps, lasting 52.625 s. No audio stream is present.

The diagnostic shows three selected target histories alongside Eulerian cloud-water and rain-water fields. It illustrates the reconstruction workflow; it is not a causal analysis of particle formation.

## Interactive explorer

- Warm case: `tpht/warm.mp4` is the unchanged video above. The chart series correspond to the three histories in [Yin, Shima and Lu (2026), Fig. 5](https://gmd.copernicus.org/articles/19/9993/2026/#Ch1.F5). The derived traces use the 421 saved times from 0 to 4200 s at 10 s spacing. The plotted targets are 02008800 (a), 00803600 (b) and 03182000 (c). Changing targets does not change the video, which shows all three. The 38, 20 and 18 records refer to the respective selected chains.
- Mixed-phase case: [Chongzhi Yin, cold TPHT reference outputs](https://drive.google.com/drive/folders/1WosdVnEx8vFrgwaVpu02dbsFJZV-sc67). The target is dm 168 / sd 658038. `tpht/cold.mp4` has 13 frames at 2 fps with a 300 s simulation interval, 0–3600 s. `tpht/atlas.png` and `tpht/partners.png` are the original diagnostics of that target. This case is separate from the published stratocumulus example. The simulated large-ice target is a proxy, not an observed hailstone.
- `tpht/series.js` is a reduced display series, not full model output. Each sample stores height (nearest metre), radius (µm, liquid rounded to 0.1 and ice to 1), phase (1 liquid, 10 ice), and cumulative counts of coalescence, riming and aggregation records through that time. Ice radius is volume-equivalent; the ice readout is converted to mm. Do not use rounded values to infer exact threshold or transition times.
- Each event button reports the increment over the corresponding five-minute interval (start, end]. In the cold case these are 213, 279 and 930 direct records respectively over the entire hour. The one-generation Sankey weights represented binary collisions, not record counts, particles with known identity or transferred mass. Most direct partner IDs are unavailable. Neither display proves recursive lineage closure.

## Teaching reference

- Official event: https://scale-sdm.github.io/2026/
- Program: https://scale-sdm.github.io/2026/#program
- Public program data: https://scale-sdm.github.io/2026/data/site.js
- The program identifies Chongzhi Yin as lecturer for the SCALE-SDM wiki session and Two-Pass Hybrid Tracking on 26 October 2026.
- No public slide, PDF or recording URL is supplied for these sessions in the program data inspected on 9 December 2026. Link to the event/program, without labelling it as a direct lecture-material download.
