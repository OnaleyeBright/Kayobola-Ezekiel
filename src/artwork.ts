// Original portfolio media, in the reference site’s display order.
export type Artwork = { src: string; alt: string; label: string; video?: boolean }

export const artwork: Record<"portrait" | "recap" | "church" | "catalyst" | "laa" | "social" | "food" | "fintech" | "health", Artwork[]> = {
  "portrait": [
    {
      "src": "/artwork/portrait/kayobola-ezekiel-portrait.jpeg",
      "alt": "Portrait of Kayobola Ezekiel, brand identity designer",
      "label": ""
    }
  ],
  "recap": [
    {
      "src": "/artwork/recap/service-recap-01.webp",
      "alt": "Sunday Recap cover post — speakers on stage with the ICFCWJ infinity mark over a blue riso backdrop",
      "label": ""
    },
    {
      "src": "/artwork/recap/service-recap-02.webp",
      "alt": "ICFCWJ Welcome post — attendees photographed in a grid over blue with oversized WELCOME type",
      "label": ""
    },
    {
      "src": "/artwork/recap/service-recap-03.webp",
      "alt": "For Such A Time post — worship leader collage with the declaration 'I declare that I am positioned by God for such a time as this'",
      "label": ""
    },
    {
      "src": "/artwork/recap/service-recap-04.webp",
      "alt": "For Such A Time post — Thursday and Saturday declarations collage in blue and orange duotone",
      "label": ""
    },
    {
      "src": "/artwork/recap/service-recap-05.png",
      "alt": "For Such A Time post — black and white worship collage with red ORANNIMISEFAYATIMI vertical type",
      "label": ""
    },
    {
      "src": "/artwork/recap/service-recap-06.webp",
      "alt": "For Such A Time post — preacher in black and white with 'Your heart must learn to cry... compassion' type collage",
      "label": ""
    },
    {
      "src": "/artwork/recap/service-recap-07.webp",
      "alt": "For Such A Time post — 'Pray about it. You cannot serve God and not be a man of prayer' collage with the ICFCWJ mark",
      "label": ""
    }
  ],
  "church": [
    {
      "src": "/artwork/church/celebration-welcome-home.png",
      "alt": "Celebration Church Akure 'Welcome Home — In Christ, For Christ, With Joy' Sunday flyer",
      "label": "Celebration Church — Welcome Home"
    },
    {
      "src": "/artwork/church/prayer-sent.jpg",
      "alt": "Celebration Church Akure 'Prayer Sent' Sunday service flyer",
      "label": "Celebration Church — Prayer Sent"
    },
    {
      "src": "/artwork/church/prayer-garden.webp",
      "alt": "Celebration Church Akure 'Pray' Sunday flyer for The Garden in Eden series at Celebr8 Centre, Alagbaka GRA",
      "label": "Celebration Church — Pray"
    },
    {
      "src": "/artwork/church/welcome-once-again.webp",
      "alt": "Celebration Church Akure 'Welcome Once Again' second-timer banner with Apostle Emmanuel Iren",
      "label": "Celebration Church — Welcome Once Again"
    },
    {
      "src": "/artwork/church/first-timer.webp",
      "alt": "Celebration Church Akure 'First Timer? Say Hi. We Reserved A Seat For You!' welcome flyer for The Garden in Eden Sunday series",
      "label": "Celebration Church — First Timer"
    },
    {
      "src": "/artwork/church/mdwk-service.webp",
      "alt": "Celebration Church Akure 'MDWK Service' every Wednesday 6PM banner with Apostle Emmanuel Iren",
      "label": "Celebration Church — Midweek Service"
    },
    {
      "src": "/artwork/church/ministration-durable.jpg",
      "alt": "Celebration Church Akure 'Ministration' flyer for Durable Riches and Righteousness Sunday",
      "label": "Celebration Church — Ministration"
    },
    {
      "src": "/artwork/church/worship-durable.jpg",
      "alt": "Celebration Church Akure 'Worship' flyer for Durable Riches and Righteousness Sunday",
      "label": "Celebration Church — Worship"
    },
    {
      "src": "/artwork/church/sermon-anniversary.jpg",
      "alt": "Celebration Church Akure 'Sermon' flyer for the CCI 3rd year anniversary",
      "label": "Celebration Church — 3rd Anniversary Sermon"
    },
    {
      "src": "/artwork/church/worship-healing.jpg",
      "alt": "Celebration Church Akure 'Worship' flyer for A Healing Church Sunday",
      "label": "Celebration Church — Worship, A Healing Church"
    },
    {
      "src": "/artwork/church/ministration-healing.jpg",
      "alt": "Celebration Church Akure black and white 'Ministration' flyer for A Healing Church Sunday",
      "label": "Celebration Church — Ministration, A Healing Church"
    },
    {
      "src": "/artwork/church/ministration-nov-1st.png",
      "alt": "Celebration Church Akure 'Ministration' red collage flyer for Sunday/Watch Men, November 1st at Celebr8 Centre, Alagbaka GRA",
      "label": "Celebration Church — Ministration, Nov 1st"
    },
    {
      "src": "/artwork/church/apv-setlist.png",
      "alt": "Akure Apostolic Visitation March 2026 evening session worship setlist",
      "label": "APV Setlist — Evening session"
    },
    {
      "src": "/artwork/church/thank-you-apv.jpg",
      "alt": "Akure Apostolic Visitation thank-you flyer for Apostle Emmanuel Iren",
      "label": "APV — Thank you Apostle"
    },
    {
      "src": "/artwork/church/thank-you-apostle.jpg",
      "alt": "'Thank You Apostle Emmanuel Iren' appreciation flyer",
      "label": "Thank you, Apostle Emmanuel Iren"
    },
    {
      "src": "/artwork/church/life-is-in-jesus.jpg",
      "alt": "RCCG House of David 'Life Is In Jesus' monthly evangelism flyer",
      "label": "RCCG House of David — Life Is In Jesus"
    },
    {
      "src": "/artwork/church/rccg-mountain-top-hope-in-jesus.png",
      "alt": "RCCG Mountain Top 'Hope In Jesus' service flyer for 9:00 AM, 3rd November 2026 at The University of Texas, Austin",
      "label": "RCCG Mountain Top — Hope In Jesus"
    },
    {
      "src": "/artwork/church/rccg-mountain-top-2.png",
      "alt": "RCCG Mountain Top 'Hope In Jesus' alternate flyer with speaker portrait and crown of thorns for 3rd November 2026 in Austin",
      "label": "RCCG Mountain Top — Hope In Jesus, Alt"
    },
    {
      "src": "/artwork/church/salt-moses.jpg",
      "alt": "SALT Ife 'Moses: A Rod and Many Tears Part 2' teaching flyer",
      "label": "SALT Ife — Moses Part 2"
    },
    {
      "src": "/artwork/church/salt-dreams.jpg",
      "alt": "SALT Lagos 'Dreams — a study on dreams and how to respond to them' flyer",
      "label": "SALT Lagos — Dreams"
    },
    {
      "src": "/artwork/church/salt-warfare.jpg",
      "alt": "SALT Ife 'The Christian & Spiritual Warfare 2' flyer",
      "label": "SALT Ife — Spiritual Warfare 2"
    },
    {
      "src": "/artwork/church/salt-too-good.jpg",
      "alt": "SALT 11th Annual August Meeting 'Euaggelion: Too Good To Be True' flyer",
      "label": "SALT — Too Good To Be True"
    },
    {
      "src": "/artwork/church/salt-hypostases.jpg",
      "alt": "SALT 'Hypostases — Christian apologetics on Trinity and hypostatic union' flyer",
      "label": "SALT — Hypostases"
    }
  ],
  "catalyst": [
    {
      "src": "/artwork/catalyst/cap.webp",
      "alt": "The Catalyst Circle branded green cap",
      "label": "Cap"
    },
    {
      "src": "/artwork/catalyst/tote.webp",
      "alt": "The Catalyst Circle branded tote bag",
      "label": "Tote bag"
    },
    {
      "src": "/artwork/catalyst/flag.webp",
      "alt": "The Catalyst Circle feather flag",
      "label": "Feather flag"
    },
    {
      "src": "/artwork/catalyst/logo-variations.png",
      "alt": "The Catalyst Circle logo on green, white, gold and black backgrounds",
      "label": "Logo variations"
    },
    {
      "src": "/artwork/catalyst/catalyst-circle-brand.png",
      "alt": "The Catalyst Circle brand board with logo meaning, colours and typography",
      "label": "Brand board"
    },
    {
      "src": "/artwork/catalyst/brand-presentation.png",
      "alt": "The Catalyst Circle brand presentation with app icon, palette, typography and mockups",
      "label": "Brand presentation"
    },
    {
      "src": "/artwork/catalyst/admission-flyer.png",
      "alt": "The Catalyst Circle 'You Got The Admission? Now, What Next?' community flyer",
      "label": "Admission flyer"
    }
  ],
  "laa": [
    {
      "src": "/artwork/laa/Big_Billboard_Mockup.webp",
      "alt": "LAA Capital billboard displaying the brand identity",
      "label": "Billboard"
    },
    {
      "src": "/artwork/laa/Business_Card.png",
      "alt": "LAA Capital business cards showing the monogram and contact details",
      "label": "Business cards"
    },
    {
      "src": "/artwork/laa/Sign_Board.webp",
      "alt": "LAA Capital exterior sign board",
      "label": "Exterior signage"
    },
    {
      "src": "/artwork/laa/Phone_Mockup_1.webp",
      "alt": "LAA Capital app icon and mobile screen",
      "label": "App icon"
    },
    {
      "src": "/artwork/laa/Letter_Head_Case.png",
      "alt": "LAA Capital letterhead and stationery set",
      "label": "Stationery"
    },
    {
      "src": "/artwork/laa/ID_CARD.webp",
      "alt": "LAA Capital staff identity card on a lanyard",
      "label": "Identity cards"
    },
    {
      "src": "/artwork/laa/Free_Circle_Signage.webp",
      "alt": "LAA Capital circular wall signage",
      "label": "Wall signage"
    },
    {
      "src": "/artwork/laa/Short_Sign_Post.png",
      "alt": "LAA Capital branded flags and sign post",
      "label": "Flags & sign post"
    },
    {
      "src": "/artwork/laa/Tote_Bag_1.webp",
      "alt": "LAA Capital branded tote bag",
      "label": "Tote bag"
    },
    {
      "src": "/artwork/laa/Wristband.webp",
      "alt": "LAA Capital branded wristbands",
      "label": "Wristbands"
    }
  ],
  "social": [
    {
      "src": "/artwork/social/trybe-ex.png",
      "alt": "Trybe eX June creative campaign design",
      "label": "Trybe eX"
    },
    {
      "src": "/artwork/social/zoravelle-bottle.png",
      "alt": "Zoravelle Perfumes luxury fragrance bottle teaser design",
      "label": "Zoravelle Perfumes"
    },
    {
      "src": "/artwork/social/future.png",
      "alt": "Jarem Travels Canada permanent residency campaign design",
      "label": "Jarem Travels"
    },
    {
      "src": "/artwork/social/feshmoure.png",
      "alt": "Fashmoure Kiddies new month social media design",
      "label": "Fashmoure Kiddies"
    },
    {
      "src": "/artwork/social/banky-furniture.png",
      "alt": "Banky Furniture home furniture promotional design",
      "label": "Banky Furniture"
    },
    {
      "src": "/artwork/social/banji.webp",
      "alt": "Folabanji Oyinlade birthday celebration campaign design",
      "label": "SALT"
    },
    {
      "src": "/artwork/social/aric.webp",
      "alt": "Welcome to ARIC season real estate campaign design",
      "label": "ARIC"
    },
    {
      "src": "/artwork/social/wendy.webp",
      "alt": "Old school love affairs food campaign design",
      "label": "Wendy's Kitchen"
    },
    {
      "src": "/artwork/social/mama-yemisi.webp",
      "alt": "Yemi's Home Treat catering services campaign design",
      "label": "Yemi's Home Treat"
    },
    {
      "src": "/artwork/social/akure-hub.webp",
      "alt": "June new month campaign design for a technology community",
      "label": "Akure Tech Hub"
    },
    {
      "src": "/artwork/social/do-wear-it.webp",
      "alt": "Sneaker sales promotional campaign design",
      "label": "Do Wear It"
    },
    {
      "src": "/artwork/social/phelaxity.webp",
      "alt": "June new month team campaign design",
      "label": "Phelaxity"
    },
    {
      "src": "/artwork/social/summit.webp",
      "alt": "Welcome to June campaign design for a creator summit",
      "label": "Ibadan Creator Summit"
    },
    {
      "src": "/artwork/social/jls-airport.jpeg",
      "alt": "Airport pickup and drop-off promotional campaign design",
      "label": "JL's Airport"
    },
    {
      "src": "/artwork/social/olusa-ojo-webinar.png",
      "alt": "Olusa-Ojo Promise online webinar announcement design",
      "label": "The Olusa-Ojo Promise"
    },
    {
      "src": "/artwork/social/olusa-ojo-speaker.png",
      "alt": "Olusa-Ojo Promise guest speaker spotlight design",
      "label": "The Olusa-Ojo Promise"
    },
    {
      "src": "/artwork/social/olusa-ojo-countdown.png",
      "alt": "Five days to go webinar countdown design",
      "label": "The Olusa-Ojo Promise"
    },
    {
      "src": "/artwork/social/ayomide-convocation.png",
      "alt": "Convocation ceremony invitation design",
      "label": "Ayomide Oladapo"
    },
    {
      "src": "/artwork/social/catalyst-circle.png",
      "alt": "Catalyst Circle university community campaign design",
      "label": "Catalyst Circle"
    },
    {
      "src": "/artwork/social/dr-akinsanya-induction.jpg",
      "alt": "Medical induction ceremony invitation design",
      "label": "Dr. Akinsanya Precious"
    },
    {
      "src": "/artwork/social/dr-akinsanya-thankyou.jpg",
      "alt": "Induction congratulations thank you design",
      "label": "Dr. Akinsanya Precious"
    },
    {
      "src": "/artwork/social/pulsepoint-vacancy.png",
      "alt": "Chef vacancy recruitment design",
      "label": "PulsePoint Cuisine"
    },
    {
      "src": "/artwork/social/pulsepoint-breakfast.png",
      "alt": "Breakfast before MB student discount design",
      "label": "PulsePoint Cuisine"
    },
    {
      "src": "/artwork/social/pulsepoint-hiring.png",
      "alt": "Hiring announcement chef vacancy design",
      "label": "PulsePoint Cuisine"
    },
    {
      "src": "/artwork/social/mavelle-kitchen.png",
      "alt": "Mavelle Kitchen Good Food Great Moments jollof rice design",
      "label": "Mavelle Kitchen"
    },
    {
      "src": "/artwork/social/mavelle-kitchen-motion.mp4",
      "alt": "Mavelle Kitchen animated motion design",
      "label": "Mavelle Kitchen",
      "video": true
    },
    {
      "src": "/artwork/social/laa-bienvenidos.webp",
      "alt": "Bienvenidos a LAA Capital launch announcement design",
      "label": "LAA Capital"
    },
    {
      "src": "/artwork/social/laa-viva.webp",
      "alt": "LAA Capital está viva launch campaign design",
      "label": "LAA Capital"
    },
    {
      "src": "/artwork/social/laa-mercados.webp",
      "alt": "LAA Capital Diseñado para los Mercados campaign design",
      "label": "LAA Capital"
    },
    {
      "src": "/artwork/social/veloura-jewelry-01.png",
      "alt": "Veloura Jewelry diamond ring design with a message to discover your perfect ring",
      "label": "Veloura Jewelry"
    },
    {
      "src": "/artwork/social/veloura-jewelry-02.png",
      "alt": "Veloura Jewelry emerald ring campaign inviting customers to explore the collection",
      "label": "Veloura Jewelry"
    },
    {
      "src": "/artwork/social/veloura-jewelry-03.png",
      "alt": "Veloura Jewelry diamond ring campaign celebrating beauty, love, and timeless style",
      "label": "Veloura Jewelry"
    }
  ],
  "food": [
    {
      "src": "/artwork/food/mavelle-burger.png",
      "alt": "Mavelle Kitchen juicy burger flyer",
      "label": "Juicy burger"
    },
    {
      "src": "/artwork/food/east-soul-food-story-01.jpeg",
      "alt": "East Soul Restaurant & Lounge food campaign opener with branded takeout bag",
      "label": "East Soul · Did you know?"
    },
    {
      "src": "/artwork/food/east-soul-food-story-02.jpeg",
      "alt": "East Soul Restaurant & Lounge campaign about saying I'm not hungry",
      "label": "East Soul · I'm not hungry"
    },
    {
      "src": "/artwork/food/east-soul-food-story-03.jpeg",
      "alt": "East Soul Restaurant & Lounge campaign about sharing a taste of your meal",
      "label": "East Soul · Just a taste"
    },
    {
      "src": "/artwork/food/east-soul-food-story-04.jpeg",
      "alt": "East Soul Restaurant & Lounge campaign about being on a diet around jollof rice",
      "label": "East Soul · The diet saying"
    },
    {
      "src": "/artwork/food/east-soul-food-story-05.jpeg",
      "alt": "East Soul Restaurant & Lounge campaign about ordering something small",
      "label": "East Soul · Something small"
    },
    {
      "src": "/artwork/food/east-soul-food-story-06.jpeg",
      "alt": "East Soul Restaurant & Lounge campaign asking viewers to recognize themselves",
      "label": "East Soul · Recognize yourself"
    },
    {
      "src": "/artwork/food/mavelle-delivery.png",
      "alt": "Mavelle Kitchen 'Your next favourite meal is waiting' delivery flyer",
      "label": "Delivery flyer"
    },
    {
      "src": "/artwork/food/mavelle-menu.png",
      "alt": "Mavelle Kitchen food menu flyer",
      "label": "Food menu"
    },
    {
      "src": "/artwork/food/mavelle-pepper-soup.png",
      "alt": "Mavelle Kitchen pepper soup flyer",
      "label": "Pepper soup"
    },
    {
      "src": "/artwork/food/mavelle-stew.png",
      "alt": "Mavelle Kitchen signature stew flyer",
      "label": "Signature stew"
    }
  ],
  "fintech": [
    {
      "src": "/artwork/fintech/zoravel-business-school-01.png",
      "alt": "Zoravel Business School Why Every Business Needs A Strategy To Grow carousel cover design",
      "label": "Zoravel Business School"
    },
    {
      "src": "/artwork/fintech/zoravel-business-school-02.png",
      "alt": "Zoravel Business School Busy Doesn't Always Mean Growing carousel design",
      "label": "Zoravel Business School"
    },
    {
      "src": "/artwork/fintech/zoravel-business-school-03.png",
      "alt": "Zoravel Business School Know Where You're Going strategy carousel design",
      "label": "Zoravel Business School"
    },
    {
      "src": "/artwork/fintech/zoravel-business-school-04.png",
      "alt": "Zoravel Business School Give Customers A Reason To Choose You carousel design",
      "label": "Zoravel Business School"
    },
    {
      "src": "/artwork/fintech/zoravel-business-school-05.png",
      "alt": "Zoravel Business School Turn Your Goal Into Action carousel design",
      "label": "Zoravel Business School"
    },
    {
      "src": "/artwork/fintech/zoravel-business-school-06.png",
      "alt": "Zoravel Business School Build For The Long Term carousel design",
      "label": "Zoravel Business School"
    },
    {
      "src": "/artwork/fintech/zoravel-business-school-07.png",
      "alt": "Zoravel Business School Stop Guessing Start Strategising carousel design",
      "label": "Zoravel Business School"
    },
    {
      "src": "/artwork/fintech/uplift-1.webp",
      "alt": "Uplift digital payments campaign design one",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-2.webp",
      "alt": "Uplift digital payments campaign design two",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-3.webp",
      "alt": "Uplift digital payments campaign design three",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-4.webp",
      "alt": "Uplift digital payments campaign design four",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-5.webp",
      "alt": "Uplift digital payments campaign design five",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-6.webp",
      "alt": "Uplift digital payments campaign design six",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-7.webp",
      "alt": "Uplift Make It Happen With Us savings campaign design",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-8.webp",
      "alt": "Uplift Save With Ease, Trust and Interest campaign design",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-9.webp",
      "alt": "Uplift Christmas land ownership campaign design",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-10.png",
      "alt": "Uplift Make Every Payment Count campaign design",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-11.png",
      "alt": "Uplift Make Paying Easier Make Selling Easier campaign design",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-12.png",
      "alt": "Uplift Aim For More Sell With Precision campaign design",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-13.png",
      "alt": "Uplift Every Sale Starts With A Payment app download design",
      "label": "Uplift"
    },
    {
      "src": "/artwork/fintech/uplift-14.png",
      "alt": "Uplift Your Customer Is Ready To Buy campaign design",
      "label": "Uplift"
    }
  ],
  "health": [
    {
      "src": "/artwork/health/eliacare-01.png",
      "alt": "EliCare Care Goes Beyond The Clinic World carousel cover design",
      "label": "EliCare"
    },
    {
      "src": "/artwork/health/eliacare-02.png",
      "alt": "EliCare Care Starts With Knowledge carousel design",
      "label": "EliCare"
    },
    {
      "src": "/artwork/health/eliacare-03.png",
      "alt": "EliCare Stronger Together carousel design",
      "label": "EliCare"
    },
    {
      "src": "/artwork/health/eliacare-04.png",
      "alt": "EliCare Every Moment Matters carousel design",
      "label": "EliCare"
    },
    {
      "src": "/artwork/health/eliacare-05.png",
      "alt": "EliCare Every Story Deserves To Be Heard carousel design",
      "label": "EliCare"
    }
  ]
}
