# CMB Modifications website

Two static pages, `index.html` and `products.html`: plain HTML, CSS and JavaScript with no build step.
GitHub Pages publishes the `main` branch at https://muh4mmedh.github.io/nmwcolombo/ about a minute after each push.

## Products

The "What we sell" part comes from the shop's ERP, so there's nothing to edit here. In the ERP, open an item, give it a photo and a description, and leave **Show on the website** ticked. It appears the next time someone opens this page. Untick it, or switch the item off, and it's gone.

The page gets each product's photo, name, description, category and the bikes it fits. It's also told whether each one is in stock, but never the count, price or cost. When there's nothing to show, or the ERP can't be reached, this part stays hidden and the rest of the page works as normal.

`products.html` lists only what's in stock, with a search box. A product leaves it when the ERP's count reaches zero and comes back when stock is added.

## Changing things

The header, icons, product window and footer are in both pages, so change them in both.

| What | Where |
| --- | --- |
| Opening hours | `HOURS` at the top of `assets/js/site.js`, the hours table in `index.html`, and `openingHoursSpecification` in the `<head>` |
| Phone and WhatsApp number | `PHONE` in `assets/js/site.js`, then search `index.html`, `products.html` and `404.html` for `94729444566` |
| Address and map link | Search `index.html` for `Anderson` |
| What each part of the bike says | `PARTS` in `assets/js/site.js` |
| Where the products come from | `ERP` at the top of `assets/js/site.js`. Change it when the ERP moves to a new address |
| Services and the NMW range | The lists under `id="work"` and `id="nmw"` in `index.html` |
| Logo | Replace `assets/img/nmw-colombo.svg`. `assets/img/cmb-modification.svg` is the CMB mark from the old site, ready to swap in |
| Colours and type | `:root` at the top of `assets/css/site.css`. They follow nmwracing.com |

To move to a custom domain, replace `https://muh4mmedh.github.io/nmwcolombo/` in `index.html` and `products.html`, and `/nmwcolombo/` in `404.html`.

To preview on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Photos

Stock photos from Pexels, free for commercial use under the [Pexels licence](https://www.pexels.com/license/). Credit isn't required.

| File | Photo | Changes made |
| --- | --- | --- |
| `black-duke`, `share.jpg` | https://www.pexels.com/photo/black-motorcycle-parked-on-a-grass-field-37273238/ | Bike cut out. Number plate, stickers and weeds removed, white rear spring and orange reflector blacked out, running lights turned on, colour |
| `car-park`, `share.jpg` | https://www.pexels.com/photo/orange-fence-on-a-parking-lot-18145259/ | Green lights removed, colour, darkened, shadow added for the bike |
| `parts` | https://www.pexels.com/photo/close-up-of-motorcycle-chain-and-sprocket-37811511/ | Colour |
| `workshop` | https://www.pexels.com/photo/close-up-shot-of-a-person-fixing-an-engine-of-a-motorcycle-11890956/ | Colour |
| `pistons` | https://www.pexels.com/photo/four-pistons-with-connecting-rods-on-engine-190539/ | Green paint neutralised |
| `dusk` | https://www.pexels.com/photo/r15-black-4k-wallpaper-27560539/ | Number plate blurred, sky shifted to amber |

Fonts: Bebas Neue, Rajdhani and Inter, all under the SIL Open Font License.
