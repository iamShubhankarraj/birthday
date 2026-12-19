/* ============================================================
   PAHADI SE BIHAR — PERSONALISE EVERYTHING HERE
   ------------------------------------------------------------
   Bas is file mein text badlo, baaki website khud update ho jayegi.
   Tokens you can use anywhere in the text below:
     {{callName}}  → her everyday call name   (default: meri pahaadan)
     {{petName}}   → her endearment in letter (default: meri pahaadan)
     {{birthday}}  → her birthday date        (placeholder below)
     {{myName}}    → your signature           (placeholder below)
   ============================================================ */

window.PB_CONFIG = {

  /* ---------- 1. HER DETAILS (fill these when final) ---------- */
  her: {
    callName: "meri pahaadan",          // her everyday call name
    petName:  "meri pahaadan",
    birthday: "20 December 2026"        // her birthday
  },

  /* ---------- 2. YOUR SIGNATURE ---------- */
  myName: "Shubhankar",

  /* ---------- 3. HERO / OPENING ---------- */
  hero: {
    kicker: "20 December · tumhara din",
    title: "Happy Birthday",            // big first line over the fireworks
    titleAccent: "{{callName}}",        // big italic second line
    subtitle: "Aaj ka din sirf tumhara hai — aur ye chhota sa surprise bhi",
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
    subheading: "Mera vision, mera plan — pahadon se ghar tak ka ek safar",
    playLabel: "Doli chalao",
    pauseLabel: "Ruko",
    replayLabel: "Phir se chalao",
    // "asli plan" shown before the doli starts
    plan: {
      tag: "Mera vision",
      line: "Pahad → Khet → Maidan → Ganga → Ghar",
      note: "bas mera vision hai — ek din aisa safar, tumhare saath",
      overlayKicker: "Mera vision, mera plan",
      overlayTitle: "Pahadon se ghar tak",
      overlayLine: "Paanch padaav · ek safar · ek sapna",
      overlayNote: "doli khud chalti hai… chaho toh beech mein 'Ruko' dabaao"
    },
    sceneTitles: [
      "Vidai ki subah",
      "Seedhi-daar khet — utarta raasta",
      "Maidan — pahad peeche",
      "Ganga paar — shaam ka pul",
      "Apna ghar"
    ],
    stops: [
      {
        scene: 1, when: 0.16, label: "Pahad", pause: 2.9,
        title: "Vidai ki subah",
        lines: [
          "Teri ek muskurahat pe pahad bhi jhuk jaate hain.",
          "Aaj ka safar yahin se shuru hota hai."
        ]
      },
      {
        scene: 2, when: 0.34, label: "Khet", pause: 2.9,
        title: "Teri jadein",
        lines: [
          "Pahadon ki mitti, deodar ki khushboo, chai ke hare patte —",
          "sab tere saath chal rahe hain, {{petName}}."
        ]
      },
      {
        scene: 3, when: 0.34, label: "Maidan", pause: 2.9,
        title: "Doori kuch bhi nahi",
        lines: [
          "Pahad aur maidan mein kitni bhi doori ho,",
          "manzil se zyada khoobsurat woh raasta hota hai jo saath tay ho."
        ]
      },
      {
        scene: 4, when: 0.52, label: "Ganga", pause: 3.3,
        title: "Ghar intezaar mein hai",
        lines: [
          "Ganga paar, shaam dhal rahi hai —",
          "aur ghar ke aangan mein tere liye diye jal rahe hain."
        ]
      },
      {
        scene: 5, when: 0.78, label: "Ghar", pause: 0,
        title: "Apna ghar",
        lines: [
          "Ye mera vision hai — pahadon se ghar tak, tumhare saath."
        ]
      }
    ],
    arrivalLine: "Ye mera vision hai — pahadon se ghar tak, tumhare saath."
  },

  /* ---------- 5. CHITTHI — THE LETTER ---------- */
  chitthi: {
    kicker: "Chapter 2 · Chitthi",
    heading: "Tumhare liye ek chitthi hai",
    hint: "tap karke seal todo",
    closeLabel: "Band karo",
    openLabel: "Chitthi kholo",
    dateLine: "{{birthday}}",
    salutation: "{{petName}},",
    paragraphs: [
      "Aaj tumhara din hai. Socha, sirf ek wish bhej dena kaafi nahi hoga — kuch aisa banana chahiye jo tumhe muskurane par majboor kar de. Isiliye ye chhota sa surprise hai, aur ye chitthi usi ka ek hissa hai.",
      "Tum pahadon ki ho, aur shayad isiliye tumhari hansi mein subah wali roshni hai aur tumhari baaton mein woh shaanti jo unchi jagahon par milti hai. Tumse baat karke din halka ho jata hai — ye baat main kabhi seedha keh nahi paaya, toh aaj likh di.",
      "Jo safar tumne is website mein dekha, woh mera vision hai, mera plan hai. Koi bada daava nahi, bas ek soch hai — ki zindagi ke raaste, chahe pahad ke hon ya maidan ke, achhe logon ke saath aur khoobsurat ho jate hain. Aur tum un achhe logon mein sabse aage ho.",
      "Aaj ke din bas itni si wish hai — tumhari har khwahish poori ho, tum hamesha aise hi hasti raho, aur tumhari zindagi mein woh sab aaye jiski tum haqdaar ho. Tum khush raho, yahi sabse badi baat hai.",
      "Happy Birthday, {{callName}}. Aaj ka din tumhara hai — ise poori tarah jiyo."
    ],
    closing: "Tumhara,",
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
    sub: "Aur ye safar abhi shuru hua hai.",
    signature: "{{myName}}",
    again: "phir se dekho",
    footer: "Banaya gaya, sirf tumhare din ke liye · {{callName}}"
  },

  /* ---------- 9. TOP VIDEO (Shubhankar will add his video here) ----------
     Video file ko assets/video/ folder mein is naam se rakho, ya neeche
     src badal do. Video website ke sabse upar chalegi (muted autoplay,
     loop; tap karne par awaaz on/off). File na ho toh ek sundar
     placeholder frame dikhega. */
  video: {
    src: "assets/video/birthday-video.mp4",
    poster: "",
    caption: "Tumhare liye, kuch khaas",
    placeholder: "Yahan tumhari video chalegi"
  },

  /* ---------- 10. TUNE / MUSIC ---------- */
  tune: {
    labelPlay: "Dhunn bajao",
    labelPause: "Dhunn band karo",
    audioSrc: "assets/music/jhumi-jhumi.m4a",  // web-friendly AAC copy of "Jhumi Jhumi O Rohru Ri Jatre"
    volume: 0.72,
    loop: true,
    useFallbackSynth: true                     // agar audio file na mile toh soft music-box tune bajega
  },

  /* ---------- 11. SHARED COLOURS (used by JS canvases) ---------- */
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
