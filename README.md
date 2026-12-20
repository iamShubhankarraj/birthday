# Pahadi se Bihar

Ek cinematic birthday surprise — Palampur se Walipur tak, ek doli ke safar, ek chitthi, 22,000 baar likha hua ek hi naam, ek royal cake, aur ek chup-chaap sundar raat.

Live: **https://iamshubhankarraj.github.io/birthday/** (GitHub Pages enable karne ke baad)

---

## Kya hai ismein

| Chapter | Kya hota hai |
| --- | --- |
| **Intro video** | Site khulte hi fullscreen video (aapki 24 MB wali `birthday-video.mp4`) — tap/autoplay par chalti hai, khatam hone par (ya **Skip**) top ke video slot mein minimise ho jaati hai aur phir song shuru hota hai. Slot mein tap se **Awaaz on/off**. |
| **Hero** | Bade aksharon mein *Happy Birthday meri pahaadan* + live-typed `fireworks.py` ke saath aatishbaazi, shehar aur do pul. Sky pe tap karke aur aatishbaazi chhodo. |
| **Safar** | Pehle **"Asli plan"** card, phir 5 fixed-viewpoint scenes mein doli ka safar — Palampur → Khet → Maidan → Ganga → Ghar. 4 bearers, jhoolti doli, lantern, peeche se jhaankti ladki, 5 padaav cards, progress path, aur ghar pahunchne par confetti. |
| **Chitthi** | Wax seal todo, envelope khulta hai, khat unfold hota hai, lines ek-ek karke aati hain, petals girte hain. |
| **Phool** | Theek 22,000 particles se bana ek khilta hua phool, jisme har particle pe *Happy Birthday meri pahaadan* likha hai. Counter 0 → 22,000. |
| **Cake** | 3-tier royal SVG cake, 5 candles. **Phoonk maro** button dabaaye rakho (ya optional mic). Saari candles bujhte hi confetti, wish card, aur *Phir se jalayo*. |
| **Closing** | Raat ka aangan — lit doorway, rangoli, diye, aam ka ped, aaram karti doli, jugnu aur chand. |

---

## Kaise kholun

**Sabse aasaan:** `index.html` ko browser mein kholo. Bas.

**Mic ke saath (optional):** browser mic sirf `https://` ya `http://localhost` par deta hai. Local par chalane ke liye:

```bash
python3 -m http.server 8765
# phir kholo: http://localhost:8765/index.html
```

**GitHub Pages par host karna:**

1. GitHub par repo kholo → **Settings → Pages**
2. Source: **Deploy from a branch** → Branch: `main` → Folder: `/ (root)` → Save
3. Kuch minute mein live: `https://<username>.github.io/birthday/`

> Note: `file://` se kholne par bhi sab kaam karta hai (sirf mic unavailable hoga — button wala phoonk hamesha chalega).

---

## Sab kuch personalise karo — sirf ek file

Saara text, naam, date, messages, letter, signature — sab **`js/config.js`** mein hai. Kuch aur file chhune ki zaroorat nahi.

Abhi set hai:

- `her.callName`: `"meri pahaadan"`
- `her.petName`: `"meri Bathina"`
- `her.birthday`: `"20 December 2026"` (hero, chitthi ki date, wish card — har jagah yahi se aata hai)
- `myName`: `"Shubhankar"`

Text mein ye tokens kahin bhi use kar sakte ho: `{{callName}}`, `{{petName}}`, `{{birthday}}`, `{{myName}}`.

Aur kya badal sakte ho:

- `video` — intro/top video ka `src`, `poster`, `caption`, placeholder text. Nayi video daalne ke liye bas `assets/video/birthday-video.mp4` replace karo aur `src` ke `?v=4` ko `?v=5` kar do (taaki phone cache na dikhaye). Video H.264/AAC MP4 + `-movflags +faststart` mein ho toh iPhone par turant stream hoti hai.
- `hero` — hero ki lines
- `safar.plan` — doli se pehle dikhne wala "Asli plan" card
- `safar.stops` — 5 padaav ke title, lines, rukne ki jagah (`when`) aur pause (seconds)
- `safar.arrivalLine` — ghar pahunchne par ki line
- `chitthi` — letter ke paragraphs, salutation, closing, signature
- `phool` — flower ka phrase aur caption
- `cake` — wish, mic messages, labels
- `closing` — aakhri lines aur footer
- `tune` — music file ka path, volume, loop, fallback synth on/off

---

## Music (Dhunn)

- Song: **"Jhumi Jhumi O Rohru Ri Jatre"** — `assets/music/jhumi-jhumi.m4a` (AAC, 4.3 MB, loop).
- Site khulte hi pehle **intro video** aati hai (song us waqt chup rehta hai). Video khatam/skip hone par song **khud shuru hone ki koshish** karta hai, smoothly fade-in hoke (1.4s).
- Agar browser autoplay block kare (mobile browsers aksar karte hain), toh **pehla tap / scroll / key press** — ya nav ka **Dhunn bajao** button — song turant smooth fade ke saath chala deta hai.
- Audio file na mile ya fail ho jaaye toh soft music-box "Happy Birthday" synth chal jaata hai.
- Apna gaana badalna ho: nayi MP3 ko ffmpeg se convert karo aur `assets/music/jhumi-jhumi.m4a` replace kar do:
  ```bash
  ffmpeg -i "naya-gaana.mp3" -c:a aac -b:a 128k -movflags +faststart assets/music/jhumi-jhumi.m4a
  ```

---

## Doli safar ki speed

`js/doli.js` mein `durations = [8.2, 8.0, 5.4, 6.6, 7.4]` (seconds per scene) aur `PLAN_SEC = 2.9`.
Pauses `js/config.js` ke `safar.stops[].pause` mein hain. Total safar ≈ 54 seconds (pehle ~101s tha). Aur fast chahiye toh durations ghata do.

---

## Single-file build (optional)

Poori site ek HTML file mein chahiye (offline bhejne ke liye):

```bash
node build-single.mjs                 # dist/pahadi-to-bihar.html + dist/assets/music/jhumi-jhumi.m4a
node build-single.mjs --embed-audio   # audio bhi base64 mein andar (ek hi file)
```

`dist/pahadi-to-bihar.html` already bana hua hai (saath mein `dist/assets/music/` aur `dist/assets/video/` ki sibling copies — poora `dist/` folder host karo). Dhyaan rahe: `js/config.js`, `index.html` ya `js/*.js` badalne ke baad `node build-single.mjs` dobara chalao.

---

## Project structure

```
birthday/
├── index.html            # DOM skeleton
├── css/style.css         # saara styling + responsive + reduced-motion
├── js/
│   ├── config.js         # ← SIRF YAHI BADLO (saara text/naam/date)
│   ├── core.js           # shared helpers (PB.*)
│   ├── effects.js        # confetti + tap hearts (throttled)
│   ├── tune.js           # music: autoplay attempt + first-gesture start + synth fallback
│   ├── hero.js           # fireworks + live-typed fireworks.py
│   ├── doli-art.js       # 5 hand-drawn canvas scenes + doli/bearers/bride rigs
│   ├── doli.js           # journey engine: plan card, stops, progress, arrival
│   ├── letter.js         # envelope → letter reveal
│   ├── flower.js         # 22,000-particle flower
│   ├── cake.js           # SVG cake + flames + hold-to-blow + mic
│   ├── closing.js        # night courtyard canvas
│   └── main.js           # copy from config, nav, reveal
├── assets/
│   ├── music/            # jhumi-jhumi.m4a
│   └── video/            # birthday-video.mp4 (intro/top video) + poster
├── dist/                 # single-file build (+ sibling audio/video copies)
└── build-single.mjs      # bundler
```

---

## QA checklist

- [x] Intro video: WebKit/Safari engine par autoplay + Skip → minimise → song start verified; video fail/blocked par "Phir se try karo" fallback
- [x] Hero: 12 code lines poore dikhte hain (360×640, 390×844, 768×1024, 1440×900)
- [x] Koi horizontal scroll nahi, kuch crop nahi (mobile nav, letter, cake, closing sab fit)
- [x] Doli: plan card → 5 scenes → arrival ribbon + confetti + progress nodes
- [x] Chitthi: seal → open → 6 paragraphs line-by-line → Band karo → dobara kholo
- [x] Phool: counter 0 → 22,000, bloom, Phir se khilao
- [x] Cake: hold-to-blow → 5 candles out → confetti + wish + relight; mic denied/unsupported fallback
- [x] Music: autoplay try → first tap/scroll par start; Dhunn bajao toggle
- [x] Confetti sirf 2 maukon par (doli arrival, candles out), ≤3s mein saaf
- [x] `prefers-reduced-motion` mein static final states
- [x] Console errors: none
