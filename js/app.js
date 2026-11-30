const locations = [
  ["Gulshan","images.unsplash.com/photo-1449157291145-7efd050a4d0e","3 sample venues"],
  ["Banani","images.unsplash.com/photo-1497366754035-f200968a6e72","3 sample venues"],
  ["Dhanmondi","images.unsplash.com/photo-1497366811353-6870744d04b2","3 sample venues"],
  ["Uttara","images.unsplash.com/photo-1511818966892-d7d671e672a2","3 sample venues"],
  ["Bashundhara","images.unsplash.com/photo-1486406146926-c627a92ad1ab","3 sample venues"],
  ["Mirpur","images.unsplash.com/photo-1505693416388-ac5ce068fe85","3 sample venues"],
  ["Baridhara","images.unsplash.com/photo-1519167758481-83f550bb49b3","3 sample venues"],
  ["Mohammadpur","images.unsplash.com/photo-1497366811353-6870744d04b2","3 sample venues"],
  ["Motijheel","images.unsplash.com/photo-1486406146926-c627a92ad1ab","3 sample venues"],
  ["Tejgaon","images.unsplash.com/photo-1497366754035-f200968a6e72","3 sample venues"],
  ["Baily Road","images.unsplash.com/photo-1507501336603-6e31db2be093","3 sample venues"],
  ["Old Dhaka","images.unsplash.com/photo-1505693416388-ac5ce068fe85","3 sample venues"]
];
const venues = [
  {id:"gulshan-convention-center",name:"Gulshan Convention Center",area:"Gulshan",address:"Gulshan 1, Dhaka",description:"A sample convention venue concept for Dhaka.",rating:"4.9",price:"85,000",capacity:"800",category:"Convention Center",facilities:["Air conditioning","Parking","Catering","Stage"],latitude:23.7806,longitude:90.4193,status:"sample",image:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"},
  {id:"lakeside-event-lounge",name:"Lakeside Event Lounge",area:"Gulshan",address:"Gulshan Lake Road, Dhaka",description:"A sample lakeside lounge concept for corporate and private events.",rating:"4.7",price:"72,000",capacity:"450",category:"Rooftop Venue",facilities:["Lake view","Wi-Fi","Decoration","Parking"],latitude:23.7925,longitude:90.4075,status:"sample",image:"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=85"},
  {id:"grand-celebration-hall-gulshan",name:"Grand Celebration Hall Gulshan",area:"Gulshan",address:"Gulshan 2, Dhaka",description:"A sample wedding and celebration hall concept.",rating:"4.8",price:"95,000",capacity:"900",category:"Wedding Hall",facilities:["Bridal suite","Catering","Valet","Sound system"],latitude:23.7941,longitude:90.4153,status:"sample",image:"https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85"},
  {id:"banani-royal-convention",name:"Banani Royal Convention Hall",area:"Banani",address:"Banani Road 11, Dhaka",description:"A sample premium convention venue concept.",rating:"4.8",price:"68,000",capacity:"600",category:"Convention Center",facilities:["Parking","Stage","Catering","Air conditioning"],latitude:23.7937,longitude:90.4043,status:"sample",image:"https://images.unsplash.com/photo-1507501336603-6e31db2be093?auto=format&fit=crop&w=900&q=85"},
  {id:"skyline-event-space",name:"Skyline Event Space",area:"Banani",address:"Banani 11, Dhaka",description:"A sample rooftop event space concept.",rating:"4.6",price:"58,000",capacity:"320",category:"Rooftop Venue",facilities:["Rooftop","Wi-Fi","City view","Sound system"],latitude:23.7892,longitude:90.4067,status:"sample",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85"},
  {id:"banani-garden-lounge",name:"Banani Garden Lounge",area:"Banani",address:"Kemal Ataturk Avenue, Dhaka",description:"A sample garden-style event lounge concept.",rating:"4.7",price:"62,000",capacity:"380",category:"Outdoor Venue",facilities:["Garden","Catering","Lighting","Parking"],latitude:23.7916,longitude:90.4086,status:"sample",image:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"},
  {id:"dhanmondi-community-center",name:"Dhanmondi Community Center",area:"Dhanmondi",address:"Road 27, Dhanmondi, Dhaka",description:"A sample community event venue concept.",rating:"4.6",price:"52,000",capacity:"500",category:"Community Center",facilities:["Stage","Parking","Catering","Accessibility"],latitude:23.7465,longitude:90.3760,status:"sample",image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85"},
  {id:"lakeview-convention-hall",name:"Lakeview Convention Hall",area:"Dhanmondi",address:"Lake Road, Dhanmondi, Dhaka",description:"A sample lakeview conference and banquet concept.",rating:"4.8",price:"64,000",capacity:"650",category:"Convention Center",facilities:["Lake view","Conference rooms","Catering","Parking"],latitude:23.7448,longitude:90.3742,status:"sample",image:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"},
  {id:"dhanmondi-celebration-space",name:"Dhanmondi Celebration Space",area:"Dhanmondi",address:"Road 9A, Dhanmondi, Dhaka",description:"A sample birthday and private party venue concept.",rating:"4.5",price:"42,000",capacity:"280",category:"Wedding Hall",facilities:["Decoration","Music","Catering","Wi-Fi"],latitude:23.7524,longitude:90.3780,status:"sample",image:"https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85"},
  {id:"uttara-grand-convention",name:"Uttara Grand Convention Center",area:"Uttara",address:"Sector 7, Uttara, Dhaka",description:"A sample large-scale convention concept.",rating:"4.7",price:"55,000",capacity:"700",category:"Convention Center",facilities:["Parking","Stage","Catering","Air conditioning"],latitude:23.8759,longitude:90.3795,status:"sample",image:"https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=85"},
  {id:"airport-view-event-hall",name:"Airport View Event Hall",area:"Uttara",address:"Sector 10, Uttara, Dhaka",description:"A sample event hall concept near Uttara's commercial district.",rating:"4.4",price:"46,000",capacity:"520",category:"Auditorium",facilities:["Sound system","Parking","Catering","Stage"],latitude:23.8728,longitude:90.4007,status:"sample",image:"https://images.unsplash.com/photo-1507501336603-6e31db2be093?auto=format&fit=crop&w=900&q=85"},
  {id:"uttara-royal-banquet",name:"Uttara Royal Banquet",area:"Uttara",address:"Sector 13, Uttara, Dhaka",description:"A sample banquet venue for weddings and celebrations.",rating:"4.6",price:"48,000",capacity:"600",category:"Wedding Hall",facilities:["Bridal suite","Decoration","Catering","Valet"],latitude:23.8691,longitude:90.3915,status:"sample",image:"https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=85"},
  {id:"bashundhara-convention-space",name:"Bashundhara Convention Space",area:"Bashundhara",address:"Block C, Bashundhara R/A, Dhaka",description:"A sample convention and conference venue concept.",rating:"4.7",price:"60,000",capacity:"750",category:"Convention Center",facilities:["Conference rooms","Parking","Catering","Wi-Fi"],latitude:23.8185,longitude:90.4358,status:"sample",image:"https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85"},
  {id:"green-view-event-center",name:"Green View Event Center",area:"Bashundhara",address:"Block I, Bashundhara R/A, Dhaka",description:"A sample landscaped outdoor event center concept.",rating:"4.5",price:"50,000",capacity:"480",category:"Outdoor Venue",facilities:["Garden","Parking","Catering","Lighting"],latitude:23.8139,longitude:90.4282,status:"sample",image:"https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85"},
  {id:"bashundhara-celebration-hall",name:"Bashundhara Celebration Hall",area:"Bashundhara",address:"Block E, Bashundhara R/A, Dhaka",description:"A sample celebration hall concept for family events.",rating:"4.6",price:"54,000",capacity:"550",category:"Wedding Hall",facilities:["Stage","Decoration","Parking","Catering"],latitude:23.8172,longitude:90.4254,status:"sample",image:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"},
  {id:"mirpur-convention-hall",name:"Mirpur Convention Hall",area:"Mirpur",address:"Mirpur 10, Dhaka",description:"A sample central Mirpur convention venue concept.",rating:"4.5",price:"38,000",capacity:"650",category:"Convention Center",facilities:["Parking","Stage","Catering","Air conditioning"],latitude:23.8067,longitude:90.3686,status:"sample",image:"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85"},
  {id:"metro-event-lounge",name:"Metro Event Lounge",area:"Mirpur",address:"Mirpur 2, Dhaka",description:"A sample modern lounge for workshops and private events.",rating:"4.3",price:"31,000",capacity:"220",category:"Corporate Event Space",facilities:["Projector","Wi-Fi","Parking","Sound system"],latitude:23.8120,longitude:90.3594,status:"sample",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85"},
  {id:"mirpur-grand-auditorium",name:"Mirpur Grand Auditorium",area:"Mirpur",address:"Mirpur 14, Dhaka",description:"A sample auditorium concept for seminars and performances.",rating:"4.4",price:"40,000",capacity:"800",category:"Auditorium",facilities:["Stage","Backstage","Projector","Parking"],latitude:23.8091,longitude:90.3558,status:"sample",image:"https://images.unsplash.com/photo-1507501336603-6e31db2be093?auto=format&fit=crop&w=900&q=85"},
  {id:"baridhara-royal-hall",name:"Baridhara Royal Hall",area:"Baridhara",address:"Baridhara DOHS, Dhaka",description:"A sample premium private hall concept.",rating:"4.8",price:"78,000",capacity:"500",category:"Wedding Hall",facilities:["Valet","Catering","Decoration","Parking"],latitude:23.8004,longitude:90.4183,status:"sample",image:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"},
  {id:"baridhara-garden-pavilion",name:"Baridhara Garden Pavilion",area:"Baridhara","address":"Baridhara Diplomatic Zone, Dhaka","description":"A sample garden pavilion concept.",rating:"4.7","price":"70,000","capacity":"420","category":"Outdoor Venue","facilities":["Garden","Tent","Lighting","Catering"],latitude:23.8021,longitude:90.4218,status:"sample",image:"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=85"},
  {id:"baridhara-city-lounge",name:"Baridhara City Lounge",area:"Baridhara",address:"Baridhara Main Road, Dhaka",description:"A sample executive lounge and meeting venue concept.",rating:"4.5",price:"45,000",capacity:"180",category:"Corporate Event Space",facilities:["Wi-Fi","Projector","Cafe","Parking"],latitude:23.7986,longitude:90.4162,status:"sample",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85"},
  {id:"mohammadpur-community-hall",name:"Mohammadpur Community Hall",area:"Mohammadpur",address:"Ring Road, Mohammadpur, Dhaka",description:"A sample community gathering hall concept.",rating:"4.3",price:"32,000",capacity:"420",category:"Community Center",facilities:["Stage","Parking","Catering","Accessibility"],latitude:23.7657,longitude:90.3582,status:"sample",image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85"},
  {id:"lakepark-celebration-space",name:"Lakepark Celebration Space",area:"Mohammadpur",address:"Shyamoli Link Road, Dhaka",description:"A sample family celebration and party space concept.",rating:"4.5",price:"36,000",capacity:"300",category:"Wedding Hall",facilities:["Decoration","Music","Catering","Parking"],latitude:23.7702,longitude:90.3635,status:"sample",image:"https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85"},
  {id:"mohammadpur-corporate-hub",name:"Mohammadpur Corporate Hub",area:"Mohammadpur",address:"Sat Masjid Road, Dhaka",description:"A sample corporate meeting and workshop venue concept.",rating:"4.4",price:"28,000",capacity:"160",category:"Corporate Event Space",facilities:["Projector","Wi-Fi","Whiteboards","Cafe"],latitude:23.7582,longitude:90.3661,status:"sample",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85"},
  {id:"motijheel-business-auditorium",name:"Motijheel Business Auditorium",area:"Motijheel",address:"Dilkusha, Motijheel, Dhaka",description:"A sample auditorium for conferences and seminars.",rating:"4.5",price:"44,000",capacity:"900",category:"Auditorium",facilities:["Stage","Projector","Parking","Sound system"],latitude:23.7339,longitude:90.4181,status:"sample",image:"https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85"},
  {id:"motijheel-executive-conference",name:"Motijheel Executive Conference",area:"Motijheel",address:"Motijheel Commercial Area, Dhaka",description:"A sample executive meeting venue concept.",rating:"4.4",price:"35,000",capacity:"240",category:"Corporate Event Space",facilities:["Wi-Fi","Projector","Cafe","Parking"],latitude:23.7299,longitude:90.4201,status:"sample",image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85"},
  {id:"motijheel-city-hall",name:"Motijheel City Hall",area:"Motijheel",address:"Inner Circular Road, Dhaka",description:"A sample city hall-style community event venue.",rating:"4.2",price:"30,000",capacity:"400",category:"Community Center",facilities:["Stage","Parking","Catering","Accessibility"],latitude:23.7277,longitude:90.4174,status:"sample",image:"https://images.unsplash.com/photo-1507501336603-6e31db2be093?auto=format&fit=crop&w=900&q=85"},
  {id:"tejgaon-convention-hub",name:"Tejgaon Convention Hub",area:"Tejgaon",address:"Kazi Nazrul Islam Avenue, Tejgaon",description:"A sample central convention venue concept.",rating:"4.6",price:"50,000",capacity:"700",category:"Convention Center",facilities:["Stage","Parking","Catering","Wi-Fi"],latitude:23.7597,longitude:90.3927,status:"sample",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85"},
  {id:"tejgaon-design-loft",name:"Tejgaon Design Loft",area:"Tejgaon",address:"Tejgaon Industrial Area, Dhaka",description:"A sample creative loft for launches and workshops.",rating:"4.5",price:"39,000",capacity:"260",category:"Corporate Event Space",facilities:["Lighting","Wi-Fi","Projector","Cafe"],latitude:23.7632,longitude:90.3971,status:"sample",image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85"},
  {id:"tejgaon-grand-rooftop",name:"Tejgaon Grand Rooftop",area:"Tejgaon",address:"Tejgaon Link Road, Dhaka",description:"A sample rooftop venue for receptions and parties.",rating:"4.7",price:"47,000",capacity:"360",category:"Rooftop Venue",facilities:["Rooftop","Lighting","Catering","Sound system"],latitude:23.7559,longitude:90.3887,status:"sample",image:"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=85"},
  {id:"baily-road-heritage-hall",name:"Baily Road Heritage Hall",area:"Baily Road",address:"Baily Road, Dhaka",description:"A sample heritage-inspired celebration hall concept.",rating:"4.6",price:"43,000",capacity:"350",category:"Wedding Hall",facilities:["Decoration","Catering","Music","Parking"],latitude:23.7395,longitude:90.4006,status:"sample",image:"https://images.unsplash.com/photo-1507501336603-6e31db2be093?auto=format&fit=crop&w=900&q=85"},
  {id:"baily-road-event-lounge",name:"Baily Road Event Lounge",area:"Baily Road",address:"New Baily Road, Dhaka",description:"A sample intimate event lounge for birthdays and dinners.",rating:"4.4",price:"34,000",capacity:"180",category:"Restaurant",facilities:["Dining","Music","Wi-Fi","Catering"],latitude:23.7421,longitude:90.4025,status:"sample",image:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"},
  {id:"baily-road-terrace",name:"Baily Road Terrace",area:"Baily Road",address:"Old Airport Road, Dhaka",description:"A sample compact rooftop event concept.",rating:"4.5",price:"37,000",capacity:"220",category:"Rooftop Venue",facilities:["Rooftop","Lighting","Catering","City view"],latitude:23.7377,longitude:90.3978,status:"sample",image:"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=85"},
  {id:"old-dhaka-riverside-hall",name:"Old Dhaka Riverside Hall",area:"Old Dhaka",address:"Sadarghat Road, Dhaka",description:"A sample riverside banquet concept inspired by Old Dhaka.",rating:"4.5",price:"41,000",capacity:"500",category:"Outdoor Venue",facilities:["River view","Catering","Stage","Parking"],latitude:23.7069,longitude:90.4071,status:"sample",image:"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85"},
  {id:"old-dhaka-heritage-convention",name:"Old Dhaka Heritage Convention",area:"Old Dhaka",address:"Chawk Bazaar, Dhaka",description:"A sample heritage-themed convention concept.",rating:"4.4",price:"36,000",capacity:"450",category:"Convention Center",facilities:["Stage","Decoration","Catering","Accessibility"],latitude:23.7181,longitude:90.4031,status:"sample",image:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"},
  {id:"old-dhaka-celebration-court",name:"Old Dhaka Celebration Court",area:"Old Dhaka",address:"Nawabpur Road, Dhaka",description:"A sample large courtyard for traditional celebrations.",rating:"4.3",price:"33,000",capacity:"600",category:"Outdoor Venue",facilities:["Courtyard","Catering","Lighting","Sound system"],latitude:23.7137,longitude:90.4123,status:"sample",image:"https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85"}
];
const categories = [
  ["Wedding","heart"],["Conference","presentation"],["Birthday","cake"],["Corporate","building-2"],["Private Party","party-popper"]
];
const events = [
  {title:"Dhaka Tech Summit 2026",date:"28 Dec 2026",place:"Bangabandhu International Conference Center","image":"https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=85"},
  {title:"Winter Wedding Showcase",date:"05 Jan 2027",place:"The Royal Convention Hall","image":"https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=85"},
  {title:"Creative Business Meetup",date:"12 Jan 2027",place:"The Garden Terrace","image":"https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=85"}
];
window.EventoraData = {locations,venues,categories,events};

const animationsHref = location.pathname.includes("/organizer/") ||
  location.pathname.includes("/owner/") ||
  location.pathname.includes("/admin/")
  ? "../css/animations.css"
  : "css/animations.css";
if (!document.querySelector(`link[href="${animationsHref}"]`)) {
  const animationStyles = document.createElement("link");
  animationStyles.rel = "stylesheet";
  animationStyles.href = animationsHref;
  document.head.appendChild(animationStyles);
}

function iconName(name) {
  return window.lucide ? window.lucide.createIcons({ icons: {} }) : null;
}

function toast(message, type = "success") {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<i data-lucide="${type === "success" ? "circle-check" : "circle-alert"}"></i><span>${message}</span>`;
  region.appendChild(el);
  if (window.lucide) lucide.createIcons();
  setTimeout(() => el.remove(), 3200);
}

function renderFeaturedVenues(items) {
  const venueGrid = document.getElementById("featured-venues");
  if (!venueGrid) return;
  const featured = items.slice(0, 4);
  venueGrid.replaceChildren();
  featured.forEach((venue, index) => {
    const image = venue.image || venue.images?.[0] || "";
    const area = venue.area || venue.address || "Dhaka";
    const price = typeof venue.price === "number" || typeof venue.priceFrom === "number"
      ? Number(venue.price ?? venue.priceFrom).toLocaleString("en-BD")
      : String(venue.price || venue.priceFrom || "Contact for price").replace(/^৳/, "");
    const capacity = venue.capacity || venue.maxCapacity || "—";
    const rating = Number(venue.rating || venue.averageRating || 0).toFixed(1);
    const id = venue.id || venue.venueId || venue.name;
    const detailUrl = new URL("venue-details.html", location.href);
    detailUrl.searchParams.set("venueId", id);
    detailUrl.searchParams.set("name", venue.name || "Venue");

    const article = document.createElement("article");
    article.className = "venue-card";
    article.dataset.reveal = "fade-up";
    article.style.setProperty("--reveal-delay", `${index * 70}ms`);
    const imageBox = document.createElement("div");
    imageBox.className = "venue-image";
    if (image) {
      try {
        const imageUrl = new URL(image, location.href);
        if (imageUrl.protocol === "https:" || imageUrl.origin === location.origin) {
          imageBox.style.backgroundImage = `url("${imageUrl.href}")`;
        }
      } catch (error) {
        console.warn("Skipping invalid featured venue image URL.");
      }
    }
    const badge = document.createElement("span");
    badge.className = "venue-badge";
    badge.textContent = venue.status === "sample" ? "Sample listing" : "Featured";
    const favorite = document.createElement("button");
    favorite.className = "favorite-button";
    favorite.type = "button";
    favorite.setAttribute("aria-label", `Add ${venue.name || "venue"} to favorites`);
    favorite.dataset.venueId = venue.id || venue.venueId || "";
    favorite.dataset.venue = venue.name || "";
    favorite.innerHTML = '<i data-lucide="heart"></i>';
    imageBox.append(badge, favorite);

    const body = document.createElement("div");
    body.className = "venue-body";
    const titleRow = document.createElement("div");
    titleRow.className = "venue-title-row";
    const title = document.createElement("h3");
    title.textContent = venue.name || "Event venue";
    const ratingNode = document.createElement("span");
    ratingNode.className = "rating";
    ratingNode.innerHTML = '<i data-lucide="star"></i>';
    ratingNode.append(document.createTextNode(rating));
    titleRow.append(title, ratingNode);

    const locationNode = document.createElement("div");
    locationNode.className = "venue-location";
    locationNode.innerHTML = '<i data-lucide="map-pin"></i>';
    locationNode.append(document.createTextNode(`${area}, Dhaka`));
    const meta = document.createElement("div");
    meta.className = "venue-meta";
    const priceNode = document.createElement("div");
    const priceLabel = document.createElement("span");
    priceLabel.textContent = "Starting from";
    const priceValue = document.createElement("strong");
    priceValue.textContent = `৳${price}`;
    priceNode.append(priceLabel, priceValue);
    const capacityNode = document.createElement("div");
    const capacityLabel = document.createElement("span");
    capacityLabel.textContent = "Capacity";
    const capacityValue = document.createElement("strong");
    capacityValue.textContent = `${capacity} guests`;
    capacityNode.append(capacityLabel, capacityValue);
    meta.append(priceNode, capacityNode);
    const details = document.createElement("a");
    details.className = "button button-primary venue-details-link";
    details.href = detailUrl.href;
    details.textContent = "View Details";
    body.append(titleRow, locationNode, meta, details);
    article.append(imageBox, body);
    venueGrid.appendChild(article);
  });
  if (window.lucide) lucide.createIcons();
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) lucide.createIcons();

  const locationGrid = document.getElementById("location-grid");
  if (locationGrid) {
    locationGrid.innerHTML = locations
      .map(
        ([name, image, count]) => `
      <a class="location-card" data-reveal="zoom-in" style="background-image:url('https://${image}?auto=format&fit=crop&w=500&q=80')" href="venues.html?location=${encodeURIComponent(name)}">
        <div><strong>${name}</strong><span>${count}</span></div>
        <i class="location-arrow" data-lucide="arrow-up-right"></i>
      </a>`
      )
      .join("");
  }

  const venueGrid = document.getElementById("featured-venues");
  if (venueGrid) {
    renderFeaturedVenues(venues.slice(0, 4));
    window.EventoraData.renderFeaturedVenues = renderFeaturedVenues;
  }

  const categoryGrid = document.getElementById("category-grid");
  if (categoryGrid) {
    categoryGrid.innerHTML = categories
      .map(
        ([name, icon]) => `
      <a class="category-card" href="venues.html?category=${encodeURIComponent(name)}">
        <span class="category-icon"><i data-lucide="${icon}"></i></span>
        <strong>${name}</strong>
      </a>`
      )
      .join("");
  }

  const eventGrid = document.getElementById("featured-events");
  if (eventGrid) {
    eventGrid.innerHTML = events
      .map(
        (e) => `
      <article class="event-card">
        <div class="event-card-image" style="background-image:url('${e.image}')"></div>
        <div class="event-card-body">
          <div class="event-date"><i data-lucide="calendar-days"></i>${e.date}</div>
          <h3>${e.title}</h3>
          <p><i data-lucide="map-pin"></i>${e.place}</p>
        </div>
      </article>`
      )
      .join("");
  }

  const newsletter = document.getElementById("newsletter-form");
  if (newsletter) {
    newsletter.addEventListener("submit", (e) => {
      e.preventDefault();
      toast("You're subscribed to Eventora updates.");
      newsletter.reset();
    });
  }

  if (window.lucide) lucide.createIcons();
});

import("./whatsapp.js").catch(error => {
  console.error("WhatsApp contact button could not load:", error);
});

import("./components/animations.js").catch(error => {
  console.error("Eventora animation module could not load:", error);
});

import("./firebase/navigation.js").catch(error => {
  console.error("Eventora navigation module could not load:", error);
});
