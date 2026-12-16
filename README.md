# Xingfa Wang

[Academic homepage](https://xfwang-qut.github.io/) · Underwater computer vision at Qingdao University of Technology.

The site runs on GitHub Pages. Open `index.html` or serve this directory through any static web server. No package installation or build step is required.

## Updating the page

- Edit `index.html` for the biography, news, publications, datasets and patents. The English text is the default. For short labels, put the Chinese translation in `data-zh`. For text with links or emphasis, use matching paragraphs with `lang="en"` and `lang="zh-CN"`.
- For a new paper, duplicate a publication article, update the IDs, DOI, authors, resource links and BibTeX template, then link to the article from the news list.
- Replace `assets/img/1.jpg` to change the profile photo. The wave mark is `assets/wave.svg`. The site layout and responsive styles live in `assets/home.css`.
- `assets/home.js` handles navigation, language, theme, the figure viewer and citations. `assets/ocean.js` animates the fish, sunlight and bubbles. It honors reduced motion and stops when offscreen.
- The older files in `assets/css` and `assets/js` are kept for the sample post under `posts`.

## Artwork and fonts

The whale watercolor is an AI-generated illustration. Both publication diagrams are the original figures extracted from the published papers.

- [FCDConv](https://doi.org/10.1016/j.knosys.2026.116393), Fig. 7 on page 6, [full-resolution PNG](assets/fcdconv-fig7.png).
- [HySaM](https://doi.org/10.1016/j.jvcir.2025.104656), Fig. 7 on page 5, [full-resolution JPEG](assets/hysam-fig7.jpg).

For a new paper, change the journal label, figure number, link, image dimensions and both image descriptions in the article's figure element.

DM Sans and Source Serif 4 are served locally under the SIL Open Font License. The licenses are included in [OFL-DM-Sans.txt](assets/OFL-DM-Sans.txt) and [OFL-Source-Serif.txt](assets/OFL-Source-Serif.txt).
