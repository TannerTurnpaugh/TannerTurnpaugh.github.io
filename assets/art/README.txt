Web-sized images for the Art page live in this folder.

TO ADD A PIECE
1. Save the image here with a short lowercase name (e.g. portrait.jpg).
   Long edge ~1600px, JPEG quality ~85, EXIF stripped. Keep it under ~500KB.
2. Open art.html, copy one of the <figure> blocks inside <div class="gallery">,
   and paste it where you want the piece to appear:

     <figure>
       <a href="assets/art/portrait.jpg">
         <span class="plate photo"><img src="assets/art/portrait.jpg"
           width="1600" height="1067" loading="lazy" decoding="async"
           alt="Short description of what the image shows."></span>
       </a>
       <p class="cap-meta">Photography &middot; 2025</p>
     </figure>

3. Set width and height to the image's real pixel dimensions. They reserve the
   right space while the page loads, so nothing jumps around.
4. Write real alt text. It is what screen readers announce and what shows if the
   image fails to load.

NOTES
- Images are NOT cropped. The gallery flows in two columns and each photo keeps
  its own aspect ratio, so portrait, landscape, and square all work.
- The .photo class turns off the sepia plate filter used elsewhere on the site.
  Drop it (leaving just class="plate") if you want a piece toned to match.
- Strip EXIF before publishing. Phone photos carry GPS coordinates.
