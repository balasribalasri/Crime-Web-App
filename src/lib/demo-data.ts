// Realistic demo data shown on dashboard, alerts feed, and map when DB is empty.
// Used to make the project look populated for demos and viva presentations.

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
  {
    id: "demo-1", reporter_name: "Gobika R", avatar_seed: "Gobika",
    title: "Mobile snatched near bus stop", crime_type: "Theft",
    description: "Two men on a black bike snatched a phone from a pedestrian near the Anna Nagar bus stop and fled towards 2nd Avenue. Please stay alert if you walk through that stretch after 8pm.",
    location: "Anna Nagar 2nd Avenue", area: "Anna Nagar", city: "Chennai",
    date_time: ago(2),
    image_url: img("photo-1551836022-d5d88e9218df"),
    status: "approved", latitude: 13.0850, longitude: 80.2101,
  },
  {
    id: "demo-2", reporter_name: "Logi S", avatar_seed: "Logi",
    title: "Bike stolen from parking lot", crime_type: "Vehicle Theft",
    description: "Royal Enfield Classic 350 (TN-22) stolen from the apartment basement parking between 1am and 5am. CCTV shows two suspects with a master key.",
    location: "VGP Selva Nagar", area: "Velachery", city: "Chennai",
    date_time: ago(6),
    image_url: img("photo-1558981806-ec527fa84c39"),
    status: "approved", latitude: 12.9810, longitude: 80.2180,
  },
  {
    id: "demo-3", reporter_name: "Kavin M", avatar_seed: "Kavin",
    title: "UPI fraud — fake delivery call", crime_type: "Cyber Fraud",
    description: "Received a call posing as a courier executive asking to scan a QR code to 'confirm delivery'. ₹18,400 debited within seconds. Reporting so neighbours don't fall for the same script.",
    location: "DLF IT Park Road", area: "Ramapuram", city: "Chennai",
    date_time: ago(10),
    image_url: img("photo-1563013544-824ae1b704d3"),
    status: "approved", latitude: 13.0339, longitude: 80.1820,
  },
  {
    id: "demo-4", reporter_name: "Madhu K", avatar_seed: "Madhu",
    title: "Chain snatching — morning walk", crime_type: "Theft",
    description: "Gold chain snatched from an elderly woman near the temple at around 6:15am. Suspect wore a helmet and rode a red Pulsar. Please avoid the lane until further notice.",
    location: "Temple Street", area: "T Nagar", city: "Chennai",
    date_time: ago(14),
    image_url: img("photo-1517423440428-a5a00ad493e8"),
    status: "approved", latitude: 13.0418, longitude: 80.2341,
  },
  {
    id: "demo-5", reporter_name: "Priya N", avatar_seed: "Priya",
    title: "Suspicious activity near school", crime_type: "Suspicious Activity",
    description: "An unknown white sedan has been parked outside the school gate for three days with two men inside. School security has been notified — sharing here for awareness.",
    location: "Adyar Signal", area: "Adyar", city: "Chennai",
    date_time: ago(18),
    image_url: img("photo-1605514449459-068f2f0bfcfc"),
    status: "approved", latitude: 13.0067, longitude: 80.2570,
  },
  {
    id: "demo-6", reporter_name: "Surya P", avatar_seed: "Surya",
    title: "House break-in attempt", crime_type: "Burglary",
    description: "Two suspects attempted to break the back door of a vacant house at midnight. Neighbours' security lights triggered and they fled. Police complaint filed at E4.",
    location: "Besant Avenue", area: "Besant Nagar", city: "Chennai",
    date_time: ago(24),
    image_url: img("photo-1582213782179-e0d53f98f2ca"),
    status: "approved", latitude: 12.9986, longitude: 80.2667,
  },
  {
    id: "demo-7", reporter_name: "Ajay V", avatar_seed: "Ajay",
    title: "Missing person — 16y boy", crime_type: "Missing Person",
    description: "Karthik, 16, last seen leaving for tuition at 5:30pm wearing a blue shirt and black backpack. Anyone with information please contact the family or local station.",
    location: "Kilpauk Garden Road", area: "Kilpauk", city: "Chennai",
    date_time: ago(30),
    image_url: img("photo-1521791136064-7986c2920216"),
    status: "approved", latitude: 13.0760, longitude: 80.2410,
  },
  {
    id: "demo-8", reporter_name: "Keerthana B", avatar_seed: "Keerthana",
    title: "ATM skimmer device found", crime_type: "Fraud",
    description: "Noticed a loose attachment on the card slot of the corner ATM. Bank confirmed it as a skimmer. Avoid using that machine until the bank replaces the unit.",
    location: "100 Feet Road ATM", area: "Vadapalani", city: "Chennai",
    date_time: ago(36),
    image_url: img("photo-1559526324-c1f275fbfa32"),
    status: "approved", latitude: 13.0501, longitude: 80.2120,
  },
  {
    id: "demo-9", reporter_name: "Harish T", avatar_seed: "Harish",
    title: "Vandalism at community park", crime_type: "Vandalism",
    description: "Park benches and play equipment damaged overnight. Looks like a group of 4-5 youths. CCTV footage shared with the residents' association.",
    location: "Phoenix Park", area: "Velachery", city: "Chennai",
    date_time: ago(42),
    image_url: img("photo-1573166364524-d9dbfd8bdf83"),
    status: "approved", latitude: 12.9755, longitude: 80.2210,
  },
  {
    id: "demo-10", reporter_name: "Nivetha A", avatar_seed: "Nivetha",
    title: "Harassment — auto driver", crime_type: "Harassment",
    description: "An auto driver (TN-09 XX 4421) refused to drop off and demanded extra, then turned aggressive. Sharing the registration so others can avoid hailing that vehicle.",
    location: "Pondy Bazaar", area: "T Nagar", city: "Chennai",
    date_time: ago(48),
    image_url: img("photo-1517490232338-06b912a786b5"),
    status: "approved", latitude: 13.0405, longitude: 80.2370,
  },
];

export function avatarUrl(seed: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundType=gradientLinear&backgroundColor=f59e0b,ef4444,8b5cf6,3b82f6,10b981`;
}
