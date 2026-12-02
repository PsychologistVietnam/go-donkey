import dalatLandscape from "../../assets/images/donkey/dalat-landscape.jpg";
import schoolConversation from "../../assets/images/hope/education.jpg";
import donkeyResting from "../../assets/images/donkey/resting.jpg";
import community from "../../assets/images/hope/walking-conversation.jpg";

// Temporary local content shared by the Overview and Video Archive.
export const videoPosts = [
  {
    id: "youtube-player-demo",
    title: "YouTube player demo",
    excerpt: "A temporary sample for testing video playback. This is not a Go Donkey diary.",
    category: "Player demo",
    date: "2026-12-01",
    duration: null,
    image: "https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg",
    imageAlt: "Thumbnail for the YouTube player demo",
    youtubeUrl: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
    isDemo: true,
  },
  {
    id: "a-journey-in-the-making",
    title: "A journey in the making",
    excerpt: "A visual introduction to the landscapes and purpose behind Go Donkey.",
    category: "Video preview",
    date: "2026-11-24",
    duration: "04:12",
    image: dalatLandscape,
    imageAlt: "Landscape around Da Lat, Vietnam",
    youtubeUrl: null,
  },
  {
    id: "conversations-that-matter",
    title: "Conversations that matter",
    excerpt: "A glimpse of the conversations we hope this journey will open.",
    category: "Video preview",
    date: "2026-11-18",
    duration: null,
    image: schoolConversation,
    imageAlt: "People learning together in a classroom",
    youtubeUrl: null,
  },
  {
    id: "a-companion-on-the-road",
    title: "A companion on the road",
    excerpt: "Meet the four-legged companion at the heart of the adventure.",
    category: "Video preview",
    date: "2026-11-12",
    duration: "02:36",
    image: donkeyResting,
    imageAlt: "A donkey resting outdoors",
    youtubeUrl: null,
  },
  {
    id: "people-and-places",
    title: "People and places",
    excerpt: "The human connections we hope to carry with us.",
    category: "Video preview",
    date: "2026-11-05",
    duration: null,
    image: community,
    imageAlt: "People walking and talking together",
    youtubeUrl: null,
  },
];
