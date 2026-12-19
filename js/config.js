/* ============================================================
   PAHADI SE BIHAR — PERSONALISE EVERYTHING HERE
   ------------------------------------------------------------
   Bas is file mein text badlo, baaki website khud update ho jayegi.
   Tokens you can use anywhere in the text below:
     {{callName}}  → her everyday call name   (default: meri pahaadan)
     {{petName}}   → her endearment in letter (default: meri Bathina)
     {{birthday}}  → her birthday date        (placeholder below)
     {{myName}}    → your signature           (placeholder below)
   ============================================================ */

window.PB_CONFIG = {

  /* ---------- 1. HER DETAILS (fill these when final) ---------- */
  her: {
    callName: "meri pahaadan",          // her everyday call name
    petName:  "meri Bathina",           // Pahadi word of endearment — "my beloved"
    birthday: "20 December 2026"        // her birthday
  },

  /* ---------- 2. YOUR SIGNATURE ---------- */
  myName: "Shubhankar",

  /* ---------- 3. HERO / OPENING ---------- */
  hero: {
    kicker: "20 December · Palampur → Walipur",
    title: "Happy Birthday",            // big first line over the fireworks
    titleAccent: "{{callName}}",        // big italic second line
    subtitle: "Ek safar, pahadon se ghar tak — Palampur se Walipur",
    scrollHint: "scroll karo, surprise shuru hota hai",
    skyHint: "aasman pe tap karo — ek aur aatishbaazi"
  },

  /* ---------- 4. DOLI SAFAR — FIVE PADAAV (stops) ----------
     scene: 1 Palampur | 2 Khet | 3 Maidan | 4 Ganga | 5 Ghar
     label: short name on the progress path
     when:  where the doli halts inside that scene (0 = scene start, 1 = scene end)
     pause: how long the message card stays before the journey resumes (seconds)
     title + lines: the message shown on the card
  ------------------------------------------------------------ */
  safar: {
    kicker: "Chapter 1 · Safar",
    heading: "Doli ka safar",
    subheading: "Palampur ke pahadon se lekar Walipur ke aangan tak",
    playLabel: "Doli chalao",
    pauseLabel: "Ruko",
    replayLabel: "Phir se chalao",
    // "asli plan" shown before the doli starts
    plan: {
      tag: "Asli plan",
      line: "Palampur → Khet → Maidan → Ganga → Ghar",
      note: "paanch padaav, ek doli, aur ek hi manzil — tumhara aangan",
      overlayKicker: "Ye hai asli plan",
      overlayTitle: "Palampur se Walipur tak",
      overlayLine: "Paanch padaav · ek doli · ek ghar",
      overlayNote: "doli khud chalti hai… chaho toh beech mein 'Ruko' dabaao"
    },
    sceneTitles: [
      "Palampur — vidai ki subah",
      "Seedhi-daar khet — utarta raasta",
      "Maidan — pahad peeche",
      "Ganga paar — shaam ka pul",
      "Walipur — apna ghar"
    ],
    stops: [
      {
        scene: 1, when: 0.16, label: "Palampur", pause: 2.9,
        title: "Vidai ki subah",
        lines: [
          "Teri ek muskurahat pe pahad bhi jhuk jaate hain.",
          "Aaj Palampur ne apni sabse pyaari beti ko rukhsat kiya hai."
        ]
      },
      {
        scene: 2, when: 0.34, label: "Khet", pause: 2.9,
        title: "Teri jadein",
        lines: [
          "Palampur ki mitti, deodar ki khushboo, chai ke hari patte —",
          "sab tere saath chal rahe hain, {{petName}}."
        ]
      },
      {
        scene: 3, when: 0.34, label: "Maidan", pause: 2.9,
        title: "Doori kuch bhi nahi",
        lines: [
          "Pahad aur maidan mein kitni bhi doori ho,",
          "dil toh tab se ek hi jagah rehta hai — tere paas."
        ]
      },
      {
        scene: 4, when: 0.52, label: "Ganga", pause: 3.3,
        title: "Ghar intezaar mein hai",
        lines: [
          "Ganga paar, shaam dhal rahi hai —",
          "aur Walipur ke aangan mein tere liye diye jal rahe hain."
        ]
      },
      {
        scene: 5, when: 0.78, label: "Ghar", pause: 0,
        title: "Apna ghar",
        lines: [
          "Pahadon se lekar aaya hoon, apne ghar, apne dil tak."
        ]
      }
    ],
    arrivalLine: "Pahadon se lekar aaya hoon, apne ghar, apne dil tak."
  },

  /* ---------- 5. CHITTHI — THE LETTER ---------- */
  chitthi: {
    kicker: "Chapter 2 · Chitthi",
    heading: "Tumhare liye ek chitthi hai",
    hint: "tap karke seal todo",
    closeLabel: "Band karo",
    openLabel: "Chitthi kholo",
    dateLine: "{{birthday}}",
    salutation: "Meri pyaari {{petName}},",
    paragraphs: [
      "Aaj tumhara din hai. Aur maine socha — kya tohfa doon us ladki ko, jo mujhe pahadon se mili? Toh ye chitthi likhi hai, poori dil se.",
      "Tumhe dekhkar lagta hai jaise Dhauladhar ki subah seedha mere saamne khadi ho. Teri hansi mein wahi roshni hai, teri baaton mein wahi thandak, aur teri aankhon mein wahi sukoon jo pahadon mein hota hai.",
      "Main Bihar ke maidan se hoon, jahaan door tak sirf zameen aur aasman dikhta hai. Phir bhi tumhare aane se mere shehar mein pahad aa gaye. Tum Palampur se ho, par ab meri duniya ka sabse pyaara pahad tum ho.",
      "Aaj tumhara birthday hai, toh pehli wish yeh hai — tumhari har choti se choti khwahish poori ho, tumhara chehra hamesha aise hi muskurata rahe. Aur doosri wish yeh hai ki main tumhare saath har saal is din ko aur bhi pyaara bana sakoon.",
      "Palampur se Walipur tak ka safar lamba zaroor hai, par main waada karta hoon — tumhe kabhi akela nahi chhodunga. Jab thak jao toh sahara banoonga, jab dar lage toh saya, aur jab hasna ho toh sabse pehle main hi hasega.",
      "Tum meri Bathina ho. Mera sukoon, meri dua, aur mera ghar. Chahe doli ho ya zindagi ka safar — main tumhe hamesha apne ghar, apne dil tak lekar aaunga."
    ],
    closing: "Hamesha tumhara,",
    signature: "{{myName}}"
  },

  /* ---------- 6. PHOOL — 22,000 TIMES FLOWER ---------- */
  phool: {
    kicker: "Chapter 3 · Phool",
    heading: "22,000 baar, ek hi baat",
    phrase: "Happy Birthday {{callName}}",     // har chhote particle par yahi likha hai
    count: 22000,
    caption: "Maine 'Happy Birthday {{callName}}' 22,000 baar likha hai, sirf tumhare liye.",
    replayLabel: "Phir se khilao",
    tapHint: "phool ko chhuo"
  },

  /* ---------- 7. CAKE ---------- */
  cake: {
    kicker: "Chapter 4 · Cake",
    heading: "Ab bas, ek chhoti si wish",
    subheading: "Aankhein band karo, dil se maango… aur phoonk maaro",
    blowLabel: "Phoonk maro",
    blowHint: "dabaaye rakho",
    micLabel: "Mic se phoonk maro",
    micHint: "mic ki permission maango",
    micDenied: "Mic nahi mila — button dabaakar phoonk maaro.",
    micUnsupported: "Is browser mein mic nahi chal raha — button dabaakar phoonk maaro.",
    micOn: "Ab mic par dheere se phoonk maaro — ek lambi saans.",
    micOff: "Mic band — button dabaakar phoonk maaro.",
    blownLabel: "Wish poori!",
    blownHint: "ab phir se jalayo, ya dhunn bajao",
    relightLabel: "Phir se jalayo",
    wish: "Tumhari har wish poori ho, {{callName}}. Happy Birthday.",
    wishSub: "{{birthday}} · hamesha muskurati raho"
  },

  /* ---------- 8. CLOSING ---------- */
  closing: {
    line: "Ye toh sirf shuruaat hai. Asli safar toh tumhare saath hai.",
    sub: "Palampur se Walipur tak — aur uske aage, hamesha.",
    signature: "{{myName}}",
    again: "phir se dekho",
    footer: "Banaya gaya, poori dil se · {{callName}} ke liye"
  },

  /* ---------- 9. TUNE / MUSIC ---------- */
  tune: {
    labelPlay: "Dhunn bajao",
    labelPause: "Dhunn band karo",
    audioSrc: "assets/music/jhumi-jhumi.m4a",  // web-friendly AAC copy of "Jhumi Jhumi O Rohru Ri Jatre"
    volume: 0.72,
    loop: true,
    useFallbackSynth: true                     // agar audio file na mile toh soft music-box tune bajega
  },

  /* ---------- 10. SHARED COLOURS (used by JS canvases) ---------- */
  colors: {
    gold: "#e8c477",
    goldSoft: "#f6dfae",
    rose: "#e8607f",
    blush: "#ffd6dd",
    ivory: "#fff3df",
    marigold: "#f59a2e",
    indigo: "#070a17"
  }
};
