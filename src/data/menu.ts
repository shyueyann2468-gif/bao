export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number; // in sen: 100 = RM1.00
  emoji: string;
  category: "Steamed" | "Baked" | "Box Sets";
  popular?: boolean;
};

export const BUSINESS = {
  name: "Bao House",
  tagline: "Handmade Chinese dessert bao, steamed fresh daily",
  currencySymbol: "RM",
  pickupAddress: "12 Jalan Bukit Bintang, 55100 Kuala Lumpur",
  pickupHoursNote: "Pickup 11:00 AM – 7:00 PM, daily",
  phone: "+60 12-345 6789",
};

export const MENU: MenuItem[] = [
  {
    id: "custard-bao",
    name: "Custard Bao",
    description: "Fluffy steamed bun filled with silky salted-egg custard.",
    price: 350,
    emoji: "🥟",
    category: "Steamed",
    popular: true,
  },
  {
    id: "black-sesame-bao",
    name: "Black Sesame Bao",
    description: "Sweet black sesame paste wrapped in a soft steamed bun.",
    price: 320,
    emoji: "🥮",
    category: "Steamed",
    popular: true,
  },
  {
    id: "red-bean-bao",
    name: "Red Bean Bao",
    description: "Classic sweet red bean paste, steamed to order.",
    price: 300,
    emoji: "🫘",
    category: "Steamed",
  },
  {
    id: "taro-bao",
    name: "Taro Bao",
    description: "Creamy purple taro filling with a hint of coconut.",
    price: 350,
    emoji: "💜",
    category: "Steamed",
  },
  {
    id: "matcha-red-bean-bao",
    name: "Matcha Red Bean Bao",
    description: "Matcha-infused bun stuffed with sweet red bean.",
    price: 380,
    emoji: "🍵",
    category: "Steamed",
  },
  {
    id: "mango-sticky-rice-bao",
    name: "Mango Sticky Rice Bao",
    description: "Baked bun with mango custard and coconut sticky rice.",
    price: 450,
    emoji: "🥭",
    category: "Baked",
    popular: true,
  },
  {
    id: "pineapple-bao",
    name: "Pineapple Bao (Bolo Bao style)",
    description: "Golden crackle-top bun with sweet pineapple custard center.",
    price: 380,
    emoji: "🍍",
    category: "Baked",
  },
  {
    id: "egg-custard-baked-bao",
    name: "Baked Egg Custard Bao",
    description: "Oven-baked bun with a rich, warm egg custard filling.",
    price: 380,
    emoji: "🍮",
    category: "Baked",
  },
  {
    id: "box-of-6",
    name: "Mixed Box of 6",
    description: "Any 6 bao, your choice — great for sharing or gifting.",
    price: 1900,
    emoji: "🎁",
    category: "Box Sets",
    popular: true,
  },
  {
    id: "box-of-12",
    name: "Mixed Box of 12",
    description: "Any 12 bao, your choice — our best value box.",
    price: 3500,
    emoji: "📦",
    category: "Box Sets",
  },
];
