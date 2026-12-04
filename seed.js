const NAMES = ["Aarav","Ananya","Ishaan","Meera","Kabir","Diya","Rohan","Saanvi","Vihaan","Tara","Arjun","Naina","Dev","Riya","Kunal","Pooja","Aditya","Sneha","Rahul","Kavya","Neil","Isha","Yash","Mira","Veer","Anika","Sahil","Zoya","Karan","Leela","Om","Nisha"];
const PLACES = ["IIT Bombay","Delhi University","BITS Pilani","Bangalore","St. Xavier's, Kolkata","IIM Ahmedabad","Pune","Christ University","Hyderabad","NIT Trichy","Jadavpur University","Mumbai"];
const INTERESTS = ["Coffee","Indie music","Football","Photography","Hiking","Stand-up comedy","Anime","Chess","Cooking","Poetry","Gaming","Travel","Yoga","Startups","Cricket","Film","Painting","Dancing","Podcasts","Books"];
const BIOS = [
  "Will rate your playlist honestly.",
  "Chai over coffee, always. Fight me.",
  "Looking for someone to split fries with.",
  "Probably at a bookstore right now.",
  "Weekend trekker, weekday overthinker.",
  "Good at trivia, bad at replying fast.",
  "Ask me about my sourdough starter.",
  "Here for the memes and the long walks."
];

export function buildSeed() {
  // Profiles that already liked the logged-in user (server-side only, never sent to the client).
  // The first one is the 3rd card in the feed so a match is easy to demo.
  const likedMe = new Set([2, 5, 9, 13, 18, 22, 27, 30]);
  const profiles = NAMES.map((name, i) => ({
    id: `p${i + 1}`,
    name,
    age: 19 + ((i * 7) % 8),
    photo: `https://picsum.photos/seed/coy-${i + 1}/600/800`,
    bio: BIOS[i % BIOS.length],
    place: PLACES[(i * 5) % PLACES.length],
    interests: [0, 1, 2].map((k) => INTERESTS[(i * 3 + k * 7) % INTERESTS.length]),
    likedMe: likedMe.has(i),
  }));
  return { profiles, swipes: {}, matches: [] };
}
