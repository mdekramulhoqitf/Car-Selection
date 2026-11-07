# Car Selection — showroom website

A static, single-page showroom site for [Car Selection](https://carselectionbd.com), Dhaka.

- **3D hero stage**: a featured-car carousel with depth, mouse tilt, autoplay and swipe. Next/Prev animates to the next car.
- **Smooth scroll effects**: Lenis smooth scrolling, a GSAP ScrollTrigger reveal, a pinned horizontal "body type" rail, and story text that lights up as you read.
- **Inventory with filters**: condition, brand, model, price range, year range, body type, fuel, search and sort.
- **Car detail modal**: photo gallery, specs, description, loan calculator and a test-drive request.

## Run

No build step. Serve the folder with any static server:

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files

| File | What |
|------|------|
| `index.html` | Page markup |
| `styles.css` | All styles |
| `app.js` | Carousel, filters, modal, scroll animations |
| `data.js` | Inventory (63 cars) taken from carselectionbd.com |
| `assets/` | Logo, showroom photo, car photos (WebP) |
| `vendor/` | GSAP 3.12.5, ScrollTrigger, Lenis 1.1.13 (local copies, no CDN needed) |

## Before going live

- **Prices in `data.js` are indicative estimates.** The current site lists every car as "price on request". Replace `price` (in BDT) with real figures.
- The test-drive form opens the visitor's email app. Connect it to a backend or form service to collect requests directly.
