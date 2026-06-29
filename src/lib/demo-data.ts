// Realistic demo data shown on dashboard, alerts feed, and map when DB is empty.
// Spread across Tamil Nadu districts so the state map looks populated.

export type DemoReport = {
  id: string;
  reporter_name: string;
  avatar_seed: string;
  title: string;
  crime_type: string;
  description: string;
  location: string;
  area: string;
  city: string;
  date_time: string;
  image_url: string;
  status: "approved";
  latitude: number;
  longitude: number;
};

const img = (seed: string) =>
  `https://images.unsplash.com/${seed}?auto=format&fit=crop&w=900&q=70`;

const ago = (h: number) => new Date(Date.now() - h * 3600 * 1000).toISOString();

export const DEMO_REPORTS: DemoReport[] = [
  { id: "demo-1", reporter_name: "Gobika R", avatar_seed: "Gobika", title: "Mobile snatched near bus stop", crime_type: "Mobile Theft",
    description: "Two men on a black bike snatched a phone from a pedestrian near the Anna Nagar bus stop and fled towards 2nd Avenue.",
    location: "Anna Nagar 2nd Avenue", area: "Anna Nagar", city: "Chennai", date_time: ago(2),
    image_url: img("photo-1551836022-d5d88e9218df"), status: "approved", latitude: 13.0850, longitude: 80.2101 },
  { id: "demo-2", reporter_name: "Logi S", avatar_seed: "Logi", title: "Bike stolen from parking lot", crime_type: "Vehicle Theft",
    description: "Royal Enfield Classic 350 stolen from the apartment basement parking between 1am and 5am. CCTV shows two suspects.",
    location: "RS Puram", area: "RS Puram", city: "Coimbatore", date_time: ago(6),
    image_url: img("photo-1558981806-ec527fa84c39"), status: "approved", latitude: 11.0028, longitude: 76.9568 },
  { id: "demo-3", reporter_name: "Kavin M", avatar_seed: "Kavin", title: "UPI fraud — fake delivery call", crime_type: "Cyber Fraud",
    description: "Caller posed as a courier executive asking to scan a QR. ₹18,400 debited within seconds.",
    location: "Goripalayam", area: "Goripalayam", city: "Madurai", date_time: ago(10),
    image_url: img("photo-1563013544-824ae1b704d3"), status: "approved", latitude: 9.9252, longitude: 78.1198 },
  { id: "demo-4", reporter_name: "Madhu K", avatar_seed: "Madhu", title: "Chain snatching — morning walk", crime_type: "Chain Snatching",
    description: "Gold chain snatched from an elderly woman near the temple at around 6:15am.",
    location: "Srirangam", area: "Srirangam", city: "Tiruchirappalli", date_time: ago(14),
    image_url: img("photo-1517423440428-a5a00ad493e8"), status: "approved", latitude: 10.8634, longitude: 78.6890 },
  { id: "demo-5", reporter_name: "Priya N", avatar_seed: "Priya", title: "Suspicious activity near school", crime_type: "Suspicious Activity",
    description: "An unknown white sedan has been parked outside the school gate for three days with two men inside.",
    location: "Five Roads", area: "Five Roads", city: "Salem", date_time: ago(18),
    image_url: img("photo-1605514449459-068f2f0bfcfc"), status: "approved", latitude: 11.6643, longitude: 78.1460 },
  { id: "demo-6", reporter_name: "Surya P", avatar_seed: "Surya", title: "House break-in attempt", crime_type: "House Theft",
    description: "Two suspects attempted to break the back door of a vacant house at midnight. Neighbours' lights triggered.",
    location: "Palayamkottai", area: "Palayamkottai", city: "Tirunelveli", date_time: ago(24),
    image_url: img("photo-1582213782179-e0d53f98f2ca"), status: "approved", latitude: 8.7139, longitude: 77.7567 },
  { id: "demo-7", reporter_name: "Ajay V", avatar_seed: "Ajay", title: "Missing person — 16y boy", crime_type: "Missing Person",
    description: "Karthik, 16, last seen leaving for tuition at 5:30pm wearing a blue shirt and black backpack.",
    location: "Brough Road", area: "Brough Road", city: "Erode", date_time: ago(30),
    image_url: img("photo-1521791136064-7986c2920216"), status: "approved", latitude: 11.3410, longitude: 77.7172 },
  { id: "demo-8", reporter_name: "Keerthana B", avatar_seed: "Keerthana", title: "ATM skimmer device found", crime_type: "Cyber Fraud",
    description: "Noticed a loose attachment on the card slot of the corner ATM. Bank confirmed it as a skimmer.",
    location: "Katpadi", area: "Katpadi", city: "Vellore", date_time: ago(36),
    image_url: img("photo-1559526324-c1f275fbfa32"), status: "approved", latitude: 12.9716, longitude: 79.1588 },
  { id: "demo-9", reporter_name: "Harish T", avatar_seed: "Harish", title: "Vandalism at community park", crime_type: "Suspicious Activity",
    description: "Park benches and play equipment damaged overnight. CCTV footage shared with the residents' association.",
    location: "Big Bazaar Street", area: "Big Bazaar Street", city: "Thanjavur", date_time: ago(42),
    image_url: img("photo-1573166364524-d9dbfd8bdf83"), status: "approved", latitude: 10.7870, longitude: 79.1378 },
  { id: "demo-10", reporter_name: "Nivetha A", avatar_seed: "Nivetha", title: "Harassment — auto driver", crime_type: "Suspicious Activity",
    description: "An auto driver refused to drop off and turned aggressive. Sharing the registration so others can avoid it.",
    location: "Bryant Nagar", area: "Bryant Nagar", city: "Thoothukudi", date_time: ago(48),
    image_url: img("photo-1517490232338-06b912a786b5"), status: "approved", latitude: 8.7642, longitude: 78.1348 },
  { id: "demo-11", reporter_name: "Dinesh R", avatar_seed: "Dinesh", title: "Two-wheeler theft outside hospital", crime_type: "Bike Theft",
    description: "TVS Jupiter (TN 57) stolen between 11am-1pm from the hospital visitor parking.",
    location: "Begumpur", area: "Begumpur", city: "Dindigul", date_time: ago(50),
    image_url: img("photo-1558981403-c5f9899a28bc"), status: "approved", latitude: 10.3624, longitude: 77.9695 },
  { id: "demo-12", reporter_name: "Sneha L", avatar_seed: "Sneha", title: "Road accident — hit and run", crime_type: "Accident",
    description: "Lorry hit a two-wheeler near the highway turn and fled. Victim shifted to GH.",
    location: "Karur Bypass", area: "Karur Bypass", city: "Karur", date_time: ago(54),
    image_url: img("photo-1597007030739-6d2e7172ee6c"), status: "approved", latitude: 10.9601, longitude: 78.0766 },
  { id: "demo-13", reporter_name: "Mohan S", avatar_seed: "Mohan", title: "Power tools stolen from shop", crime_type: "House Theft",
    description: "Hardware shop break-in — tools worth ₹2L missing. Shutter found cut.",
    location: "Pallipalayam", area: "Pallipalayam", city: "Namakkal", date_time: ago(60),
    image_url: img("photo-1581094271901-8022df4466f9"), status: "approved", latitude: 11.2189, longitude: 77.7929 },
  { id: "demo-14", reporter_name: "Aarthi V", avatar_seed: "Aarthi", title: "Online job offer scam", crime_type: "Cyber Fraud",
    description: "Lost ₹35,000 to a fake work-from-home offer asking for registration fee. Reported on 1930.",
    location: "Big Kanchipuram", area: "Big Kanchipuram", city: "Kanchipuram", date_time: ago(66),
    image_url: img("photo-1573164574572-cb89e39749b4"), status: "approved", latitude: 12.8342, longitude: 79.7036 },
  { id: "demo-15", reporter_name: "Raj K", avatar_seed: "Raj", title: "Pickpocketing at bus stand", crime_type: "Mobile Theft",
    description: "Wallet and phone lifted in a crowded boarding queue at the main bus stand.",
    location: "Manjakuppam", area: "Manjakuppam", city: "Cuddalore", date_time: ago(72),
    image_url: img("photo-1573497019418-b400bb3ab074"), status: "approved", latitude: 11.7480, longitude: 79.7714 },
  { id: "demo-16", reporter_name: "Vimala S", avatar_seed: "Vimala", title: "Cattle theft from farm", crime_type: "House Theft",
    description: "Two cows missing from the dairy farm overnight. Suspected truck movement.",
    location: "Pennagaram", area: "Pennagaram", city: "Dharmapuri", date_time: ago(78),
    image_url: img("photo-1500595046743-cd271d694d30"), status: "approved", latitude: 12.1281, longitude: 78.1583 },
  { id: "demo-17", reporter_name: "Bala G", avatar_seed: "Bala", title: "Suspicious drone sighting", crime_type: "Suspicious Activity",
    description: "Drone hovered over residential rooftops for 20 mins around 9pm. Local police informed.",
    location: "Hosur", area: "Hosur", city: "Krishnagiri", date_time: ago(84),
    image_url: img("photo-1473968512647-3e447244af8f"), status: "approved", latitude: 12.7409, longitude: 77.8253 },
  { id: "demo-18", reporter_name: "Latha N", avatar_seed: "Latha", title: "Missing elderly woman", crime_type: "Missing Person",
    description: "Saraswathi, 72, walked out at noon and hasn't returned. Wearing green saree.",
    location: "Karaikudi", area: "Karaikudi", city: "Sivagangai", date_time: ago(90),
    image_url: img("photo-1544005313-94ddf0286df2"), status: "approved", latitude: 10.0668, longitude: 78.7752 },
  { id: "demo-19", reporter_name: "Senthil K", avatar_seed: "Senthil", title: "Burglary at jewellery shop", crime_type: "House Theft",
    description: "Shutter broken at 3am, ornaments missing. CCTV footage handed to police.",
    location: "Aruppukottai", area: "Aruppukottai", city: "Virudhunagar", date_time: ago(96),
    image_url: img("photo-1611224923853-80b023f02d71"), status: "approved", latitude: 9.5085, longitude: 78.1014 },
  { id: "demo-20", reporter_name: "Devi P", avatar_seed: "Devi", title: "Fishing boat equipment stolen", crime_type: "Vehicle Theft",
    description: "Outboard motor and nets stolen from anchored boat at the harbour.",
    location: "Ramanathapuram", area: "Ramanathapuram", city: "Ramanathapuram", date_time: ago(102),
    image_url: img("photo-1502920917128-1aa500764cbd"), status: "approved", latitude: 9.3639, longitude: 78.8395 },
  { id: "demo-21", reporter_name: "Karthi M", avatar_seed: "Karthi", title: "Tourist scam — fake guide", crime_type: "Cyber Fraud",
    description: "Tourists overcharged ₹4500 by a man posing as a licensed Nilgiris guide.",
    location: "Ooty Botanical Gardens", area: "Ooty", city: "Nilgiris", date_time: ago(108),
    image_url: img("photo-1518684079-3c830dcef090"), status: "approved", latitude: 11.4102, longitude: 76.6950 },
  { id: "demo-22", reporter_name: "Saranya R", avatar_seed: "Saranya", title: "Textile godown break-in", crime_type: "House Theft",
    description: "Knit-wear consignment stolen from a godown near the railway yard.",
    location: "Avinashi Road", area: "Avinashi Road", city: "Tiruppur", date_time: ago(114),
    image_url: img("photo-1556228720-195a672e8a03"), status: "approved", latitude: 11.1085, longitude: 77.3411 },
  { id: "demo-23", reporter_name: "Vijay A", avatar_seed: "Vijay", title: "Sand lorry rash driving", crime_type: "Accident",
    description: "Overloaded sand lorry forced two-wheelers off the road. RTO complaint filed.",
    location: "Sendurai", area: "Sendurai", city: "Ariyalur", date_time: ago(120),
    image_url: img("photo-1597348989645-46b190ce4918"), status: "approved", latitude: 11.2150, longitude: 79.0560 },
  { id: "demo-24", reporter_name: "Meena S", avatar_seed: "Meena", title: "Phishing SMS — bank account", crime_type: "Cyber Fraud",
    description: "SMS with fake KYC link drained ₹62,000 from a senior citizen's account.",
    location: "Velipalayam", area: "Velipalayam", city: "Nagapattinam", date_time: ago(126),
    image_url: img("photo-1614680376408-81e91ffe3db7"), status: "approved", latitude: 10.7660, longitude: 79.8420 },
  { id: "demo-25", reporter_name: "Rohit V", avatar_seed: "Rohit", title: "Auto rickshaw missing", crime_type: "Vehicle Theft",
    description: "Auto (TN 81) parked outside owner's house missing since morning.",
    location: "Mayiladuthurai Town", area: "Mayiladuthurai Town", city: "Mayiladuthurai", date_time: ago(132),
    image_url: img("photo-1597007030739-6d2e7172ee6c"), status: "approved", latitude: 11.1018, longitude: 79.6552 },
  { id: "demo-26", reporter_name: "Anitha J", avatar_seed: "Anitha", title: "Money lending fraud", crime_type: "Cyber Fraud",
    description: "App-based loan agents threatening borrower with morphed photos.",
    location: "Tenkasi Main", area: "Tenkasi Main", city: "Tenkasi", date_time: ago(138),
    image_url: img("photo-1450101499163-c8848c66ca85"), status: "approved", latitude: 8.9594, longitude: 77.3152 },
  { id: "demo-27", reporter_name: "Prakash T", avatar_seed: "Prakash", title: "Bike snatching attempt", crime_type: "Bike Theft",
    description: "Two-wheeler thief attempt foiled by passers-by near the railway station.",
    location: "Ranipet New Town", area: "Ranipet New Town", city: "Ranipet", date_time: ago(144),
    image_url: img("photo-1558981806-ec527fa84c39"), status: "approved", latitude: 12.9249, longitude: 79.3308 },
  { id: "demo-28", reporter_name: "Geetha K", avatar_seed: "Geetha", title: "Drunken brawl outside hotel", crime_type: "Suspicious Activity",
    description: "Group of 5 men in heated argument outside a hotel at 1am. Police dispersed them.",
    location: "Chengalpattu East", area: "Chengalpattu East", city: "Chengalpattu", date_time: ago(150),
    image_url: img("photo-1517490232338-06b912a786b5"), status: "approved", latitude: 12.6928, longitude: 79.9756 },
];

export function avatarUrl(seed: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundType=gradientLinear&backgroundColor=f59e0b,ef4444,8b5cf6,3b82f6,10b981`;
}

// Tamil Nadu bounds for map fitting
export const TN_BOUNDS = {
  north: 13.6,
  south: 8.0,
  east: 80.4,
  west: 76.2,
};
export const TN_CENTER = { lat: 11.05, lng: 78.65 };

// Emergency helpline numbers shown on dashboard
export const EMERGENCY_NUMBERS = [
  { name: "Police", number: "100", color: "from-blue-600 to-indigo-700", icon: "shield" },
  { name: "Fire & Rescue", number: "101", color: "from-orange-500 to-red-600", icon: "flame" },
  { name: "Ambulance", number: "108", color: "from-rose-500 to-pink-600", icon: "ambulance" },
  { name: "Women Helpline", number: "181", color: "from-fuchsia-500 to-purple-600", icon: "heart" },
  { name: "Cyber Crime", number: "1930", color: "from-cyan-500 to-blue-600", icon: "globe" },
  { name: "Child Helpline", number: "1098", color: "from-emerald-500 to-teal-600", icon: "baby" },
  { name: "Disaster Mgmt", number: "1070", color: "from-amber-500 to-orange-600", icon: "alert" },
] as const;
