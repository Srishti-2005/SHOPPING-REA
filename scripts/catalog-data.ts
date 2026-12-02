// Product line format: "Name | Brand | unit:mrp, unit:mrp | tag tag tag"
export interface SeedCategory {
  name: string;
  emoji: string;
  subs: { name: string; emoji: string; items: string[] }[];
}

export const STORES = [
  { name: "Shopying Bengaluru Hub", type: "express", lat: 12.9716, lng: 77.5946, radiusM: 25000, prep: 4, stress: 0 },
  { name: "Shopying Hyderabad Hub", type: "express", lat: 17.4401, lng: 78.3489, radiusM: 25000, prep: 4, stress: 0 },
  { name: "Shopying Surat Textile Hub", type: "express", lat: 21.1702, lng: 72.8311, radiusM: 25000, prep: 5, stress: 0 },
  { name: "Shopying Jaipur Craft Hub", type: "express", lat: 26.9124, lng: 75.7873, radiusM: 25000, prep: 5, stress: 0 },
  { name: "Shopying Delhi NCR Hub", type: "express", lat: 28.6139, lng: 77.209, radiusM: 25000, prep: 4, stress: 0 },
  { name: "Shopying Mumbai Mega Hub", type: "longtail", lat: 19.076, lng: 72.8777, radiusM: 35000, prep: 6, stress: 0 },
] as const;

export const RIDERS = ["Ravi", "Imran", "Suresh", "Kiran", "Anil", "Farhan", "Venkat", "Rahul"];

export const CATALOG: SeedCategory[] = [
  {
    name: "Women Ethnic", emoji: "🥻",
    subs: [
      { name: "Sarees", emoji: "🥻", items: [
        "Banarasi Silk Zari Saree | Surat Looms | Free Size:599 | saree silk banarasi wedding festive",
        "Kanjivaram Cotton Blend Saree | Kanchi Craft | Free Size:499 | saree cotton festive ethnic",
        "Georgette Floral Printed Saree | FabSurat | Free Size:349 | saree daily wear floral georgette",
        "Chiffon Foil Work Party Saree | Vastram | Free Size:459 | saree party wear chiffon",
        "Bandhani Printed Crepe Saree | Jaipur Studio | Free Size:329 | saree bandhani rajasthani ethnic",
        "Organza Pastel Embroidered Saree | Noor Ethnic | Free Size:699 | saree organza pastel wedding",
      ]},
      { name: "Kurtis & Sets", emoji: "👘", items: [
        "Rayon Anarkali Printed Kurti | Jaipur Looms | M:329, L:329, XL:349 | kurti anarkali ethnic rayon",
        "Cotton Straight Kurti with Palazzo | Aavya Ethnic | S:449, M:449, L:449, XL:469 | kurti set palazzo cotton",
        "Chikankari Georgette Short Kurti | Lucknowi Threads | S:289, M:289, L:299 | kurti chikankari college",
        "Festive Embroidered Kurta Dupatta Set | Vastram | M:599, L:599, XL:629 | kurta set dupatta festive",
        "A-Line Floral Daily Wear Kurti | FabSurat | M:249, L:249, XL:259 | kurti daily office affordable",
        "Velvet Winter Kurta Set | Noor Ethnic | M:649, L:649, XL:679 | kurti winter velvet",
      ]},
      { name: "Lehengas & Dupattas", emoji: "💃", items: [
        "Bridal Semi-Stitched Embroidered Lehenga | Surat Looms | Free Size:1199 | lehenga bridal wedding",
        "Navratri Mirror Work Chaniya Choli | Kutch Craft | Free Size:799 | lehenga navratri garba mirror",
        "Phulkari Heavy Embroidered Dupatta | Punjab Heritage | 2.25 m:249 | dupatta phulkari ethnic",
        "Banarasi Brocade Bridal Dupatta | Kanchi Craft | 2.25 m:299 | dupatta silk wedding",
      ]},
    ],
  },
  {
    name: "Women Western", emoji: "👗",
    subs: [
      { name: "Tops & Tunics", emoji: "👚", items: [
        "Ribbed Puff Sleeve Crop Top | UrbanChic | S:219, M:219, L:229 | top crop western casual",
        "Crepe Peplum Office Top | ModaStyle | S:279, M:279, L:289, XL:299 | top peplum office formal",
        "Oversized Cotton Graphic Tee | StreetVibe | S:249, M:249, L:259 | tshirt oversized college",
        "Satin Tie-Neck Party Blouse | UrbanChic | S:349, M:349, L:359 | top satin party",
        "Boho Crochet Summer Tunic | BreezeWear | M:319, L:319, XL:329 | tunic summer boho",
      ]},
      { name: "Dresses & Jumpsuits", emoji: "👗", items: [
        "A-Line Floral Midi Dress | BreezeWear | S:399, M:399, L:419 | dress midi floral summer",
        "Bodycon Ribbed Party Dress | UrbanChic | S:369, M:369, L:389 | dress bodycon party",
        "Belted Denim Shirt Dress | DenimCo | M:499, L:499, XL:529 | dress denim casual",
        "Printed Rayon Jumpsuit | ModaStyle | S:429, M:429, L:449 | jumpsuit western",
      ]},
      { name: "Jeans & Bottoms", emoji: "👖", items: [
        "High-Waist Wide Leg Denim Jeans | DenimCo | 28:499, 30:499, 32:499 | jeans denim wide leg",
        "Stretchable Ankle Fit Jeggings | ComfortFit | M:249, L:249, XL:259 | jeggings stretch daily",
        "Pleated Korean Formal Trousers | ModaStyle | 28:449, 30:449, 32:469 | trousers korean office",
        "Cotton Cargo Jogger Pants | StreetVibe | M:399, L:399, XL:419 | cargo pants joggers",
      ]},
    ],
  },
  {
    name: "Men Fashion", emoji: "👕",
    subs: [
      { name: "T-Shirts & Polos", emoji: "👕", items: [
        "Oversized Drop-Shoulder Cotton T-Shirt | Tiruppur Knit | M:249, L:249, XL:259 | tshirt men oversized",
        "Classic Collar Polo T-Shirt | CampusWear | M:289, L:289, XL:299 | polo tshirt men",
        "Pack of 2 Solid Round Neck Tees | Tiruppur Knit | M:349, L:349, XL:369 | tshirt combo pack",
        "Dry-Fit Gym Sports T-Shirt | FitPulse | M:229, L:229, XL:239 | gym sports tshirt",
        "Henley Full Sleeve Cotton Tee | CampusWear | M:299, L:299, XL:319 | henley full sleeve",
      ]},
      { name: "Casual Shirts", emoji: "👔", items: [
        "Linen Blend Solid Mandarin Shirt | CraftMen | M:399, L:399, XL:419 | shirt linen mandarin",
        "Checked Flannel Casual Shirt | DenimCo | M:369, L:369, XL:389 | shirt checks casual",
        "Printed Resort Half-Sleeve Shirt | BreezeWear | M:299, L:299, XL:319 | shirt beach printed",
        "Formal Twill Slim Fit Shirt | OfficeLine | M:429, L:429, XL:449 | shirt formal office",
      ]},
      { name: "Jeans & Trousers", emoji: "👖", items: [
        "Slim Tapered Stretch Denim Jeans | DenimCo | 30:549, 32:549, 34:569 | jeans men stretch",
        "Cotton Chino Formal Trousers | OfficeLine | 30:479, 32:479, 34:499 | chinos trousers",
        "6-Pocket Cargo Track Pants | StreetVibe | M:399, L:399, XL:419 | cargo trackpants",
        "Men Cotton Kurta Pyjama Set | Jaipur Looms | M:499, L:499, XL:529 | kurta pyjama festive men",
      ]},
    ],
  },
  {
    name: "Kids & Toys", emoji: "🧸",
    subs: [
      { name: "Kids Clothing", emoji: "👶", items: [
        "Boys Cotton Kurta Dhoti Festive Set | LittleCraft | 2-3Y:349, 4-5Y:369 | kids ethnic kurta",
        "Girls Floral Party Frock Dress | KiddoStyle | 2-3Y:299, 4-5Y:319, 6-7Y:349 | girls frock dress",
        "Pack of 3 Baby Romper Bodysuits | SoftCloud | 0-6M:329, 6-12M:349 | baby romper cotton",
        "Kids Unisex Hoodie & Jogger Set | KiddoStyle | 4-5Y:399, 6-7Y:429 | kids winter tracksuit",
      ]},
      { name: "Toys & Learning", emoji: "🧸", items: [
        "Magnetic Building Tiles 32-Piece Set | PlaySmart | 32 pcs:349 | toys magnetic blocks",
        "LCD Writing Tablet 8.5 Inch Doodle Pad | PlaySmart | 1 pc:149 | lcd tablet kids drawing",
        "Soft Plush Teddy Bear 40 cm | CuddleJoy | 40 cm:249 | teddy plush gift",
        "Wooden Alphabet & Number Puzzle | LearnWood | 1 set:199 | wooden puzzle educational",
      ]},
    ],
  },
  {
    name: "Home & Kitchen", emoji: "🏠",
    subs: [
      { name: "Bedsheets & Furnishings", emoji: "🛏️", items: [
        "Jaipuri Cotton Double Bedsheet + 2 Pillows | Jaipur Looms | Queen:349, King:399 | bedsheet cotton jaipuri",
        "Blackout Door Curtains Set of 2 | HomeCraft | 7 ft:449, 9 ft:529 | curtains home",
        "Microfiber Quilted Sofa Cover | HomeCraft | 3-Seater:399 | sofa cover",
        "Memory Foam Orthopedic Pillow | SleepWell | 1 pc:349, Pack of 2:649 | pillow memory foam",
      ]},
      { name: "Kitchen Tools & Storage", emoji: "🍳", items: [
        "6-Blade Vegetable Chopper & Peeler | KitchenPro | 900 ml:199 | chopper kitchen vegetable",
        "Airtight Modular Pantry Containers 12 pcs | StoreEase | 12 pcs:499 | storage jars kitchen",
        "3-Tier Stainless Steel Spice Rack | StoreEase | 1 pc:329 | spice rack organizer",
        "Oil Dispenser Glass Bottle 1L Set of 2 | KitchenPro | 2 x 1L:229 | oil dispenser glass",
        "Non-Stick Granite Dosa Tawa 28 cm | ChefCraft | 28 cm:449 | tawa nonstick cookware",
      ]},
      { name: "Home Decor", emoji: "🪔", items: [
        "Warm LED Fairy Curtain String Lights | GlowDecor | 3m x 3m:199 | led lights diwali decor",
        "Macrame Boho Wall Hanging Shelf | CraftVilla | 1 pc:279 | wall hanging decor",
        "Ceramic Matte Flower Vase Set of 2 | CraftVilla | Set of 2:299 | vase ceramic decor",
        "Digital Alarm LED Mirror Clock | GlowDecor | 1 pc:249 | led clock desk",
      ]},
    ],
  },
  {
    name: "Beauty & Health", emoji: "💄",
    subs: [
      { name: "Skincare & Makeup", emoji: "💄", items: [
        "Matte Liquid Lipstick Combo Pack of 4 | GlowUp | 4 x 4 ml:199 | lipstick matte makeup",
        "Vitamin C 10% Brightening Face Serum | PureSkin | 30 ml:229 | serum vitamin c skincare",
        "Waterproof Kajal & Eyeliner Duo | GlowUp | 2 pcs:169 | kajal eyeliner",
        "SPF 50 PA+++ Matte Sunscreen Gel | PureSkin | 50 g:189 | sunscreen spf50",
        "Rose Water & Aloe Hydrating Mist | NatureGlow | 200 ml:139 | rose water toner",
      ]},
      { name: "Hair & Grooming", emoji: "💇", items: [
        "2-in-1 Ceramic Hair Straightener & Curler | StyleTech | 1 pc:349 | hair straightener",
        "Onion & Bhringraj Hair Growth Oil | NatureGlow | 200 ml:179 | hair oil onion",
        "Cordless Beard & Hair Trimmer | GroomMax | 1 pc:449 | trimmer men grooming",
        "Silk Satin Scrunchies Pack of 6 | GlowUp | 6 pcs:99 | scrunchies hair accessories",
      ]},
    ],
  },
  {
    name: "Jewellery & Accessories", emoji: "💍",
    subs: [
      { name: "Earrings & Necklace Sets", emoji: "💍", items: [
        "Oxidised Silver Jhumka Earrings Combo 3 | Jaipur Jewels | 3 pairs:169 | jhumka earrings oxidised",
        "Kundan Pearl Choker Necklace Set | RoyalGems | 1 set:299 | choker necklace wedding",
        "AD Stone Rose Gold Tennis Bracelet | SparkleCo | Free Size:199 | bracelet rose gold",
        "Minimalist Layered Gold Plated Chain | SparkleCo | 1 pc:149 | chain necklace daily",
      ]},
      { name: "Watches & Sunglasses", emoji: "⌚", items: [
        "Classic Mesh Strap Analog Watch | TimeCraft | 1 pc:299 | watch analog",
        "UV400 Polarized Retro Square Sunglasses | ShadeLab | 1 pc:179 | sunglasses uv400",
        "Reversible PU Leather Formal Belt | CraftMen | Free Size:219 | belt men formal",
      ]},
    ],
  },
  {
    name: "Bags & Footwear", emoji: "👜",
    subs: [
      { name: "Handbags & Backpacks", emoji: "👜", items: [
        "Quilted Faux Leather Sling Bag | BagStudio | 1 pc:279 | sling bag women",
        "Spacious Tote Handbag with Pouch | BagStudio | Set of 2:429 | handbag tote office",
        "Water-Resistant 30L Laptop Backpack | TrekGear | 30 L:499 | backpack laptop college",
      ]},
      { name: "Footwear", emoji: "👟", items: [
        "Women Cushion Block Heels Sandals | WalkEasy | UK 4:349, UK 5:349, UK 6:349 | heels sandals women",
        "Men Breathable Mesh Running Sneakers | StrideX | UK 7:499, UK 8:499, UK 9:499 | sneakers shoes men",
        "Ethnic Embroidered Mojari Jutti | Jaipur Craft | UK 5:269, UK 6:269, UK 7:269 | jutti ethnic footwear",
        "Lightweight Memory Foam Flip Flops | WalkEasy | UK 6:199, UK 8:199 | slippers flip flops",
      ]},
    ],
  },
  {
    name: "Electronics & Gadgets", emoji: "🎧",
    subs: [
      { name: "Audio & Smartwatches", emoji: "🎧", items: [
        "TWS Bluetooth 5.3 Earbuds 40h Playtime | SonicBeat | Black:499, White:499 | earbuds bluetooth tws",
        "AMOLED Calling Smartwatch 1.85 inch | PulseWatch | Black:799, Rose Gold:849 | smartwatch bluetooth",
        "Portable Mini RGB Bluetooth Speaker | SonicBeat | 1 pc:349 | speaker bluetooth",
        "Magnetic Neckband Earphones Fast Charge | SonicBeat | 1 pc:299 | neckband earphones",
      ]},
      { name: "Mobile Accessories", emoji: "📱", items: [
        "360° Rotating Aluminum Phone Stand | DeskCraft | 1 pc:149 | mobile stand desk",
        "65W Braided Type-C Fast Charging Cable | VoltEdge | 1.5 m:129 | cable type c",
        "10-inch Ring Light with Tripod Stand | StudioLite | 10 inch:449 | ring light tripod",
        "10000mAh Pocket Fast Power Bank | VoltEdge | 10000 mAh:699 | power bank",
      ]},
    ],
  },
];
