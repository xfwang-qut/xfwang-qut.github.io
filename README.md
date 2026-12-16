# Xingfa Wang

[Academic homepage](https://xfwang-qut.github.io/) · Underwater computer vision at Qingdao University of Technology.

The site runs on GitHub Pages. Open `index.html` or serve this directory through any static web server. No package installation or build step is required.

## Updating the page

- Edit `index.html` for the biography, news, publications and datasets. The English text is the default. For short labels, put the Chinese translation in `data-zh`. For text with links or emphasis, use matching paragraphs with `lang="en"` and `lang="zh-CN"`.
- For a new paper, duplicate a publication article, update the IDs, DOI, authors, resource links and BibTeX template, then link to the article from the news list.
- Replace `assets/img/1.jpg` to change the profile photo. The wave mark is `assets/wave.svg`. The site layout and responsive styles live in `assets/home.css`.
- `assets/home.js` handles navigation, language, theme, image comparisons and citations. `assets/ocean.js` animates the fish, sunlight and bubbles. It honors reduced motion and stops when offscreen.
- The older files in `assets/css` and `assets/js` are kept for the sample post under `posts`.

## Artwork and fonts

The whale watercolor and the two underwater scenes are AI-generated illustrations. The comparison sliders use hand-drawn SVG masks to illustrate segmentation. They do not show research results or samples from MarIS20K-QUT or UW10K.

DM Sans and Source Serif 4 are served locally under the SIL Open Font License. The licenses are included in [OFL-DM-Sans.txt](assets/OFL-DM-Sans.txt) and [OFL-Source-Serif.txt](assets/OFL-Source-Serif.txt).
