/* =========================================================
   SITE DATA — edit this file to update the website.
   Last checked: December 5, 2026
   ========================================================= */

window.SITE = {
  // The site's public web address, used by the share buttons. Update once you have your domain.
  siteUrl: "https://hamiltondogparks.ca/",
  // Your Facebook page link, e.g. "https://www.facebook.com/hamiltondogparks". The Follow button appears once set.
  facebookUrl: "https://www.facebook.com/profile.php?id=61597186952819",
  // Your Instagram page link, e.g. "https://www.instagram.com/hamiltondogparks/". Leave empty until it exists:
  // the Instagram buttons stay hidden and "coming soon" shows instead. Paste the link here to switch them on.
  instagramUrl: "",
  // Optional: a Google Form with a file-upload question for photo submissions (you approve each one before it goes up).
  photoFormUrl: "",
  // Paste your GoFundMe (or other) campaign link here when it is live.
  fundraiserUrl: "",
  fundraiserGoal: "Spay and neuter for Hamilton's community cat colonies",
  lastChecked: "December 5, 2026",
  // Ward boundaries file for "Find my ward" (download from Open Hamilton, see README).
  wardsFile: "wards.geojson"
};

/* Leash-free parks — City of Hamilton "Leash-Free Dog Parks" map (hamilton.ca/dogparks).
   lat/lng from OpenStreetMap, checked December 2026; directions use the street address. */
window.PARKS_WEB = "https://www.hamilton.ca/home-neighbourhood/animals-pets/dogs/dog-parks-and-free-running-areas";
window.PARKS = [
  { name: "Hamilton SPCA Dog Park (upper)", addr: "245 Dartnall Road", ward: 6, type: "fenced", lat: 43.184, lng: -79.8352, note: "Fenced upper part of the park." },
  { name: "Hamilton SPCA Dog Park (lower)", addr: "245 Dartnall Road", ward: 6, type: "unfenced", lat: 43.1831, lng: -79.8337, note: "Unfenced lower part of the park." },
  { name: "Heritage Green", addr: "447 First Road West, Stoney Creek", ward: 9, type: "fenced", lat: 43.197, lng: -79.7776, note: "" },
  { name: "Hill Street", addr: "13 Hill Street", ward: 1, type: "fenced", lat: 43.25624, lng: -79.88766, note: "Has had temporary closures — check the City's closure page." },
  { name: "Birch Avenue", addr: "235 Birch Avenue", ward: 3, type: "fenced", lat: 43.26105, lng: -79.83922, closed: true, note: "Closed since June 2025 after soil testing. The City says it won't reopen until the exposure can be managed." },
  { name: "Central Dog Park", addr: "168 Bay Street North", ward: 2, type: "fenced", lat: 43.2635, lng: -79.8722, note: "Listed by the City as a nearby option while Birch Avenue is closed." },
  { name: "Borer's Falls", addr: "491 York Road at Valley Road, Dundas", ward: 13, type: "fenced", lat: 43.28965, lng: -79.927, note: "Separate small dog area." },
  { name: "Cathedral Park", addr: "707 King Street West", ward: 1, type: "fenced", lat: 43.26147, lng: -79.89137, note: "" },
  { name: "Globe Park", addr: "2199 Brampton Street (east of Woodward Ave)", ward: 5, type: "fenced", lat: 43.25778, lng: -79.77055, note: "" },
  { name: "Rail Trail Dog Park", addr: "175 Ferguson Avenue South (off the Escarpment Rail Trail)", ward: 2, type: "fenced", lat: 43.24896, lng: -79.86422, note: "" },
  { name: "Joe Sams Leisure Park", addr: "752 Centre Road, Waterdown", ward: 15, type: "fenced", lat: 43.34706, lng: -79.91682, note: "" },
  { name: "Chegwin Park", addr: "27 Chegwin Street, Dundas", ward: 13, type: "unfenced", lat: 43.26332, lng: -79.95874, note: "" },
  { name: "Corporal Nathan Cirillo Park", addr: "799 Golf Links Road (beside the movie theatre), Ancaster", ward: 12, type: "unfenced", lat: 43.2262, lng: -79.9505, note: "Formerly Cinema Park." },
  { name: "Ward 2 Temporary Area", addr: "371 Wellington Street North", ward: 2, type: "unfenced", lat: 43.26501, lng: -79.8554, note: "Listed as temporary — confirm it is still open." },
  // Neighbouring towns — from each town's leash-free parks page
  { name: "Bayview Park (King Road) Leash-Free", addr: "1800 King Road, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.33082, lng: -79.84562, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "Views of the lake and the Skyway." },
  { name: "Central Park Off-Leash Area", addr: "2299 New Street, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.33430, lng: -79.78997, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "Fenced woodland trail loop." },
  { name: "Colin Alton Parkette", addr: "3925 Leonardo Street, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.39288, lng: -79.82841, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "" },
  { name: "Hidden Valley Park", addr: "1137 Hidden Valley Road, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.30492, lng: -79.86226, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "" },
  { name: "Leighland Park", addr: "1200 Leighland Road, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.33367, lng: -79.82594, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "" },
  { name: "Norton Community Park", addr: "3035 Tim Dobbie Drive, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.40058, lng: -79.81568, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "Has a small dog area." },
  { name: "Pathfinder Park", addr: "2270 Pathfinder Drive, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.40165, lng: -79.79953, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "" },
  { name: "Roly Bird Park", addr: "2203 Industrial Street, Burlington", town: "Burlington", ward: 0, type: "fenced", lat: 43.34541, lng: -79.81859, web: "https://burlington.ca/en/by-laws-and-animal-services/leash-free-dog-parks.aspx", note: "Shady, with parking." },
  { name: "Steve McDonnell Leash-Free Dog Park", addr: "170 Lake Street, Grimsby", town: "Grimsby", ward: 0, type: "fenced", lat: 43.19530, lng: -79.53654, web: "https://www.grimsby.ca/en/parks-recreation-culture/leash-free-dog-parks.aspx", note: "Small dog area. Open 7 am to 9 pm." },
  { name: "Southward Park Leash-Free Area", addr: "84 Mud Street West, Grimsby", town: "Grimsby", ward: 0, type: "unfenced", fenceUnknown: true, lat: 43.14902, lng: -79.58495, web: "https://www.grimsby.ca/en/parks-recreation-culture/leash-free-dog-parks.aspx", note: "Inside Southward Community Park. Open 7 am to 9 pm." },
  { name: "Oakes Road Dog Run", addr: "Oakes Road North, Grimsby", town: "Grimsby", ward: 0, type: "unfenced", fenceUnknown: true, lat: 43.20742, lng: -79.61427, web: "https://www.grimsby.ca/en/parks-recreation-culture/leash-free-dog-parks.aspx", note: "Open 7 am to 9 pm." },
  { name: "Kinsmen Park Off-Leash Dog Park", addr: "3820 Frost Road, Beamsville", town: "Lincoln", ward: 0, type: "fenced", lat: 43.14616, lng: -79.47562, web: "https://www.lincoln.ca/parks-forestry-recreation-culture/parks-trees-trails/parks-playgrounds/leash-dog-park", note: "Open dawn to dusk, year round." }
];

/* Councillors, 2026–2030 term (sworn in November 2026).
   Phones and emails from each ward's page on hamilton.ca. Where an email
   wasn't published in readable form, the button links to the City page. */
window.WARDS = [
  { n: 1,  area: "Chedoke-Cootes", name: "Maureen Wilson",     phone: "905-546-2416", email: "maureen.wilson@hamilton.ca" },
  { n: 2,  area: "Downtown",        name: "Cameron Kroetsch",   phone: "905-546-2197", email: "cameron.kroetsch@hamilton.ca" },
  { n: 3,  area: "Hamilton Centre", name: "Nrinder Nann",       phone: "905-546-2702", email: "nrinder.nann@hamilton.ca" },
  { n: 4,  area: "East Hamilton",   name: "Jason Farr",         phone: "905-546-2113", email: "" },
  { n: 5,  area: "Redhill",         name: "Matt Francis",       phone: "905-546-2716", email: "matt.francis@hamilton.ca" },
  { n: 6,  area: "East Mountain",   name: "Tom Jackson",        phone: "905-546-2707", email: "tom.jackson@hamilton.ca" },
  { n: 7,  area: "Central Mountain",name: "Mark Daly",          phone: "905-546-2706", email: "" },
  { n: 8,  area: "West/Central Mountain", name: "Dawn Danko",   phone: "905-546-2164", email: "ward8@hamilton.ca" },
  { n: 9,  area: "Upper Stoney Creek", name: "Jonathan Stathakos", phone: "905-546-2703", email: "" },
  { n: 10, area: "Lower Stoney Creek", name: "Nicole Trombetta", phone: "", email: "nicole.trombetta@hamilton.ca" },
  { n: 11, area: "Glanbrook",       name: "Mark Tadeson",       phone: "905-546-2110", email: "mark.tadeson@hamilton.ca" },
  { n: 12, area: "Ancaster",        name: "Fred Bennink",       phone: "905-546-2704", email: "ward12@hamilton.ca" },
  { n: 13, area: "Dundas",          name: "Rick Kunc",          phone: "905-546-2714", email: "ward13@hamilton.ca" },
  { n: 14, area: "West Mountain",   name: "Mike Spadafora",     phone: "905-546-2712", email: "mike.spadafora@hamilton.ca" },
  { n: 15, area: "Flamborough East", name: "Colleen Stewart",   phone: "905-546-2713", email: "colleen.stewart@hamilton.ca" }
];
window.MAYOR = { name: "Keanin Loomis", phone: "905-546-4200" };

/* Pet-friendly places — dogs welcome on the patio unless noted.
   Policies change, so always call ahead. */
window.PLACES = [
  { name: "Bring Your Dog Café & Pub", kind: "Café", addr: "9 Richwill Road", lat: 43.23061, lng: -79.88133, note: "Dogs welcome inside." },
  { name: "Munchies Coffee House & BARKery", kind: "Café", addr: "1000 Upper Gage Avenue, Unit 4", lat: 43.21399, lng: -79.84616, note: "Dogs welcome inside. Hamilton's first pet-friendly café." },
  { name: "Café Oranje", kind: "Café", addr: "312 King Street East", web: "https://www.cafeoranje.ca/", lat: 43.25367, lng: -79.86006, note: "Outdoor tables, dogs welcome." },
  { name: "Redchurch Café", kind: "Café", addr: "68 King Street East", web: "https://www.redchurchcafe.com/", lat: 43.25567, lng: -79.86718, note: "Dog-friendly table." },
  { name: "West Town Bar & Grill", kind: "Restaurant & pub", addr: "214 Locke Street South", web: "https://www.thewesttown.ca/", lat: 43.25447, lng: -79.88621, note: "Dogs on the patio." },
  { name: "B-Side Social", kind: "Restaurant & pub", addr: "17 Augusta Street", web: "https://bsidesocial.ca/", lat: 43.25227, lng: -79.87023, note: "Dog-friendly patio." },
  { name: "The Pheasant Plucker", kind: "Restaurant & pub", addr: "20 Augusta Street", web: "https://pheasantplucker.ca/", lat: 43.25181, lng: -79.87030, note: "Dog-friendly patio." },
  { name: "The Ship", kind: "Restaurant & pub", addr: "23 Augusta Street", web: "https://www.theship.ca/", lat: 43.25211, lng: -79.87003, note: "Dogs allowed until 5 pm." },
  { name: "The Mule", kind: "Restaurant & pub", addr: "41 King William Street", lat: 43.25725, lng: -79.86725, note: "Leashed dogs on the patio." },
  { name: "The Powerhouse", kind: "Restaurant & pub", addr: "1850 Barton Street East", web: "https://thepowerhouse.ca/", lat: 43.24274, lng: -79.77939, note: "Leashed dogs on the patio." },
  { name: "Bernie's Tavern", kind: "Restaurant & pub", addr: "1103 Cannon Street East", web: "https://berniestavern.com/", lat: 43.24850, lng: -79.82135, note: "Dog-friendly, call ahead." },
  { name: "Coach & Lantern", kind: "Restaurant & pub", addr: "384 Wilson Street East, Ancaster", web: "https://www.coachandlantern.ca/", lat: 43.22792, lng: -79.97539, note: "Patio only, by reservation." },
  { name: "Collective Arts Brewing", kind: "Brewery", addr: "207 Burlington Street East", web: "https://collectiveartsbrewing.com/", lat: 43.27099, lng: -79.85352, note: "Dogs welcome in the beer garden." },
  { name: "Grain & Grit Beer Co.", kind: "Brewery", addr: "11 Ewen Road", web: "https://www.grainandgritbeer.com/", lat: 43.25673, lng: -79.93158, note: "Dogs allowed inside and out." },
  { name: "Fairweather Brewing", kind: "Brewery", addr: "5 Ofield Road, Unit 1, Dundas", web: "https://fairweatherbrewing.com/", lat: 43.28756, lng: -79.97643, note: "Outdoor tables. Bring your dog's own water bowl." },
  { name: "Steel Town Cider", kind: "Brewery", addr: "150 Chatham Street, Unit 14", lat: 43.25636, lng: -79.89446, note: "Dog-friendly table." },
  { name: "Dundas Valley Conservation Area", kind: "Trail & park", addr: "650 Governors Road, Dundas", web: "https://conservationhamilton.ca/", lat: 43.24553, lng: -79.99594, note: "About 40 km of trails. Dogs on leash." },
  { name: "Bayfront Park", kind: "Trail & park", addr: "200 Harbour Front Drive", web: "https://www.hamilton.ca/things-do/parks-trails", lat: 43.26937, lng: -79.86984, note: "Waterfront path. Dogs on leash." },
  { name: "Eramosa Karst Conservation Area", kind: "Trail & park", addr: "Upper Mount Albion Road, Stoney Creek", web: "https://conservationhamilton.ca/", lat: 43.18362, lng: -79.80503, note: "Woodland and meadow trails. Dogs on leash." },
  { name: "William Connell Park", kind: "Trail & park", addr: "330 Golf Links Road", web: "https://www.hamilton.ca/things-do/parks-trails", lat: 43.20987, lng: -79.89759, note: "Open fields. Dogs on leash." },
  { name: "Boston Pizza Grimsby", kind: "Restaurant & pub", addr: "1 Industrial Drive, Grimsby", web: "https://bostonpizza.com/en/locations/grimsby.html", lat: 43.20502, lng: -79.59902, note: "Leashed dogs on the patio." }
];

window.EMERGENCY = [
  { title: "Pet medical emergency (24/7)", who: "Hamilton Region Emergency Veterinary Clinic", web: "https://hamiltonevc.ca/", detail: "50 Dundurn Street South (Fortinos plaza). Open 24 hours.", phone: "905-529-1004", urgent: true, addr: "50 Dundurn Street South", lat: 43.26142, lng: -79.88974, short: "24/7 Emergency Vet" },
  { title: "Also open 24/7 (Stoney Creek)", who: "Beattie Pet Hospital – Stoney Creek", detail: "131–135 Upper Centennial Parkway, Unit 3. Open 24 hours for cats and dogs.", phone: "289-639-5600", addr: "131–135 Upper Centennial Parkway", lat: 43.18163, lng: -79.77318, short: "Beattie Pet Hospital (24/7)" },
  { title: "Nights, weekends and holidays (Burlington)", who: "Burlington Veterinary Emergency & Referral Hospital", web: "https://www.bverh.com/", detail: "775 Woodview Road, Burlington. Call ahead to confirm hours.", phone: "905-637-8111", addr: "775 Woodview Road, Burlington", lat: 43.35584, lng: -79.78396, short: "Burlington Vet Emergency" },
  { title: "Animal cruelty, abuse or neglect", who: "Ontario Animal Protection (PAWS)", detail: "Province-wide line for an animal in distress.", phone: "1-833-926-4625", urgent: true },
  { title: "Lost, found or urgent surrender", who: "Hamilton Animal Services", web: "https://hamilton.ca/home-neighbourhood/animals-pets/lost-found-or-surrender", detail: "247 Dartnall Road. Shelter visiting: Mon–Fri 8:30 am–4:30 pm, Sat–Sun 10 am–2 pm. Call right away if your pet is missing.", phone: "905-574-3433", addr: "247 Dartnall Road", lat: 43.18351, lng: -79.83447, short: "Hamilton Animal Services" },
  { title: "Surrender, rehoming, low-cost spay/neuter", who: "Hamilton/Burlington SPCA", web: "https://hbspca.com/", detail: "245 Dartnall Road. Shelter: Mon–Wed 8–5, Thu–Fri 8–7, Sat 10–3, closed Sun.", phone: "905-574-7722", addr: "245 Dartnall Road", lat: 43.18375, lng: -79.83400, short: "Hamilton/Burlington SPCA" },
  { title: "Danger to a person", who: "Emergency services", detail: "If a dog attack injures someone, call 911 first.", phone: "911", urgent: true }
];

/* NEWS FLASH — newest first. Add a line at the top when something changes.
   date: YYYY-MM-DD · tag: Council, Parks, Animal Services, Community, Reminder */
window.NEWS = [
  { date: "2026-11-15", tag: "Council", title: "New council takes office",
    text: "Mayor Keanin Loomis and 15 councillors, eight of them new, began the 2026–2030 term. Check who represents your ward before you raise dog park issues.",
    url: "https://www.cbc.ca/news/canada/hamilton/new-term-of-council-9.7423434" },
  { date: "2026-06-15", tag: "Parks", title: "Council backs a push for more dog parks",
    text: "Public Works Committee unanimously supported Ward 3 Councillor Nrinder Nann's motion for staff to look at ways to create more dog parks. A working group is to study dog park rules and report back by the end of the year.",
    url: "https://www.chch.com/chch-news/hamilton-to-begin-gathering-data-to-help-plan-creation-of-more-dog-parks/" },
  { date: "2026-03-24", tag: "Parks", title: "Birch Avenue Dog Park stays closed",
    text: "An independent review found the risk to dogs from the park's soil is low, but the City says the park won't reopen until it can reliably manage the exposure. Nearby options: Ward 2 Dog Park (371 Wellington St N) and Rail Trail Dog Park (175 Ferguson Ave S).",
    url: "https://www.hamilton.ca/sites/default/files/2026-03/comm-update-Birch-Avenue-Dog-Park-Soil-Testing-%28ES2604%29.pdf" },
  { date: "2026-07-17", tag: "Community", title: "Petition to rework Hill Street's small-dog area",
    text: "Park users are asking the City to reconsider the size and layout of the small-dog area at Hill Street Dog Park.",
    url: "https://www.change.org/p/hill-street-dog-park-reconsider-reconfigure-the-small-dog-area" },
  { date: "2025-12-23", tag: "Animal Services", title: "New animal services facility in the budget",
    text: "The City has committed about $54 million over five years to a new animal control facility. The City and the SPCA continue to share the Dartnall Road site during a ten-year transition.",
    url: "https://bayobserver.ca/54-million-dog-pound-budgeted-mostly-out-of-eye-of-hamilton-public/" },
  { date: "", tag: "Reminder", title: "Feeding community cats: know the rule",
    text: "Feeding outdoor cats is banned in Hamilton unless you're a registered colony caregiver in the SPCA's Trap-Neuter-Vaccinate-Return program.",
    url: "https://hamilton.ca/home-neighbourhood/animals-pets/cats/community-cats" }
];

/* Simplified City of Hamilton outline (OpenStreetMap). Drawn as a backdrop if street-map tiles can't load. */
window.CITY_OUTLINE = {"type":"Polygon","coordinates":[[[-80.2485579,43.3334941],[-80.1990076,43.209827],[-79.7539601,43.0505073],[-79.7098099,43.1557304],[-79.6582567,43.1439744],[-79.6221146,43.2263918],[-79.6278226,43.2289137],[-79.654516,43.2230036],[-79.6895349,43.2365429],[-79.7061753,43.2357534],[-79.7278905,43.2447495],[-79.747653,43.2472815],[-79.7617293,43.2578308],[-79.7766209,43.2730809],[-79.7939265,43.2988382],[-79.7897744,43.3010167],[-79.7909895,43.301986],[-79.8017133,43.2969761],[-79.8043084,43.3000027],[-79.8009728,43.303457],[-79.8047404,43.3107029],[-79.8093736,43.3130442],[-79.8385687,43.3049849],[-79.8452968,43.3010249],[-79.8443213,43.2989626],[-79.8464184,43.3005455],[-79.8542018,43.296895],[-79.8683918,43.2862845],[-79.87564,43.2885264],[-79.8861455,43.2879055],[-79.9124929,43.3084234],[-79.8834734,43.32982],[-79.8803328,43.3280952],[-79.8736067,43.3306251],[-79.8612411,43.3414068],[-79.8601049,43.3473043],[-80.0338483,43.4706805],[-80.0838247,43.4350968],[-80.0785907,43.418121],[-80.2064335,43.3971747],[-80.1892866,43.3435145],[-80.2485579,43.3334941]]]};

/* VETS — emergency first, then clinics by area. Confirm hours and whether a clinic is taking new patients.
   area: "Emergency", "Lower city", "Mountain", "Stoney Creek", "Dundas & Ancaster", "Waterdown", "Glanbrook" */
window.VETS = [
  { name: "Hamilton Region Emergency Veterinary Clinic", area: "Emergency", addr: "50 Dundurn Street South", phone: "905-529-1004", web: "https://hamiltonevc.ca/", lat: 43.26142, lng: -79.88974, note: "24/7 emergency only. Most urgent pets are seen first." },
  { name: "Beattie Pet Hospital – Stoney Creek", area: "Emergency", addr: "131–135 Upper Centennial Parkway, Unit 3", phone: "289-639-5600", web: "", lat: 43.18163, lng: -79.77318, note: "Open 24 hours, cats and dogs." },
  { name: "Burlington Veterinary Emergency & Referral Hospital", area: "Emergency", addr: "775 Woodview Road, Burlington", phone: "905-637-8111", web: "https://www.bverh.com/", lat: 43.35584, lng: -79.78396, note: "Evenings, overnight, weekends and holidays. Call to confirm hours." },
  { name: "Mississauga Oakville Veterinary Emergency Hospital", area: "Emergency", addr: "2285 Bristol Circle, Oakville", phone: "905-829-9444", web: "https://vcacanada.com/movh", lat: 43.51611, lng: -79.67363, note: "24/7, 365 days, with specialists." },
  { name: "Hamilton/Burlington SPCA Companion Animal Hospital", area: "Lower cost", addr: "245 Dartnall Road", phone: "905-574-7722", web: "https://hbspca.com/", lat: 43.18375, lng: -79.83400, note: "Affordable vet care. Subsidized spay/neuter for people who qualify." },
  { name: "Blue Cross Animal Hospital", area: "Lower city", addr: "612 King Street West", phone: "905-522-6879", web: "", lat: 43.26209, lng: -79.88695, note: "" },
  { name: "Downtown Animal Hospital", area: "Lower city", addr: "780 King Street East", phone: "905-521-9404", web: "", lat: 43.25134, lng: -79.84389, note: "" },
  { name: "VCA Kingsway Animal Hospital", area: "Lower city", addr: "1770 King Street East", phone: "905-547-1206", web: "https://vcacanada.com/kingsway", lat: 43.23212, lng: -79.81221, note: "" },
  { name: "Mountain Animal Hospital", area: "Mountain", addr: "738 Upper James Street", phone: "905-385-5354", web: "https://www.mountainanimalhospital.ca/", lat: 43.23034, lng: -79.88135, note: "" },
  { name: "The Cat Clinic", area: "Mountain", addr: "391 Concession Street", phone: "905-387-4151", web: "https://www.thecatclinic.ca/", lat: 43.24278, lng: -79.85855, note: "Cats only, run by a board-certified feline specialist." },
  { name: "Beattie Pet Hospital – East Hamilton", area: "Mountain", addr: "954 Concession Street", phone: "905-481-2033", web: "", lat: 43.23682, lng: -79.83547, note: "" },
  { name: "East Mountain Animal Hospital", area: "Mountain", addr: "1175 Stone Church Road East", phone: "905-389-0707", web: "", lat: 43.19868, lng: -79.83775, note: "" },
  { name: "East Village Animal Hospital", area: "Lower cost", addr: "1400 Upper James Street", phone: "905-318-4868", web: "https://www.evah.ca/", lat: 43.20961, lng: -79.89109, note: "Low-cost care, including spay/neuter, for low-income families and people on social assistance. Proof of income needed." },
  { name: "Animal Hospital of Stoney Creek", area: "Stoney Creek", addr: "2804 King Street East", phone: "905-662-3033", web: "", lat: 43.21996, lng: -79.77257, note: "Also sees exotic pets." },
  { name: "Millen Road Animal Hospital", area: "Stoney Creek", addr: "442 Millen Road, Unit 11", phone: "905-664-5536", web: "http://www.millenroadanimalhospital.com", lat: 43.23513, lng: -79.71471, note: "" },
  { name: "Spencer Creek Animal Hospital", area: "Dundas & Ancaster", addr: "45 Cootes Drive, Dundas", phone: "905-627-5510", web: "", lat: 43.26556, lng: -79.94575, note: "" },
  { name: "Governors Road Animal Hospital", area: "Dundas & Ancaster", addr: "2 Castlewood Boulevard, Unit 4, Dundas", phone: "289-238-8666", web: "", lat: 43.25867, lng: -79.97949, note: "Dogs, cats and exotic pets." },
  { name: "Dundas Animal Hospital", area: "Dundas & Ancaster", addr: "King Street West, Dundas", phone: "", web: "https://dundasanimalhospital.ca/", lat: 43.26685, lng: -79.95846, note: "Clinic visits and house calls." },
  { name: "Copetown Animal Hospital", area: "Dundas & Ancaster", addr: "Highway 52, Copetown", phone: "", web: "https://www.copetownvet.com/", lat: 43.25500, lng: -80.06094, note: "" },
  { name: "Clappison Animal Hospital", area: "Waterdown", addr: "780 Highway 6 North", phone: "905-689-8005", web: "https://www.clappisonvet.com/", lat: 43.33131, lng: -79.94379, note: "Cat Friendly Practice." },
  { name: "Bruce Trail Veterinary Hospital", area: "Waterdown", addr: "Waterdown", phone: "905-689-2000", web: "http://www.brucetrailvet.com/", lat: 43.31724, lng: -79.90865, note: "" },
  { name: "Village Centre Animal Hospital", area: "Glanbrook", addr: "2668 Binbrook Road, Binbrook", phone: "905-692-8387", web: "https://villagecentreanimalhospital.com/", lat: 43.12090, lng: -79.80424, note: "" },
  { name: "Binbrook Animal Hospital", area: "Glanbrook", addr: "3087 Highway 56, Binbrook", phone: "", web: "", lat: 43.11859, lng: -79.80532, note: "" },
  { name: "Grimsby Animal Hospital", area: "Grimsby", addr: "272 Main Street East, Grimsby", phone: "905-945-8631", web: "https://grimsbyanimalhospital.com/", lat: 43.18470, lng: -79.52558, note: "Accredited by the American Animal Hospital Association." },
  { name: "Livingston Animal Hospital", area: "Grimsby", addr: "42 St Andrews Avenue, Grimsby", phone: "905-309-9600", web: "", lat: 43.19753, lng: -79.56775, note: "" }
];

/* "Was this helpful?" tally — sends votes to a Google Form you own (free). See README. Leave blank until set up. */
window.FEEDBACK = { formId: "", voteEntry: "", commentEntry: "" };
/* CONTACT FORM — questions, concerns, park suggestions and photos all go to a private Google Form you own.
   Google emails you each new response, so your address is never shown on the site. See README. */
window.CONTACT = { formId: "", topicEntry: "", nameEntry: "", emailEntry: "", messageEntry: "" };

/* ABOUT — the person behind the site. Put your photo in the photos folder (square, about 600x600). */
window.FOUNDER = {
  name: "Vanessa Robinson",
  role: "Founder & volunteer organizer",
  photo: "photos/vanessa.jpg",
  linkedin: "https://www.linkedin.com/in/vanessa-robinson-55449289/",
  // Your pets, shown under your bio. Save square photos with these file names in the photos folder.
  // Optional "note", e.g. "Loves Bayfront Park".
  pets: [
    { name: "Oreo", photo: "photos/oreo.jpg", note: "" },
    { name: "Lulu", photo: "photos/lulu.jpg", note: "" },
    { name: "Sushi", photo: "photos/sushi.jpg", note: "" }
  ],
  bio: "I live in Hamilton and started this site because finding good, current information about where dogs can go, which vets to call and what's happening at City Hall was harder than it should be. It's a volunteer, community-run project, and it gets better every time a neighbour sends a tip, a correction or a photo."
};

/* Newsletter sign-ups — also a Google Form you own (or swap in Mailchimp later). See README. */
window.NEWSLETTER = { formId: "", emailEntry: "", areaEntry: "" };
/* COMMUNITY PHOTOS — only add photos you have permission to post (ask everyone pictured).
   Put image files in a "photos" folder beside index.html. Example:
   { src: "photos/bayfront-walk.jpg", caption: "Saturday walk at Bayfront Park", credit: "Shared by Jen R.", category: "Dogs" }
   category: "Dogs", "Cat colonies", "Parks & places" or "Events". Never show where a cat colony is. */
window.PHOTOS = [];

/* CITY INITIATIVES — policies, pilots and projects that affect dog owners. Edit status/next steps as things move.
   status: "Proposed", "In progress", "At Council", "Approved", "Pilot", "Closed", "Ongoing" */
window.INITIATIVES = [
  { title: "Updating the Leash Free Parks Policy", status: "At Council", when: "Council: December 9, 2026",
    summary: "Hamilton's leash-free rules date from 2003. Staff drafted an update (Report PW26092) after Councillor Nann's motion passed unanimously at Public Works Committee in June 2026.",
    points: ["Remove the minimum size for unfenced leash-free areas", "Remove the maximum size for fenced dog parks and lower the minimum to 1,500 square metres", "Replace location rules with setbacks: 15 m from park assets and 20 m from homes", "Drop the parking requirement for dog parks", "Drop the requirement for a volunteer committee"],
    next: "Public consultation is planned for spring 2027, then a final policy comes back to Committee for approval.",
    links: [["Public Works Committee agenda (Nov 30)", "https://pub-hamilton.escribemeetings.com/Meeting.aspx?Id=216bc724-64e8-438c-9512-2ae956234c06&Agenda=Merged&lang=English"], ["Council agenda (Dec 9)", "https://pub-hamilton.escribemeetings.com/Meeting.aspx?Id=1452ae41-a9bb-4a33-8886-165a4139240b&Agenda=Agenda&lang=English"], ["Ward 3 explainer", "https://ward3hamilton.substack.com/p/ward-3-community-update-november-d2e"]] },
  { title: "2027 pilot: unfenced leash-free areas", status: "Proposed", when: "Starts 2027, up to one year",
    summary: "Staff recommend piloting unfenced leash-free areas with no fence, as a quicker way to add off-leash space. The first is in Ward 3, to fill the gap left by Birch Avenue's closure, and other wards would follow.",
    points: ["Runs for no longer than one year", "Results will decide whether unfenced areas stay part of the policy", "The Ward 3 location may stay in place after the pilot", "Exact pilot sites haven't been announced yet"],
    next: "Watch this page and the news flash for pilot locations and start dates.",
    links: [["Ward 3 explainer", "https://ward3hamilton.substack.com/p/ward-3-community-update-november-d2e"]] },
  { title: "Birch Avenue Dog Park closure", status: "Closed", when: "Closed since June 13, 2025",
    summary: "Closed after soil testing. An independent review found the risk to dogs is low, but the City won't reopen it until the exposure can be managed long-term.",
    points: ["Nearby: Central Dog Park (168 Bay St N), Ward 2 Dog Park (371 Wellington St N), Rail Trail Dog Park (175 Ferguson Ave S)"],
    next: "The 2027 unfenced pilot in Ward 3 is meant as the interim fix.",
    links: [["City update (March 2026)", "https://www.hamilton.ca/sites/default/files/2026-03/comm-update-Birch-Avenue-Dog-Park-Soil-Testing-%28ES2604%29.pdf"]] },
  { title: "New animal services facility", status: "In progress", when: "Five-year budget",
    summary: "The City has committed about $54 million over five years to a new animal control facility. The City and the SPCA share the Dartnall Road site during a ten-year transition.",
    points: [], next: "",
    links: [["Bay Observer report", "https://bayobserver.ca/54-million-dog-pound-budgeted-mostly-out-of-eye-of-hamilton-public/"]] },
  { title: "Community cats: feeding and TNVR", status: "Ongoing", when: "In effect",
    summary: "Feeding outdoor cats is only allowed for registered colony caregivers in the Hamilton/Burlington SPCA's Trap-Neuter-Vaccinate-Return program, which covers surgery costs for registered colonies.",
    points: [], next: "",
    links: [["City: community cats", "https://hamilton.ca/home-neighbourhood/animals-pets/cats/community-cats"], ["Register as a caregiver", "https://hbspca.com/community-programs/operation-catsnip"]] }
];
