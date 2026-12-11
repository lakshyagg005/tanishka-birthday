/**
 * ============================================================================
 *  A LITTLE WORLD MADE JUST FOR TANISHKA — CONFIGURATION
 * ============================================================================
 *  Edit text, photographs, captions, music, and WhatsApp settings here
 *  without touching the main JavaScript logic.
 * ============================================================================
 */

window.BIRTHDAY_CONFIG = {
  // Names & Dates
  herName: "Tanishka",
  myName: "Lakshya",
  // Target birthday in Asia/Kolkata timezone (MM-DD)
  birthdayMonth: 12,
  birthdayDay: 13,
  timezone: "Asia/Kolkata",

  // Countdown copy (shown before 13 December)
  countdown: {
    message: "Abhi nahi, 13 December ko aana 😜",
    sneakPeekButton: "Okay, give me a sneak peek 👀",
  },

  // WhatsApp Configuration
  // Include country code without '+' or spaces (e.g. "919876543210").
  // Leave empty ("") to hide the "Send my answer to Lakshya" button completely.
  whatsappNumber: "",

  // Email Notification (Receives Page 7 answer silently)
  // Recommended: Get a free instant key in 5 sec at https://web3forms.com (enter lakshyagg005@gmail.com)
  // and paste it below. If empty, falls back to FormSubmit.co.
  web3formsKey: "7fd38fee-7cf6-442d-9c0c-f306edcc197a",
  notifyEmail: "lakshyagg005@gmail.com",

  // Cute "13th" Birthday Connection Doodle Note (Page 3)
  thirteenthNote: "Funny how both our birthdays fall on the 13th ✨",

  // Music Configuration
  musicPath: "assets/music/Satranga_320_KoshalWorld_Com_.mp3",
  musicStartSeconds: 0,
  musicDefaultVolume: 0.5,

  // Asset Paths
  assetPaths: {
    photosDir: "assets/photos/",
    stickersDir: "assets/stickers/",
    soundsDir: "assets/sounds/",
  },

  // Photographs (Tanishka & Lakshya)
  // To add a new gallery photo, simply add an entry to `gallery` below!
  // objectPosition helps keep faces centered (e.g. "center 20%", "center center").
  photos: {
    storyMine: {
      src: "assets/photos/288.jpg",
      alt: "Lakshya",
      caption: "Lakshya",
      objectPosition: "center 25%",
    },
    storyHers: {
      src: "assets/photos/278.jpg",
      alt: "Tanishka",
      caption: "Tanishka",
      objectPosition: "center 20%",
    },
    notePhoto: {
      src: "assets/photos/277.jpg",
      alt: "Tanishka",
      caption: "A moment worth keeping",
      objectPosition: "center 30%",
    },
    celebrationPhoto: {
      src: "assets/photos/278.jpg",
      alt: "Tanishka celebrating",
      objectPosition: "center 20%",
    },
    finalPhoto: {
      src: "assets/photos/279.jpg",
      alt: "Tanishka",
      objectPosition: "center 30%",
    },
    gallery: [
      {
        src: "assets/photos/276.jpg",
        alt: "Tanishka moment 1",
        caption: "A little bit of magic in every frame ✨",
        objectPosition: "center 25%",
        rotation: "-3deg",
      },
      {
        src: "assets/photos/277.jpg",
        alt: "Tanishka moment 2",
        caption: "Quiet moments & warm vibes 🌸",
        objectPosition: "center 30%",
        rotation: "2.5deg",
      },
      {
        src: "assets/photos/278.jpg",
        alt: "Tanishka moment 3",
        caption: "An evening that felt straight out of a story 🌙",
        objectPosition: "center 20%",
        rotation: "-2deg",
      },
      {
        src: "assets/photos/279.jpg",
        alt: "Tanishka moment 4",
        caption: "Simple, natural, and effortlessly graceful 🤍",
        objectPosition: "center 30%",
        rotation: "3deg",
      },
    ],
    // Number of optional empty placeholders for future photos in the gallery
    galleryPlaceholders: 2,
  },

  // Gallery captions fallback (also editable directly inside photos.gallery above)
  galleryCaptions: [
    "A little bit of magic in every frame ✨",
    "Quiet moments & warm vibes 🌸",
    "An evening that felt straight out of a story 🌙",
    "Simple, natural, and effortlessly graceful 🤍",
  ],

  // Page 1: Opening Surprise Lines
  openingLines: [
    "Hey Tanishka! ❤️",
    "Aaj ka din thoda special hai… aur honestly, main chahta tha ki aapka birthday bhi thoda different tareeke se celebrate ho.",
    "So, this little surprise is just for you. ✨",
    "Happy Birthday, Tanishka! 🎂",
  ],

  // Page 3: Our Little Story Lines
  storyLines: [
    "Kabhi socha nahi tha ki ek normal si conversation itni special ban jayegi. ❤️",
    "Shuruaat thodi simple thi, phir dheere-dheere baatein badhne lagi aur aapko jaan-ne ka mann bhi.",
    "Kabhi music ki baatein, kabhi random questions, kabhi hasi-mazaak… pata hi nahi chala kab ye conversations din ka favourite part ban gayi.",
    "Aapki understanding, aapka respectful nature aur baat karne ka tareeka… honestly, ye sab mujhe aapki taraf aur attract karta hai.",
    "Mujhe pata hai ki trust aur comfort banne mein time lagta hai, aur main chahta hoon ki hum ek doosre ko bina kisi jaldi ke achhe se jaan sakein.",
    "Aur haan, ye toh bas shuruaat hai… abhi toh bahut saari memories banana baaki hain. ❤️",
  ],

  // Page 5: A Little Note For You (Exact text)
  noteText: `Tanishka,

Honestly, mujhe nahi pata ki main words mein sab kuch perfectly express kar paunga ya nahi, but I’ll try.

Aapse baat karna mujhe genuinely achha lagta hai. Aapki chhoti-chhoti baatein, aapka behaviour aur jis tarah aap cheezon ko samajhti hain, woh mujhe kaafi special lagta hai.

Main ye nahi kahunga ki main aapko poori tarah jaan gaya hoon, kyunki abhi toh bahut kuch jaan-na baaki hai.

Bas itna chahta hoon ki aap mere saath comfortable feel karein, apni baatein bina kisi hesitation ke share kar sakein aur hum ek doosre ko samajhne ka time dein.

Main perfection ka promise nahi karunga, but respect, honesty aur genuine efforts hamesha rakhna chahunga.

I hope aapka ye birthday aapke liye bahut saari happiness lekar aaye.

Once again, Happy Birthday! ❤️

— Lakshya`,

  // Page 7: The Special Question Lines
  questionLines: {
    intro: "And now, one little question…",
    main: "Tanishka, kya aap mere saath is beautiful journey ko ek chance dena chahengi?",
    sub: "No pressure, no hurry… bas ek genuine beginning, jahan hum ek doosre ko aur achhe se jaan sakein, samajh sakein aur saath mein beautiful memories bana sakein.",
    closing: "Will you be mine? ❤️",
  },

  // Page 7: Answer Options & Responses
  answerMessages: {
    yes: {
      buttonText: "Yes ❤️, I’d love to",
      title: "You just made my day, Tanishka 🥹❤️",
      body: "Here’s to getting to know each other and creating beautiful memories together.",
      signoff: "— Lakshya",
      whatsappText:
        "Hey Lakshya! I saw the birthday surprise you made for me ❤️ Yes, I'd love to give this journey a chance ✨",
    },
    time: {
      buttonText: "Mujhe thoda time chahiye 🤍",
      title: "Bilkul theek hai. Aap jitna time chahein lein. Thank you for being honest, aur Happy Birthday once again 🎂",
      body: "",
      signoff: "— Lakshya",
      whatsappText:
        "Hey Lakshya! Thank you for the sweet birthday surprise 🎂 Mujhe thoda time chahiye, thank you for understanding 🤍",
    },
  },

  // Cat Easter Egg
  easterEgg: {
    tapsRequired: 5,
    revealText: "Mujhe pata tha aap click karengi 😄",
  },
};
