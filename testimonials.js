// TESTIMONIALS. Only real words from real clients, with their OK, go in TESTIMONIALS (shown on the live site).
// banner / avatar: image links, or leave them out: a gradient banner and their initials are used instead.
//
// { channel: "Channel name", subs: "120K subscribers", banner: "https://...", avatar: "clients/photo.jpg",
//   quote: "Their exact words.", name: "Their name, Creator", link: "https://youtube.com/@channel" },

const TESTIMONIALS = [
];

// DRAFTS: the same wording as the SQ Media site. Shown ONLY on your own computer (localhost), marked "Draft".
// When a client OKs their quote (or sends their own words), move that entry up into TESTIMONIALS.
const DRAFT_TESTIMONIALS = [
  { channel: "Zem TV", subs: "6.1M subscribers", avatar: "clients/zemtv-official.jpg", link: "https://www.youtube.com/@ZemTV.Official",
    quote: "Our videos are heavy on research, so the edit has to keep up with maps, archive footage and a lot of numbers. Sarthaq handles that without us spelling out every shot, and the cut comes back on the day we agreed. We stopped padding our upload schedule a long time ago.",
    name: "Umar Ahmed, Channel owner" },
  { channel: "Mike Bausch", subs: "62K followers", avatar: "clients/mikeybausch.jpg", link: "https://www.instagram.com/mikeybausch/",
    quote: "I'd shoot a batch of reels on my phone and have them back in a couple of days, captions done, pacing tight. I never had to chase anyone for a file. We went from about 1,500 followers to over 20K that year, and the editing is a big reason people kept watching.",
    name: "Mike Bausch, Founder" },
  { channel: "Dr. Garima Sharma", subs: "13K followers", avatar: "clients/fertilitydocgarimasharma.jpg", link: "https://www.instagram.com/fertilitydocgarimasharma/",
    quote: "Fertility is a sensitive subject and I didn't want my videos to feel like ads. They don't. The edits are calm and clean, the medical details stay accurate, and when I ask for a change it usually comes back the same day.",
    name: "Dr. Garima Sharma, Fertility specialist" },
  { channel: "Aevy TV", subs: "1.6M subscribers", avatar: "clients/aevytv.jpg", link: "https://www.youtube.com/@aevytv",
    quote: "A video essay lives or dies on pacing. Sarthaq got the tone we wanted on the first project and we haven't had to explain it since. Files arrive on time, organised, and our feedback rounds are short.",
    name: "Shirsh Bajpai, Content head" },
  { channel: "Parcel Tracker",
    quote: "Explaining mailroom software in a 40-second reel is harder than it sounds. Sarthaq takes our raw takes, cuts the stumbles, and adds motion graphics that actually match our brand. A new batch lands every week, and we can't remember the last time one was late.",
    name: "Nikita Guzman, Content head" },
];
