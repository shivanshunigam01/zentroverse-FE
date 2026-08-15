/** Admin-configurable ASD location master — map to district & state. */
export type AsdLocation = {
  id: string;
  label: string;
  district: string;
  state: "Bihar" | "Jharkhand";
};

export const STATES = ["Bihar", "Jharkhand"] as const;

export const BIHAR_DISTRICTS = [
  "Araria",
  "Arwal",
  "Aurangabad",
  "Banka",
  "Begusarai",
  "Bhagalpur",
  "Bhojpur",
  "Buxar",
  "Darbhanga",
  "East Champaran",
  "Gaya",
  "Gopalganj",
  "Jamui",
  "Jehanabad",
  "Kaimur",
  "Katihar",
  "Khagaria",
  "Kishanganj",
  "Lakhisarai",
  "Madhepura",
  "Madhubani",
  "Munger",
  "Muzaffarpur",
  "Nalanda",
  "Nawada",
  "Patna",
  "Purnia",
  "Rohtas",
  "Saharsa",
  "Samastipur",
  "Saran",
  "Sheikhpura",
  "Sheohar",
  "Sitamarhi",
  "Siwan",
  "Supaul",
  "Vaishali",
  "West Champaran",
] as const;

export const JHARKHAND_DISTRICTS = [
  "Bokaro",
  "Chatra",
  "Deoghar",
  "Dhanbad",
  "Dumka",
  "East Singhbhum",
  "Garhwa",
  "Giridih",
  "Godda",
  "Gumla",
  "Hazaribagh",
  "Jamtara",
  "Khunti",
  "Koderma",
  "Latehar",
  "Lohardaga",
  "Pakur",
  "Palamu",
  "Ramgarh",
  "Ranchi",
  "Sahebganj",
  "Seraikela Kharsawan",
  "Simdega",
  "West Singhbhum",
] as const;

export const CITIES_BY_DISTRICT: Record<string, string[]> = {
  Araria: ["Araria", "Forbesganj", "Jokihat", "Raniganj"],
  Arwal: ["Arwal", "Karpi", "Kurtha"],
  Aurangabad: ["Aurangabad", "Daudnagar", "Obra", "Nabinagar"],
  Banka: ["Banka", "Amarpur", "Barahat", "Katoria"],
  Begusarai: ["Begusarai", "Bakhri", "Balia", "Teghra"],
  Bhagalpur: ["Bhagalpur", "Kahalgaon", "Sultanganj", "Naugachia"],
  Bhojpur: ["Arrah", "Piro", "Jagdishpur", "Koilwar"],
  Buxar: ["Buxar", "Dumraon", "Chausa", "Rajpur"],
  Darbhanga: ["Darbhanga", "Benipur", "Baheri", "Keoti"],
  "East Champaran": ["Motihari", "Raxaul", "Chakia", "Dhaka", "Areraj"],
  Gaya: ["Gaya", "Bodh Gaya", "Tekari", "Sherghati", "Wazirganj"],
  Gopalganj: ["Gopalganj", "Hathua", "Barauli", "Kuchaikote"],
  Jamui: ["Jamui", "Jhajha", "Sikandra", "Chakai"],
  Jehanabad: ["Jehanabad", "Makhdumpur", "Ghoshi", "Modanganj"],
  Kaimur: ["Bhabua", "Mohania", "Kudra", "Chainpur"],
  Katihar: ["Katihar", "Manihari", "Barsoi", "Falka"],
  Khagaria: ["Khagaria", "Gogri Jamalpur", "Parbatta", "Mansi"],
  Kishanganj: ["Kishanganj", "Thakurganj", "Pothia", "Bahadurganj"],
  Lakhisarai: ["Lakhisarai", "Barahiya", "Surajgarha", "Halsi"],
  Madhepura: ["Madhepura", "Murliganj", "Alamnagar", "Singheshwar"],
  Madhubani: ["Madhubani", "Jhanjharpur", "Benipatti", "Rajnagar"],
  Munger: ["Munger", "Jamalpur", "Tarapur", "Kharagpur"],
  Muzaffarpur: ["Muzaffarpur", "Kanti", "Motipur", "Saraiya"],
  Nalanda: ["Bihar Sharif", "Rajgir", "Hilsa", "Islampur", "Silao"],
  Nawada: ["Nawada", "Rajauli", "Hisua", "Warisaliganj"],
  Patna: ["Patna", "Danapur", "Phulwari Sharif", "Bihta", "Fatuha", "Masaurhi"],
  Purnia: ["Purnia", "Banmankhi", "Dagarua", "Kasba"],
  Rohtas: ["Sasaram", "Dehri", "Bikramganj", "Kochas", "Nokha"],
  Saharsa: ["Saharsa", "Simri Bakhtiarpur", "Mahishi", "Sonbarsa"],
  Samastipur: ["Samastipur", "Rosera", "Dalsinghsarai", "Patori"],
  Saran: ["Chhapra", "Marhaura", "Sonpur", "Revelganj", "Ekma"],
  Sheikhpura: ["Sheikhpura", "Barbigha", "Ariari"],
  Sheohar: ["Sheohar", "Purnahiya", "Tariyani"],
  Sitamarhi: ["Sitamarhi", "Bairgania", "Pupri", "Runnisaidpur"],
  Siwan: ["Siwan", "Maharajganj", "Mairwa", "Guthani"],
  Supaul: ["Supaul", "Birpur", "Triveniganj", "Nirmali"],
  Vaishali: ["Hajipur", "Mahua", "Lalganj", "Mahnar", "Raghopur"],
  "West Champaran": ["Bettiah", "Narkatiaganj", "Bagaha", "Chanpatia", "Ramnagar"],
  Bokaro: ["Bokaro", "Chas", "Phusro", "Gomia"],
  Chatra: ["Chatra", "Simaria", "Pratappur"],
  Deoghar: ["Deoghar", "Madhupur", "Mohanpur"],
  Dhanbad: ["Dhanbad", "Jharia", "Sindri", "Katras"],
  Dumka: ["Dumka", "Jama", "Shikaripara"],
  "East Singhbhum": ["Jamshedpur", "Ghatshila", "Chakulia", "Ghatsila"],
  Garhwa: ["Garhwa", "Nagar Untari", "Bhawnathpur"],
  Giridih: ["Giridih", "Bagodar", "Dumri"],
  Godda: ["Godda", "Mahagama", "Pathargama"],
  Gumla: ["Gumla", "Chainpur", "Basia"],
  Hazaribagh: ["Hazaribagh", "Ramgarh", "Barkagaon"],
  Jamtara: ["Jamtara", "Mihijam", "Nala"],
  Khunti: ["Khunti", "Torpa", "Murhu"],
  Koderma: ["Koderma", "Jhumri Tilaiya", "Domchanch"],
  Latehar: ["Latehar", "Chandwa", "Garhwa Road"],
  Lohardaga: ["Lohardaga", "Kuru", "Senha"],
  Pakur: ["Pakur", "Maheshpur", "Hiranpur"],
  Palamu: ["Daltonganj", "Medininagar", "Hussainabad"],
  Ramgarh: ["Ramgarh", "Mandu", "Patratu"],
  Ranchi: ["Ranchi", "Kanke", "Bundu", "Tatisilwai"],
  Sahebganj: ["Sahebganj", "Rajmahal", "Barharwa"],
  "Seraikela Kharsawan": ["Seraikela", "Chandil", "Kandra"],
  Simdega: ["Simdega", "Kolebira", "Thethaitangar"],
  "West Singhbhum": ["Chaibasa", "Jagannathpur", "Manoharpur"],
};

export const DISTRICTS_BY_STATE: Record<(typeof STATES)[number], readonly string[]> = {
  Bihar: BIHAR_DISTRICTS,
  Jharkhand: JHARKHAND_DISTRICTS,
};

export function getCitiesForDistrict(state: string, district: string): string[] {
  if (!state || !district) return [];
  const cities = CITIES_BY_DISTRICT[district];
  return cities ? [...cities].sort((a, b) => a.localeCompare(b)) : [district];
}

export const ASD_LOCATIONS: AsdLocation[] = [
  { id: "patna-sd", label: "Patna Sub-Dealership", district: "Patna", state: "Bihar" },
  { id: "gaya-sd", label: "Gaya Sub-Dealership", district: "Gaya", state: "Bihar" },
  { id: "muzaffarpur-sd", label: "Muzaffarpur Sub-Dealership", district: "Muzaffarpur", state: "Bihar" },
  { id: "bhagalpur-sd", label: "Bhagalpur Sub-Dealership", district: "Bhagalpur", state: "Bihar" },
  { id: "darbhanga-sd", label: "Darbhanga Sub-Dealership", district: "Darbhanga", state: "Bihar" },
  { id: "purnia-sd", label: "Purnia Sub-Dealership", district: "Purnia", state: "Bihar" },
  { id: "arrah-sd", label: "Arrah Sub-Dealership", district: "Bhojpur", state: "Bihar" },
  { id: "begusarai-sd", label: "Begusarai Sub-Dealership", district: "Begusarai", state: "Bihar" },
  { id: "ranchi-sd", label: "Ranchi Sub-Dealership", district: "Ranchi", state: "Jharkhand" },
  { id: "jamshedpur-sd", label: "Jamshedpur Sub-Dealership", district: "East Singhbhum", state: "Jharkhand" },
  { id: "dhanbad-sd", label: "Dhanbad Sub-Dealership", district: "Dhanbad", state: "Jharkhand" },
  { id: "bokaro-sd", label: "Bokaro Sub-Dealership", district: "Bokaro", state: "Jharkhand" },
  { id: "deoghar-sd", label: "Deoghar Sub-Dealership", district: "Deoghar", state: "Jharkhand" },
  { id: "hazaribagh-sd", label: "Hazaribagh Sub-Dealership", district: "Hazaribagh", state: "Jharkhand" },
];

export const BUSINESS_TYPES = [
  "Two-Wheeler Dealer",
  "Auto Parts / Spares",
  "Tyre Dealer",
  "Battery Dealer",
  "Tractor / Agri Equipment",
  "EV / E-Rickshaw",
  "Petrol Pump",
  "Automobile Workshop",
  "Finance / Insurance",
  "Electronics / Retail",
  "Other Existing Business",
  "New Entrepreneur",
] as const;

export const AUTOMOTIVE_BUSINESS_TYPES = new Set<string>([
  "Two-Wheeler Dealer",
  "Auto Parts / Spares",
  "Tyre Dealer",
  "Battery Dealer",
  "Tractor / Agri Equipment",
  "EV / E-Rickshaw",
  "Automobile Workshop",
]);

export const YEARS_IN_BUSINESS = [
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5–10 years",
  "More than 10 years",
] as const;

export const INVESTMENT_CAPACITY = [
  "Below ₹5 Lakh",
  "₹5–10 Lakh",
  "₹10–15 Lakh",
  "₹15–25 Lakh",
  "Above ₹25 Lakh",
] as const;

export const SPACE_STATUS = [
  "Own space available",
  "Rented space available",
  "Can arrange suitable space",
  "Currently not available",
] as const;

export const SPACE_SIZE = [
  "Below 500 sq.ft.",
  "500–1000 sq.ft.",
  "1000–1500 sq.ft.",
  "1500–2500 sq.ft.",
  "Above 2500 sq.ft.",
  "Not sure",
] as const;

export const FRONTAGE = [
  "Below 10 ft",
  "10–15 ft",
  "15–20 ft",
  "Above 20 ft",
  "Not sure",
] as const;

export const START_TIMELINE = [
  "Immediately",
  "Within 1 Month",
  "1–3 Months",
  "3–6 Months",
  "More than 6 Months",
] as const;

export const CONSENT_POLICY_VERSION = "bajaj-asd-v1";

export function findAsdLocation(id: string): AsdLocation | undefined {
  return ASD_LOCATIONS.find((l) => l.id === id);
}

export function resolveLocationFromQuery(raw: string | null): string | undefined {
  if (!raw?.trim()) return undefined;
  const q = raw.trim().toLowerCase();
  const byId = ASD_LOCATIONS.find((l) => l.id.toLowerCase() === q);
  if (byId) return byId.id;
  const byLabel = ASD_LOCATIONS.find((l) => l.label.toLowerCase().includes(q));
  return byLabel?.id;
}
