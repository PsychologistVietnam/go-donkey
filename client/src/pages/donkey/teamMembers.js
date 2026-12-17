import donkeyImage from "../../assets/images/donkey/donkey-optimized.jpg";
import grazingImage from "../../assets/images/donkey/grazing.jpg";
import restingImage from "../../assets/images/donkey/resting.jpg";
import donkeyRestImage from "../../assets/images/donkey/donkey-rest.png";
import tramPortrait from "../../assets/images/team/tram.jpg";
import tramGalleryLeft from "../../assets/images/team/tram-gallery-left.png";
import tramGalleryThree from "../../assets/images/team/tram-gallery-3.png";
import tramGalleryCenter from "../../assets/images/team/tram-gallery-center.png";
import merijnCardImage from "../../assets/images/team/merijn-card.webp";
import merijnGalleryLeft from "../../assets/images/team/merijn-gallery-left.png";
import merijnGalleryTwo from "../../assets/images/team/merijn-gallery-2.png";
import merijnGalleryThree from "../../assets/images/team/merijn-gallery-3.png";
import dogCardImage from "../../assets/images/team/jean-louis-card.webp";
import jeanLouisGalleryOne from "../../assets/images/team/jean-louis-gallery-1.png";
import jeanLouisGalleryTwo from "../../assets/images/team/jean-louis-gallery-2.png";
import jeanLouisGalleryThree from "../../assets/images/team/jean-louis-gallery-3.png";
import catCardImage from "../../assets/images/team/em-oi-main.png";
import emOiGalleryOne from "../../assets/images/team/em-oi-gallery-1.png";
import emOiGalleryTwo from "../../assets/images/team/em-oi-gallery-2.png";
import emOiGalleryThree from "../../assets/images/team/em-oi-gallery-3.png";

export const teamMembers = [
  {
    slug: "jean-louis",
    kind: "animal",
    name: "Jean-Louis",
    age: "3 years",
    weight: "21 kg",
    origin: "Ho Chi Minh",
    image: dogCardImage,
    imageAlt: "Jean-Louis standing on a leafy path",
    mobileOrder: 4,
    profile: {
      subtitle: "Our loyal walking companion",
      fullOrigin: "Ho Chi Minh City, Vietnam",
      gender: "Male",
      introductionTitle: "How Jean-Louis Became a Member of Our Group",
      introduction: [
        "Jean-Louis is an important member of our family and a faithful companion. When we started planning the GoDonkey expedition, we wanted him to share this extraordinary adventure with us.",
        "His companionship, energy and enthusiasm make him a special addition to our expedition team.",
      ],
      storyTitle: "Jean-Louis’s Story: Why He Walks With Us",
      story: [
        "Jean-Louis represents loyalty, friendship and the unconditional companionship that animals can offer.",
        "Through our journey across Vietnam, he helps bring people together, creates opportunities for positive interactions and reminds us of the importance of companionship and connection.",
        "His presence is a reminder that sometimes we do not need words to make someone feel less alone.",
      ],
      personality: [
        "Loyal and protective",
        "Friendly and affectionate",
        "Energetic and adventurous",
        "Curious and playful",
        "Enjoys human companionship",
        "Loves exploring new environments",
      ],
      lifestyle: [
        { title: "Diet", icon: "fa-utensils", text: "Nutritious dog food, appropriate portions and fresh drinking water throughout the day." },
        { title: "Rest", icon: "fa-bed", text: "Enjoys relaxing after physical activity in a comfortable, shaded and sheltered environment." },
        { title: "Activity", icon: "fa-paw", text: "Enjoys walking, playing and exploring nature. During the expedition, his activity will be adjusted according to his energy levels, weather conditions and physical well-being." },
        { title: "Care", icon: "fa-heart", text: "We will closely monitor his health, nutrition, paws and overall well-being throughout the expedition, ensuring that he receives sufficient rest and regular veterinary care." },
      ],
      gallery: [
        { src: jeanLouisGalleryOne, alt: "Jean-Louis resting beneath a tree beside a country road" },
        { src: jeanLouisGalleryTwo, alt: "Jean-Louis walking along a gravel road surrounded by greenery" },
        { src: jeanLouisGalleryThree, alt: "Jean-Louis walking on a shaded village street" },
      ],
    },
  },
  {
    slug: "tram",
    kind: "person",
    name: "Trâm",
    age: "29 years",
    weight: "49 kg",
    origin: "Dalat",
    image: tramPortrait,
    imagePosition: "center bottom",
    zoomPortrait: true,
    mobileOrder: 2,
    profile: {
      subtitle: "Our energetic walking companion",
      fullOrigin: "Đà Lạt, Vietnam",
      gender: "Female",
      occupation: "General Manager of HOPE, Psychology Student and Entrepreneur",
      introductionTitle: "How Trâm Became a Member of Our Group",
      introduction: [
        "As the General Manager of HOPE, Trâm is closely connected to the mission behind the GoDonkey expedition. Alongside managing HOPE, she is studying psychology and running her own kombucha company.",
        "Her entrepreneurial spirit, curiosity and passion for mental health make her a valuable member of our team.",
      ],
      storyTitle: "Trâm’s Story: Why She Walks With Us",
      story: [
        "For Trâm, the expedition is an opportunity to discover her own country from a different perspective, connect with local communities and raise awareness about mental health and suicide prevention.",
        "Through her work at HOPE and her psychology studies, she understands the importance of listening, meaningful conversations and human connection.",
        "She brings positive energy to the group and always makes time for a good conversation. With Trâm around, there is rarely a quiet moment!",
      ],
      personality: [
        "Curious and open-minded",
        "Talkative and sociable",
        "Energetic and enthusiastic",
        "Caring and approachable",
        "Entrepreneurial and creative",
        "Emotionally expressive, with an occasional change of mood",
        "Always happy to have a conversation",
        "Enjoys discovering new things and meeting new people",
      ],
      lifestyle: [
        { title: "Food", icon: "fa-utensils", text: "Enjoys discovering local Vietnamese food, trying new flavours and, of course, drinking her own kombucha." },
        { title: "Rest", icon: "fa-bed", text: "Values moments of relaxation and taking time to recharge after a busy day." },
        { title: "Activity", icon: "fa-person-walking", text: "Enjoys exploring new places, meeting people, having meaningful conversations and discovering different cultures." },
        { title: "Personal Growth", icon: "fa-seedling", text: "Passionate about psychology, mental health and entrepreneurship. She enjoys learning, developing new ideas and challenging herself through new experiences." },
      ],
      gallery: [
        { src: tramGalleryLeft, alt: "Trâm standing beside a mountain-view guardrail" },
        { src: tramGalleryCenter, alt: "Trâm holding an artwork in a traditional wooden house" },
        { src: tramGalleryThree, alt: "Trâm sitting at a restaurant table" },
      ],
    },
  },
  {
    slug: "go",
    kind: "animal",
    name: "Go",
    age: "2 years",
    weight: "120 kg",
    origin: "Dalat",
    image: donkeyImage,
    imageAlt: "Go standing in a mountain landscape",
    imagePosition: "15% center",
    mobileOrder: 1,
    profile: {
      subtitle: "Our walking companion",
      fullOrigin: "Puppy Farm, Đà Lạt, Vietnam",
      gender: "Female",
      introductionTitle: "How Go Became a Member of Our Group",
      introduction: [
        "Go was born and raised at the Puppy Farm in Đà Lạt, a small animal farm that cares for donkeys and other rescued animals. When we planned the journey, the farm invited us to bring Go along, knowing her calm nature, good health and strong character.",
      ],
      storyTitle: "Go’s Story: Why She Walks With Us",
      story: [
        "Go is more than just a donkey on this journey. She represents connection, resilience and the healing power of animals.",
        "By walking with us from the south to the north of Vietnam, Go helps to start conversations about mental health, well-being and suicide prevention in schools and communities along the route.",
        "Her presence brings people together, creates smiles and reminds us that we are not alone on life’s journey.",
      ],
      personality: [
        "Calm and gentle",
        "Friendly and curious",
        "Patient and cooperative",
        "Confident on different trails",
        "Enjoys human company",
      ],
      lifestyle: [
        { title: "Diet", icon: "fa-utensils", text: "Mainly grass, hay and fresh greens, with clean water available at all times." },
        { title: "Rest", icon: "fa-bed", text: "Sleeps 8–12 hours per day, usually in a sheltered, safe and quiet space." },
        { title: "Activity", icon: "fa-person-walking", text: "Walks at a comfortable and steady pace (around 15–20 km per day), with regular breaks." },
        { title: "Care", icon: "fa-heart", text: "We closely monitor her health, weight, hooves and overall well-being throughout the expedition." },
      ],
      gallery: [
        { src: restingImage, alt: "A donkey resting in a quiet outdoor enclosure" },
        { src: grazingImage, alt: "A donkey grazing in a green field" },
        { src: donkeyRestImage, alt: "A donkey resting under shade outdoors" },
      ],
    },
  },
  {
    slug: "merijn",
    kind: "person",
    name: "Merijn",
    age: "41 years",
    weight: "100 kg",
    origin: "Eindhoven",
    image: merijnCardImage,
    imageAlt: "Merijn standing on a forest path",
    mobileOrder: 3,
    profile: {
      subtitle: "Founder and expedition initiator",
      fullName: "Merijn Aloisius Mattheijssen",
      fullOrigin: "Eindhoven, The Netherlands",
      gender: "Male",
      occupation: "Mathematics Teacher, Doctoral Candidate in Educational Psychology and Founder of HOPE",
      introductionTitle: "How Merijn Became a Member of Our Group",
      introduction: [
        "Merijn is the person behind the GoDonkey expedition. He came up with the idea of walking from the south to the north of Vietnam, combining his passion for adventure with a meaningful social mission.",
        "Having lived in Vietnam for more than ten years, he has developed a strong connection with the country, its culture and its people.",
        "As the founder of HOPE, he wanted to create an extraordinary journey that would raise awareness about mental health and suicide prevention throughout Vietnam.",
      ],
      storyTitle: "Merijn’s Story: Why He Walks With Us",
      story: [
        "As a mathematics teacher and doctoral candidate in Educational Psychology, Merijn is passionate about education, mental health and helping others develop their potential.",
        "Through the GoDonkey expedition, he hopes to encourage open conversations about mental health, reduce stigma and bring people together from different backgrounds.",
        "Merijn believes that life is about creating memories, stepping outside your comfort zone and making a positive difference. He is always ready for a new adventure, a good conversation or an unexpected party along the way.",
      ],
      personality: [
        "Adventurous and spontaneous",
        "Sociable and energetic",
        "Creative and entrepreneurial",
        "Determined and persistent",
        "Always up for a party",
        "Open-minded and curious",
        "Enjoys meeting new people",
        "Passionate about education and mental health",
        "Not afraid to take on unconventional challenges",
      ],
      lifestyle: [
        { title: "Music", icon: "fa-music", text: "Enjoys listening to music, playing the guitar and dancing. A good evening often includes music, laughter and great company." },
        { title: "Adventure", icon: "fa-compass", text: "Loves travelling, discovering new places, walking through nature and taking on challenges that push him outside his comfort zone." },
        { title: "Social Life", icon: "fa-users", text: "Enjoys spending time with friends, sharing a beer, attending parties and having meaningful conversations with people from different backgrounds." },
        { title: "Personal Growth", icon: "fa-seedling", text: "Passionate about education, psychology, entrepreneurship and developing projects that make a positive difference in society." },
      ],
      gallery: [
        { src: merijnGalleryLeft, alt: "Merijn smiling while playing bass guitar" },
        { src: merijnGalleryTwo, alt: "Merijn taking a group photo with friends" },
        { src: merijnGalleryThree, alt: "Merijn performing music in an open venue" },
      ],
    },
  },
  {
    slug: "em-oi",
    kind: "animal",
    name: "Em Oi",
    age: "2 years",
    weight: "4 kg",
    origin: "Danang",
    image: catCardImage,
    imageAlt: "Em Oi sitting by a window",
    mobileOrder: 5,
    profile: {
      subtitle: "Our little adventure companion",
      fullOrigin: "Đà Nẵng, Vietnam",
      gender: "Male",
      introductionTitle: "How Em Oi Became a Member of Our Group",
      introduction: [
        "Em Oi was found on the streets of Đà Nẵng. After being rescued and given a loving home, he became an important part of our family.",
        "When we started planning the GoDonkey expedition, we wanted him to be part of our adventure. Despite being the smallest member of our team, he has a special place in our hearts.",
      ],
      storyTitle: "Em Oi’s Story: Why He Travels With Us",
      story: [
        "Em Oi’s story is one of kindness, connection and second chances. From living on the streets of Đà Nẵng to becoming part of an extraordinary journey through Vietnam, he reminds us how important it is to care for one another.",
        "His companionship reflects the values behind our expedition: compassion, acceptance and the importance of feeling safe and loved.",
        "Throughout the journey, Em Oi will have his own comfortable and secure space in the cart, allowing him to enjoy the adventure at his own pace.",
      ],
      personality: [
        "Curious and observant",
        "Affectionate and loving",
        "Playful and adventurous",
        "Independent",
        "Enjoys human companionship",
        "Loves relaxing in warm and comfortable places",
      ],
      lifestyle: [
        { title: "Diet", icon: "fa-utensils", text: "Nutritious cat food, with fresh drinking water available at all times." },
        { title: "Rest", icon: "fa-bed", text: "Enjoys sleeping and relaxing in quiet, warm and comfortable places. He will have his own dedicated resting space in the cart." },
        { title: "Activity", icon: "fa-paw", text: "Enjoys exploring his surroundings, playing and observing the world around him. During the expedition, he will be able to explore safely under supervision." },
        { title: "Care", icon: "fa-heart", text: "We will closely monitor his health, nutrition, comfort and overall well-being throughout the expedition. His safety and happiness will always take priority." },
      ],
      gallery: [
        { src: emOiGalleryOne, alt: "Em Oi looking out through a car window" },
        { src: emOiGalleryTwo, alt: "Em Oi resting on a soft blanket" },
        { src: emOiGalleryThree, alt: "Em Oi looking out beside a window" },
      ],
    },
  },
];
