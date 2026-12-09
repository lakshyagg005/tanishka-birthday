# A Little World Made Just For Tanishka ❤️

A personalised, interactive birthday scrapbook experience created by Lakshya for Tanishka (13 December).

All text, photographs, captions, music, and WhatsApp settings are controlled from a single file: **`config.js`**. You do not need to edit any HTML or core JavaScript to customize it.

---

## 📁 Folder Structure

```text
tanishka-birthday/
├── index.html          # Main webpage structure
├── style.css           # Vintage scrapbook styling & animations
├── script.js           # Interactive pages, audio, confetti & countdown
├── config.js           # 👉 EDIT THIS FILE for text, photos, captions & WhatsApp
├── README.md           # This guide
└── assets/
    ├── photos/         # Put all photographs here (276.jpg, 277.jpg, 278.jpg, 279.jpg, 288.jpg)
    ├── music/          # Put background song here (Satranga_320_KoshalWorld_Com_.mp3)
    ├── stickers/       # Optional custom stickers
    └── sounds/         # Optional custom sound files (built-in Web Audio SFX work automatically)
```

---

## 💻 How to Run Locally

Because this website loads music and images cleanly over HTTP, it is best to run a tiny local web server rather than double-clicking `index.html`:

### Option A: Using Python (built into Mac/Linux)
1. Open Terminal in this project folder (`tanishka-birthday`).
2. Run:
   ```bash
   python3 -m http.server 8080
   ```
3. Open your browser and visit: `http://localhost:8080`

### Option B: Using VS Code Live Server
1. Open the `tanishka-birthday` folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

---

## 📸 Managing Photographs & Captions

### Where to put photographs
Place all `.jpg`, `.jpeg`, or `.png` photos inside:
```text
assets/photos/
```

### How to replace a photograph
1. Put your new image inside `assets/photos/` (for example `new-photo.jpg`).
2. Open `config.js` and update the `src` path for that slot (for example `src: "assets/photos/new-photo.jpg"`).
   - Or simply replace an existing file with the exact same filename (`276.jpg`, `277.jpg`, `278.jpg`, `279.jpg`, or `288.jpg`).

### How to add a new photograph to the gallery
1. Put your photo in `assets/photos/` (e.g., `280.jpg`).
2. Open `config.js`, find `photos.gallery`, and add one new block:
   ```js
   {
     src: "assets/photos/280.jpg",
     alt: "Tanishka moment 5",
     caption: "Your sweet caption here ✨",
     objectPosition: "center 25%",
     rotation: "-2deg",
   },
   ```
3. *(Optional)* Change `galleryPlaceholders: 2` to `0` if you want to remove the empty "Future Memory" slots.

### How to change captions
Open `config.js` and edit the `caption` text inside `photos.gallery` (or `photos.storyMine`, `photos.storyHers`, `photos.notePhoto`).

---

## 🎵 How to Replace the Music

1. Put your `.mp3` file inside `assets/music/`.
2. Open `config.js` and update:
   ```js
   musicPath: "assets/music/your-song-name.mp3",
   musicStartSeconds: 0, // Change to start at a specific second, e.g. 15
   musicDefaultVolume: 0.5,
   ```

---

## 💬 How to Configure the WhatsApp Button

On the final page, after Tanishka selects her answer, a **"Send my answer to Lakshya"** button can appear and open WhatsApp with a pre-filled message.

1. Open `config.js`.
2. Find `whatsappNumber` and enter your phone number **with country code, no `+` and no spaces**:
   ```js
   whatsappNumber: "919876543210",
   ```
3. To **hide** the WhatsApp button completely, leave it empty:
   ```js
   whatsappNumber: "",
   ```

---

## 🚀 How to Deploy Free & Get a Shareable Link

### Option 1: Netlify Drop (Fastest — 1 minute, no coding tools needed)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and sign in with a free account.
2. Drag and drop the entire `tanishka-birthday` folder onto the page.
3. Netlify will upload it and immediately give you a live `https://....netlify.app` link you can share with Tanishka!
4. You can also click **Site configuration → Change site name** to customize the URL (e.g., `for-tanishka.netlify.app`).

### Option 2: Vercel
1. Create a free account at [vercel.com](https://vercel.com).
2. Install Vercel CLI (`npm i -g vercel`) or connect a GitHub repository containing this folder.
3. If using the CLI, run `vercel` inside the `tanishka-birthday` folder and press Enter for the default options.
4. Vercel will output a live `https://....vercel.app` link ready to share.
