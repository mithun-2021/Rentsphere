import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding RentSphere database...");

  const adminHash = await bcrypt.hash("Admin123!", 10);
  const demoHash = await bcrypt.hash("Demo123!", 10);

  // Platform settings
  await prisma.platformSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      commissionRate: 0.1,
      supportEmail: "support@rentsphere.io",
    },
  });

  // Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@rentsphere.io" },
    update: {},
    create: {
      name: "Sarah Jenkins",
      email: "admin@rentsphere.io",
      phone: "+1-415-555-0100",
      passwordHash: adminHash,
      role: "ADMIN",
      city: "San Francisco",
      isVerified: true,
      emailVerified: true,
      phoneVerified: true,
      bio: "Platform Operations & Trust Lead at RentSphere.",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80",
    },
  });

  const alex = await prisma.user.upsert({
    where: { email: "alex@rentsphere.io" },
    update: {},
    create: {
      name: "Alex Rivera",
      email: "alex@rentsphere.io",
      phone: "+1-415-555-0142",
      passwordHash: demoHash,
      role: "USER",
      city: "San Francisco",
      isVerified: true,
      emailVerified: true,
      phoneVerified: true,
      bio: "Commercial cinematographer and fleet owner renting out studio gear, vehicles, and designer furniture.",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80",
    },
  });

  const priya = await prisma.user.upsert({
    where: { email: "priya@rentsphere.io" },
    update: {},
    create: {
      name: "Priya Nair",
      email: "priya@rentsphere.io",
      phone: "+1-512-555-0188",
      passwordHash: demoHash,
      role: "USER",
      city: "Austin",
      isVerified: true,
      emailVerified: true,
      phoneVerified: true,
      bio: "Event production director & equipment partner offering luxury wedding setups, power tools, and home appliances.",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&q=80",
    },
  });

  const marcus = await prisma.user.upsert({
    where: { email: "marcus@rentsphere.io" },
    update: {},
    create: {
      name: "Marcus Chen",
      email: "marcus@rentsphere.io",
      phone: "+1-212-555-0193",
      passwordHash: demoHash,
      role: "USER",
      city: "New York",
      isVerified: true,
      emailVerified: true,
      phoneVerified: true,
      bio: "Architect and frequent renter for studio shoots, pop-up offices, and weekend road trips.",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80",
    },
  });

  // Addresses
  const existingAddresses = await prisma.address.count();
  if (existingAddresses === 0) {
    await prisma.address.createMany({
      data: [
        {
          userId: marcus.id,
          label: "Studio Loft",
          street: "450 Broadway, Suite 4B",
          city: "New York",
          state: "NY",
          postalCode: "10013",
          isDefault: true,
        },
        {
          userId: alex.id,
          label: "Mission Warehouse",
          street: "2180 Folsom St",
          city: "San Francisco",
          state: "CA",
          postalCode: "94110",
          isDefault: true,
        },
      ],
    });
  }

  // Categories
  const categoriesData = [
    {
      name: "Furniture & Seating",
      slug: "furniture-seating",
      description: "Designer sofas, ergonomic office chairs, dining sets, and modular tables for homes, staging, and pop-up workspaces.",
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&q=80",
      iconName: "Armchair",
      subcategories: JSON.stringify(["Chairs", "Tables", "Sofas", "Office furniture", "Dining sets"]),
      displayOrder: 1,
    },
    {
      name: "Cameras & Photography",
      slug: "cameras-photography",
      description: "Cinema cameras, mirrorless bodies, prime lenses, studio lighting, and carbon tripods maintained to broadcast standards.",
      imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&q=80",
      iconName: "Camera",
      subcategories: JSON.stringify(["DSLR cameras", "Mirrorless cameras", "Camera lenses", "Tripods", "Lighting equipment", "Video cameras"]),
      displayOrder: 2,
    },
    {
      name: "Cars & Vehicles",
      slug: "cars-vehicles",
      description: "Electric sedans, adventure SUVs, cargo vans, and commuter bikes available for hourly, daily, or monthly trips.",
      imageUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&q=80",
      iconName: "Car",
      subcategories: JSON.stringify(["Cars", "SUVs", "Bikes", "Vans", "Commercial vehicles"]),
      displayOrder: 3,
    },
    {
      name: "Construction Equipment",
      slug: "construction-equipment",
      description: "Job-site ready mini excavators, concrete mixers, rotary drills, silent generators, and heavy machinery.",
      imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=80",
      iconName: "Hammer",
      subcategories: JSON.stringify(["Excavators", "Concrete mixers", "Drilling machines", "Generators", "Ladders", "Heavy machinery"]),
      displayOrder: 4,
    },
    {
      name: "Event Decorations",
      slug: "event-decorations",
      description: "Curated wedding arches, stage backdrops, ambient uplighting, floral installations, and complete party setups.",
      imageUrl: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=900&q=80",
      iconName: "Sparkles",
      subcategories: JSON.stringify(["Wedding decorations", "Stage decorations", "Lighting", "Flower arrangements", "Party equipment", "Backdrops"]),
      displayOrder: 5,
    },
    {
      name: "Home Appliances",
      slug: "home-appliances",
      description: "Smart refrigerators, inverter ACs, 4K OLED TVs, washer-dryers, and commercial-grade kitchen appliances.",
      imageUrl: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900&q=80",
      iconName: "Tv",
      subcategories: JSON.stringify(["Refrigerators", "Washing machines", "Air conditioners", "Televisions", "Microwave ovens", "Kitchen appliances"]),
      displayOrder: 6,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = upserted.id;
  }

  // Coupons
  const couponsData = [
    { code: "WELCOME15", discountPercent: 15, maxDiscount: 100, minSubtotal: 50, isActive: true },
    { code: "RENT20", discountPercent: 20, maxDiscount: 150, minSubtotal: 150, isActive: true },
    { code: "PRO10", discountPercent: 10, maxDiscount: 75, minSubtotal: 40, isActive: true },
  ];
  for (const c of couponsData) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  // Products
  const productsData = [
    {
      ownerId: alex.id,
      categoryId: categories["cameras-photography"],
      subcategory: "Mirrorless cameras",
      title: "Sony A7S III Cinema & Mirrorless Kit",
      slug: "sony-a7s-iii-cinema-kit",
      description: "Full-frame 4K 120fps mirrorless cinema kit with 24-70mm f/2.8 GM II lens, dual CFexpress cards, 3 batteries, and SmallRig cage. Sensor cleaned before every rental.",
      hourlyPrice: 18,
      dailyPrice: 85,
      weeklyPrice: 480,
      monthlyPrice: 1650,
      securityDeposit: 350,
      city: "San Francisco",
      state: "CA",
      address: "2180 Folsom St, San Francisco",
      latitude: 37.7625,
      longitude: -122.4148,
      deliveryOptions: "BOTH",
      rentalConditions: "Valid government ID required at pickup. Handle lenses with caps when not mounted.",
      status: "APPROVED",
      isFeatured: true,
      ratingAvg: 4.9,
      ratingCount: 28,
      images: [
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1000&q=80",
        "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1000&q=80",
      ],
    },
    {
      ownerId: alex.id,
      categoryId: categories["cameras-photography"],
      subcategory: "Lighting equipment",
      title: "Aputure 600d Pro LED Studio Lighting Kit",
      slug: "aputure-600d-pro-lighting-kit",
      description: "Daylight-balanced 600W COB LED with Light Dome III softbox, heavy-duty C-stand, sandbags, and rolling flight case.",
      hourlyPrice: 14,
      dailyPrice: 65,
      weeklyPrice: 360,
      monthlyPrice: 1200,
      securityDeposit: 200,
      city: "San Francisco",
      state: "CA",
      address: "540 Howard St, San Francisco",
      latitude: 37.7876,
      longitude: -122.3965,
      deliveryOptions: "BOTH",
      rentalConditions: "Indoor or covered dry-weather use only.",
      status: "APPROVED",
      isFeatured: false,
      ratingAvg: 4.8,
      ratingCount: 15,
      images: [
        "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?w=1000&q=80",
      ],
    },
    {
      ownerId: alex.id,
      categoryId: categories["cars-vehicles"],
      subcategory: "Cars",
      title: "Tesla Model 3 Long Range AWD",
      slug: "tesla-model-3-long-range-awd",
      description: "Immaculate 2025 Tesla Model 3 Long Range with Autopilot, panoramic glass roof, 340-mile range, and Supercharger network access.",
      hourlyPrice: 22,
      dailyPrice: 115,
      weeklyPrice: 690,
      monthlyPrice: 2400,
      securityDeposit: 500,
      city: "San Francisco",
      state: "CA",
      address: "780 Valencia St, San Francisco",
      latitude: 37.7604,
      longitude: -122.4216,
      deliveryOptions: "PICKUP",
      rentalConditions: "Driver must be 23+ with valid license. Return with at least 60% battery.",
      status: "APPROVED",
      isFeatured: true,
      ratingAvg: 4.95,
      ratingCount: 41,
      images: [
        "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1000&q=80",
        "https://images.unsplash.com/photo-1536700503339-1e4b06520771?w=1000&q=80",
      ],
    },
    {
      ownerId: priya.id,
      categoryId: categories["cars-vehicles"],
      subcategory: "SUVs",
      title: "Rivian R1S Adventure Electric SUV",
      slug: "rivian-r1s-adventure-suv",
      description: "7-passenger all-electric luxury SUV with quad-motor AWD, air suspension, roof crossbars, and camp kitchen compatibility.",
      hourlyPrice: 32,
      dailyPrice: 165,
      weeklyPrice: 980,
      monthlyPrice: 3400,
      securityDeposit: 750,
      city: "Austin",
      state: "TX",
      address: "1100 South Congress Ave, Austin",
      latitude: 30.2528,
      longitude: -97.7495,
      deliveryOptions: "BOTH",
      rentalConditions: "No off-road rock crawling. Pet-friendly with seat cover provided.",
      status: "APPROVED",
      isFeatured: true,
      ratingAvg: 4.9,
      ratingCount: 19,
      images: [
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=1000&q=80",
      ],
    },
    {
      ownerId: alex.id,
      categoryId: categories["furniture-seating"],
      subcategory: "Sofas",
      title: "Nordic Velvet 3-Seater Lounge Sofa",
      slug: "nordic-velvet-lounge-sofa",
      description: "Architectural mid-century velvet sofa in sage emerald with solid walnut legs. Ideal for home staging, photo shoots, and executive lounges.",
      hourlyPrice: null,
      dailyPrice: 45,
      weeklyPrice: 240,
      monthlyPrice: 720,
      securityDeposit: 150,
      city: "San Francisco",
      state: "CA",
      address: "1450 Market St, San Francisco",
      latitude: 37.7755,
      longitude: -122.4184,
      deliveryOptions: "DELIVERY",
      rentalConditions: "Includes white-glove delivery and placement within 25 miles.",
      status: "APPROVED",
      isFeatured: true,
      ratingAvg: 4.85,
      ratingCount: 22,
      images: [
        "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1000&q=80",
        "https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=1000&q=80",
      ],
    },
    {
      ownerId: marcus.id,
      categoryId: categories["furniture-seating"],
      subcategory: "Office furniture",
      title: "Herman Miller Aeron Ergonomic Task Chair (Set of 4)",
      slug: "herman-miller-aeron-set",
      description: "Fully adjustable graphite Herman Miller Aeron chairs for pop-up studios, hackathons, and temporary executive offices.",
      hourlyPrice: null,
      dailyPrice: 38,
      weeklyPrice: 195,
      monthlyPrice: 580,
      securityDeposit: 120,
      city: "New York",
      state: "NY",
      address: "450 Broadway, New York",
      latitude: 40.7209,
      longitude: -74.0007,
      deliveryOptions: "BOTH",
      rentalConditions: "Minimum 2-day rental for delivery orders.",
      status: "APPROVED",
      isFeatured: false,
      ratingAvg: 4.92,
      ratingCount: 34,
      images: [
        "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=1000&q=80",
      ],
    },
    {
      ownerId: priya.id,
      categoryId: categories["construction-equipment"],
      subcategory: "Excavators",
      title: "Kubota KX040-4 Mini Excavator (4-Ton)",
      slug: "kubota-kx040-mini-excavator",
      description: "Compact 4-ton hydraulic mini excavator with enclosed A/C cab, 24-inch trenching bucket, and rubber tracks for zero-damage site work.",
      hourlyPrice: null,
      dailyPrice: 285,
      weeklyPrice: 1450,
      monthlyPrice: 4600,
      securityDeposit: 1000,
      city: "Austin",
      state: "TX",
      address: "4800 East Cesar Chavez St, Austin",
      latitude: 30.2512,
      longitude: -97.6987,
      deliveryOptions: "DELIVERY",
      rentalConditions: "Operator certification or commercial liability insurance required. Fuel tank must be refilled before return.",
      status: "APPROVED",
      isFeatured: true,
      ratingAvg: 4.88,
      ratingCount: 14,
      images: [
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1000&q=80",
      ],
    },
    {
      ownerId: priya.id,
      categoryId: categories["construction-equipment"],
      subcategory: "Generators",
      title: "Honda EU7000iS Super Quiet Inverter Generator",
      slug: "honda-eu7000is-inverter-generator",
      description: "7000W ultra-quiet fuel-injected inverter generator for construction sites, outdoor film shoots, and backup power.",
      hourlyPrice: 18,
      dailyPrice: 95,
      weeklyPrice: 520,
      monthlyPrice: 1700,
      securityDeposit: 300,
      city: "Austin",
      state: "TX",
      address: "3200 South Lamar Blvd, Austin",
      latitude: 30.2414,
      longitude: -97.7812,
      deliveryOptions: "BOTH",
      rentalConditions: "Operates on unleaded gasoline. Never operate indoors.",
      status: "APPROVED",
      isFeatured: false,
      ratingAvg: 4.9,
      ratingCount: 27,
      images: [
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1000&q=80",
      ],
    },
    {
      ownerId: priya.id,
      categoryId: categories["event-decorations"],
      subcategory: "Wedding decorations",
      title: "Luxury Floral Arch & Chandelier Wedding Package",
      slug: "luxury-floral-arch-wedding-package",
      description: "Complete ceremony centerpiece featuring a 9ft brushed-gold geometric arch, silk ivory & eucalyptus florals, and 6 crystal aisle pillars.",
      hourlyPrice: null,
      dailyPrice: 220,
      weeklyPrice: 950,
      monthlyPrice: null,
      securityDeposit: 400,
      city: "Austin",
      state: "TX",
      address: "900 Congress Ave, Austin",
      latitude: 30.2711,
      longitude: -97.7422,
      deliveryOptions: "DELIVERY",
      rentalConditions: "Includes setup and teardown within Austin metro.",
      status: "APPROVED",
      isFeatured: true,
      ratingAvg: 4.96,
      ratingCount: 31,
      images: [
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1000&q=80",
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1000&q=80",
      ],
    },
    {
      ownerId: marcus.id,
      categoryId: categories["event-decorations"],
      subcategory: "Lighting",
      title: "Wireless DMX Uplighting & Bistro String Pack (24 Units)",
      slug: "wireless-dmx-uplighting-pack",
      description: "Battery-powered RGBWA+UV wireless uplights with DMX controller and 200ft of warm-white Edison bistro string lights.",
      hourlyPrice: null,
      dailyPrice: 135,
      weeklyPrice: 600,
      monthlyPrice: null,
      securityDeposit: 250,
      city: "New York",
      state: "NY",
      address: "215 West 28th St, New York",
      latitude: 40.7478,
      longitude: -73.9936,
      deliveryOptions: "BOTH",
      rentalConditions: "Return charged in flight cases.",
      status: "APPROVED",
      isFeatured: false,
      ratingAvg: 4.82,
      ratingCount: 18,
      images: [
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&q=80",
      ],
    },
    {
      ownerId: alex.id,
      categoryId: categories["home-appliances"],
      subcategory: "Televisions",
      title: "LG 77-inch C4 4K OLED Smart TV on Rolling Stand",
      slug: "lg-77-oled-rolling-stand",
      description: "Ultra-bright 77-inch 4K OLED display mounted on a heavy-duty motorized rolling trade-show stand with HDMI 2.1 & Apple AirPlay.",
      hourlyPrice: 20,
      dailyPrice: 110,
      weeklyPrice: 550,
      monthlyPrice: 1500,
      securityDeposit: 350,
      city: "San Francisco",
      state: "CA",
      address: "747 Howard St, San Francisco",
      latitude: 37.7841,
      longitude: -122.4012,
      deliveryOptions: "DELIVERY",
      rentalConditions: "Delivery & calibration included for conferences and home premieres.",
      status: "APPROVED",
      isFeatured: true,
      ratingAvg: 4.91,
      ratingCount: 16,
      images: [
        "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=1000&q=80",
      ],
    },
    {
      ownerId: priya.id,
      categoryId: categories["home-appliances"],
      subcategory: "Kitchen appliances",
      title: "Breville Dual Boiler Commercial Espresso Station",
      slug: "breville-dual-boiler-espresso",
      description: "Barista-grade dual-boiler espresso machine with precision conical burr grinder, knock box, and milk pitchers for pop-up cafes and events.",
      hourlyPrice: null,
      dailyPrice: 55,
      weeklyPrice: 290,
      monthlyPrice: 850,
      securityDeposit: 200,
      city: "Austin",
      state: "TX",
      address: "1705 South 1st St, Austin",
      latitude: 30.2471,
      longitude: -97.7556,
      deliveryOptions: "BOTH",
      rentalConditions: "Use filtered water only.",
      status: "APPROVED",
      isFeatured: false,
      ratingAvg: 4.89,
      ratingCount: 23,
      images: [
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1000&q=80",
      ],
    },
    {
      ownerId: marcus.id,
      categoryId: categories["furniture-seating"],
      subcategory: "Dining sets",
      title: "Solid Oak 8-Person Banquet Dining Table & Chairs",
      slug: "solid-oak-banquet-dining-set",
      description: "Handcrafted white oak 8-seater dining table paired with 8 boucle upholstered dining chairs for intimate dinners and shoots.",
      hourlyPrice: null,
      dailyPrice: 95,
      weeklyPrice: 460,
      monthlyPrice: 1350,
      securityDeposit: 250,
      city: "New York",
      state: "NY",
      address: "88 Crosby St, New York",
      latitude: 40.7235,
      longitude: -73.9977,
      deliveryOptions: "DELIVERY",
      rentalConditions: "Use coasters for hot items.",
      status: "APPROVED",
      isFeatured: false,
      ratingAvg: 4.86,
      ratingCount: 11,
      images: [
        "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1000&q=80",
      ],
    },
    {
      ownerId: alex.id,
      categoryId: categories["construction-equipment"],
      subcategory: "Drilling machines",
      title: "Bosch Bulldog Rotary Hammer Drill & Core Kit",
      slug: "bosch-bulldog-rotary-hammer-kit",
      description: "Heavy-duty SDS-Plus rotary hammer drill with masonry bits, chisel attachments, and HEPA dust extractor.",
      hourlyPrice: 8,
      dailyPrice: 35,
      weeklyPrice: 175,
      monthlyPrice: 520,
      securityDeposit: 100,
      city: "San Francisco",
      state: "CA",
      address: "2180 Folsom St, San Francisco",
      latitude: 37.7625,
      longitude: -122.4148,
      deliveryOptions: "PICKUP",
      rentalConditions: "Safety glasses included and required during operation.",
      status: "PENDING",
      isFeatured: false,
      ratingAvg: 4.7,
      ratingCount: 6,
      images: [
        "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=1000&q=80",
      ],
    },
  ];

  const createdProducts: Record<string, { id: string; ownerId: string; dailyPrice: number; securityDeposit: number }> = {};
  for (const p of productsData) {
    const { images, ...productFields } = p;
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      const created = await prisma.product.create({
        data: {
          ...productFields,
          images: {
            create: images.map((url, idx) => ({
              url,
              alt: p.title,
              sortOrder: idx,
            })),
          },
        },
      });
      createdProducts[p.slug] = created;
    } else {
      createdProducts[p.slug] = existing;
    }
  }

  // Bookings, Payments, Reviews, Messages, Notifications
  const existingBookings = await prisma.booking.count();
  if (existingBookings === 0) {
    const sony = createdProducts["sony-a7s-iii-cinema-kit"];
    const tesla = createdProducts["tesla-model-3-long-range-awd"];
    const sofa = createdProducts["nordic-velvet-lounge-sofa"];
    const arch = createdProducts["luxury-floral-arch-wedding-package"];

    const now = new Date();
    const pastStart = new Date(now.getTime() - 14 * 86400000);
    const pastEnd = new Date(now.getTime() - 11 * 86400000);

    const futureStart = new Date(now.getTime() + 5 * 86400000);
    const futureEnd = new Date(now.getTime() + 8 * 86400000);

    const pendingStart = new Date(now.getTime() + 12 * 86400000);
    const pendingEnd = new Date(now.getTime() + 14 * 86400000);

    // 1. Completed booking
    const b1 = await prisma.booking.create({
      data: {
        productId: sony.id,
        renterId: marcus.id,
        ownerId: alex.id,
        startDate: pastStart,
        endDate: pastEnd,
        durationDays: 3,
        unitRate: 85,
        subtotal: 255,
        securityDeposit: 350,
        discountAmount: 0,
        platformFee: 25.5,
        ownerPayout: 229.5,
        totalAmount: 605,
        deliveryMethod: "PICKUP",
        status: "COMPLETED",
        pickupStatus: "PICKED_UP",
        returnStatus: "INSPECTED",
      },
    });

    await prisma.payment.create({
      data: {
        bookingId: b1.id,
        userId: marcus.id,
        amount: 605,
        securityDeposit: 350,
        platformCommission: 25.5,
        ownerEarnings: 229.5,
        method: "CARD",
        gateway: "STRIPE",
        transactionRef: "TXN-STR-90812",
        status: "PAID",
        receiptNumber: "RCPT-2026-0001",
      },
    });

    await prisma.review.createMany({
      data: [
        {
          bookingId: b1.id,
          productId: sony.id,
          authorId: marcus.id,
          targetUserId: alex.id,
          rating: 5,
          comment: "Flawless cinema kit. Batteries were 100% charged and Alex walked me through the custom LUTs at pickup.",
          reviewType: "RENTER_TO_PRODUCT",
          isVerifiedBooking: true,
        },
        {
          bookingId: b1.id,
          productId: sony.id,
          authorId: alex.id,
          targetUserId: marcus.id,
          rating: 5,
          comment: "Marcus returned the kit spotless and right on time. Would rent to him again anytime.",
          reviewType: "OWNER_TO_RENTER",
          isVerifiedBooking: true,
        },
      ],
    });

    // 2. Confirmed upcoming booking
    const b2 = await prisma.booking.create({
      data: {
        productId: tesla.id,
        renterId: priya.id,
        ownerId: alex.id,
        startDate: futureStart,
        endDate: futureEnd,
        durationDays: 3,
        unitRate: 115,
        subtotal: 345,
        securityDeposit: 500,
        discountAmount: 51.75,
        platformFee: 29.33,
        ownerPayout: 263.92,
        totalAmount: 793.25,
        couponCode: "WELCOME15",
        deliveryMethod: "PICKUP",
        status: "CONFIRMED",
        pickupStatus: "READY",
        returnStatus: "NOT_RETURNED",
      },
    });

    await prisma.payment.create({
      data: {
        bookingId: b2.id,
        userId: priya.id,
        amount: 793.25,
        securityDeposit: 500,
        platformCommission: 29.33,
        ownerEarnings: 263.92,
        method: "UPI",
        gateway: "RAZORPAY",
        transactionRef: "TXN-RZP-77321",
        status: "PAID",
        receiptNumber: "RCPT-2026-0002",
      },
    });

    // 3. Pending booking request
    const b3 = await prisma.booking.create({
      data: {
        productId: arch.id,
        renterId: marcus.id,
        ownerId: priya.id,
        startDate: pendingStart,
        endDate: pendingEnd,
        durationDays: 2,
        unitRate: 220,
        subtotal: 440,
        securityDeposit: 400,
        discountAmount: 0,
        platformFee: 44,
        ownerPayout: 396,
        totalAmount: 840,
        deliveryMethod: "DELIVERY",
        deliveryAddress: "450 Broadway, New York, NY 10013",
        status: "PENDING",
        pickupStatus: "NOT_STARTED",
        returnStatus: "NOT_RETURNED",
      },
    });

    await prisma.payment.create({
      data: {
        bookingId: b3.id,
        userId: marcus.id,
        amount: 840,
        securityDeposit: 400,
        platformCommission: 44,
        ownerEarnings: 396,
        method: "CARD",
        gateway: "STRIPE",
        transactionRef: "TXN-STR-91405",
        status: "PAID",
        receiptNumber: "RCPT-2026-0003",
      },
    });

    // Messages
    await prisma.message.createMany({
      data: [
        {
          senderId: marcus.id,
          receiverId: alex.id,
          productId: sony.id,
          bookingId: b1.id,
          content: "Hi Alex! Thanks again for the smooth pickup. The 24-70mm GM II was razor sharp.",
          isRead: true,
        },
        {
          senderId: priya.id,
          receiverId: alex.id,
          productId: tesla.id,
          bookingId: b2.id,
          content: "Looking forward to picking up the Model 3 next week! Will the key card be at the Mission address?",
          isRead: false,
        },
      ],
    });

    // Notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: alex.id,
          title: "New Confirmed Booking",
          body: "Priya Nair confirmed a 3-day rental for Tesla Model 3 Long Range AWD.",
          type: "BOOKING",
          link: "/dashboard/owner",
        },
        {
          userId: priya.id,
          title: "New Booking Request",
          body: "Marcus Chen requested Luxury Floral Arch & Chandelier Wedding Package for 2 days.",
          type: "BOOKING",
          link: "/dashboard/owner",
        },
        {
          userId: marcus.id,
          title: "Booking Request Submitted",
          body: "Your booking request for Luxury Floral Arch & Chandelier Wedding Package is awaiting owner approval.",
          type: "BOOKING",
          link: "/dashboard/renter",
        },
      ],
    });

    // Wishlist
    await prisma.wishlist.create({
      data: {
        userId: marcus.id,
        productId: sofa.id,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
