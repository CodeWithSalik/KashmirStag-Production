export interface JournalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface JournalArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  publishedAt: string;
  author: string;
  coverImage: string;
  keywords: string[];
  relatedCategoryHref: string;
  relatedCategoryLabel: string;
  sections: JournalSection[];
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: 'kani-vs-sozni-vs-aari-kashmiri-embroidery-guide',
    title: 'Kani, Sozni, Aari & Tilla: How to Identify Authentic Kashmiri Craftsmanship',
    excerpt:
      'A practical breakdown of Kashmir’s four signature textile traditions—from wooden-bobbin Kani looms and needle-worked Sozni borders to hooked Aari florals and metallic Tilla yokes.',
    category: 'Craftsmanship',
    readTime: '6 min read',
    publishedAt: '2026-12-10',
    author: 'Salik Pirzada',
    coverImage: '/uploads/heritage-collection/12-ruby-crimson-kani-paisley-shawl-hero.jpg',
    keywords: [
      'Kani shawl vs Sozni shawl',
      'Kashmiri Aari embroidery',
      'Tilla work Kashmir suits',
      'Kashmiri textile guide',
    ],
    relatedCategoryHref: '/category/kashmiri-kani-sozni-shawls',
    relatedCategoryLabel: 'Explore Kani & Sozni Shawls',
    sections: [
      {
        heading: 'Why Kashmiri Textiles Stand Apart',
        paragraphs: [
          'Every winter textile originating from the Kashmir valley carries centuries of specialization. Unlike uniform factory embroidery, traditional Kashmiri craft separates weaving from needlework into distinct disciplines—each with its own tools, stitch density, motif vocabulary, and drape.',
          'Understanding what distinguishes Kani weaving from Sozni, Aari, and Tilla helps buyers choose pieces suited to their climate, wardrobe, and occasion—and recognize genuine craft value at a glance.',
        ],
      },
      {
        heading: '1. Kani Loom Weaving (Twill Tapestry with Wooden Bobbins)',
        paragraphs: [
          'Kani is not embroidery at all—the pattern is woven directly into the fabric structure on a traditional handloom using small wooden sticks called kanis instead of a single shuttle. The weaver follows a coded colour chart called a talim, interlocking dyed weft threads row by row.',
          'Because the motif becomes part of the weave itself, Kani shawls and jamawars have a smooth, unified surface with rich chromatic depth across paisleys (badam), Mughal florals, and Shikargah hunting scenes.',
        ],
        bullets: [
          'Pattern sits flush with the cloth rather than raised above it.',
          'Back side mirrors the woven yarn changes neatly with short thread floats in reversible pieces.',
          'Ideal for heirloom shawls, winter wraps, and formal gifting.',
        ],
      },
      {
        heading: '2. Sozni Needlework (Ultra-Fine Hand Needle Stitch)',
        paragraphs: [
          'Sozni uses a fine sewing needle rather than a loom or hook, creating delicate satin-and-stem stitches so flat and dense they blend effortlessly into wool and Pashmina grounds. Motifs are concentrated along pallus, L-borders, or subtle all-over jaals.',
          'Authentic Sozni feels supple rather than stiff; you can fold a Sozni-bordered shawl compactly without hard backing ridges.',
        ],
        bullets: [
          'Flat, razor-sharp floral borders and fine paisley contours.',
          'Reversible or ultra-neat underside with minimal thread bulk.',
          'Pairs cleanly with both ethnic ensembles and structured winter coats.',
        ],
      },
      {
        heading: '3. Aari Crewels (Hooked Chain Stitch) & 4. Tilla (Metallic Thread)',
        paragraphs: [
          'Aari craft uses a pointed awl-like hook to pull vibrant woollen, silk, or staple threads into continuous chain stitches. Because each loop locks cleanly into the surface, Aari creates expressive, textured floral vines across kurtas, woolen suits, pherans, and co-ord sets.',
          'Tilla work uses spun gold, copper, or champagne metallic threads stitched down neatly along necklines, sleeves, and hems—historically reserved for bridal trousseaus and festive winter gatherings.',
        ],
        bullets: [
          'Aari adds warm three-dimensional texture suited to everyday woolen suits and pherans.',
          'Tilla highlights the neckline and cuffs with refined metallic contrast over jewel tones like wine, emerald, and obsidian.',
        ],
      },
    ],
  },
  {
    slug: 'caring-for-pashmina-kani-shawls-velvet-ensembles',
    title: 'Winter Garment Care: Cleaning & Storing Pashmina, Kani Shawls & Velvet Co-ord Sets',
    excerpt:
      'Protect delicate wool weaves, embroidered necklines, and micro-velvet pile across seasons with proper cleaning, steaming, and breathable storage habits.',
    category: 'Garment Care',
    readTime: '5 min read',
    publishedAt: '2026-12-12',
    author: 'Kashmir Stag Editorial',
    coverImage: '/uploads/heritage-collection/18-deep-crimson-ivory-sozni-pashmina-shawl.jpg',
    keywords: [
      'how to wash Kashmiri velvet co-ord set',
      'Pashmina shawl storage India',
      'Kani shawl dry clean guide',
      'winter wool care',
    ],
    relatedCategoryHref: '/category/velvet-coord-sets',
    relatedCategoryLabel: 'Shop Velvet Co-ord Sets',
    sections: [
      {
        heading: 'Preserve the Fibres Before the First Wash',
        paragraphs: [
          'High-pile winter velvet, fine Kashmiri wool, and metallic Tilla work rarely need washing after a single wear. Simply airing a shawl or co-ord set on a padded hanger away from direct afternoon sunlight refreshes the fibres and releases creases naturally.',
          'Avoid spraying alcohol-heavy perfume directly onto Tilla embroidery or fine wool; apply fragrance to pulse points before draping your shawl to prevent tarnishing or dry spots.',
        ],
      },
      {
        heading: 'Cleaning Velvet Co-ord Sets & Embroidered Woolen Suits',
        paragraphs: [
          'Plush velvet co-ord sets and Aari/Tilla woolen suits should always be professionally dry-cleaned—or gently spot-cleaned by hand in cold water using a pH-neutral wool wash with zero wringing or twisting.',
        ],
        bullets: [
          'Never tumble-dry velvet or embroidered wool; lay garments flat over a dry cotton towel in shade.',
          'Never press a hot iron directly onto velvet pile or Tilla thread—use indirect steam from the reverse side with a damp muslin cloth barrier.',
          'Fasten zips or buttons gently and fold along natural seams to prevent stretching around embroidered yokes.',
        ],
      },
      {
        heading: 'Off-Season Storage Through Humid Indian Summers',
        paragraphs: [
          'Once winter ends, make sure every garment is completely clean and bone-dry before packing—perspiration or food traces attract wool moths during monsoon storage. Wrap shawls and embroidered suits in unbleached cotton or muslin cloth rather than airtight plastic bags, which trap humidity.',
          'Replace harsh mothballs in direct contact with wool with natural cedarwood blocks or dried neem leaves wrapped in tissue at the corner of the wardrobe shelf.',
        ],
      },
    ],
  },
  {
    slug: 'kashmiri-pheran-to-modern-velvet-coord-winter-layering',
    title: 'From Traditional Pherans to Tailored Velvet Co-ord Sets: Effortless Winter Layering',
    excerpt:
      'How classic Kashmiri silhouettes adapt to modern city winters—combining warmth, unrestricted movement, and polished styling from office days to evening occasions.',
    category: 'Style Guide',
    readTime: '5 min read',
    publishedAt: '2026-12-13',
    author: 'Salik Pirzada',
    coverImage: '/uploads/winter-collection/ks-velvet-586-deep-wine.jpg',
    keywords: [
      'Kashmiri pheran styling',
      'velvet co-ord set winter India',
      'winter ethnic wear layering',
      'pashmina stole outfits',
    ],
    relatedCategoryHref: '/category/kashmiri-pherans-kurtis',
    relatedCategoryLabel: 'Browse Pherans & Kurtis',
    sections: [
      {
        heading: 'Why Heritage Winter Silhouettes Work Without Heavy Bulk',
        paragraphs: [
          'Across Srinagar and North India, winter dressing has always favoured intelligent layering over stiff outerwear. A structured Aari pheran or super-soft velvet two-piece ensemble traps warm air comfortably next to a lightweight thermal base while remaining easy to move in.',
          'Choosing tailored M–4XL silhouettes or Free-Size relaxed pherans ensures an unrestrictive fit around the shoulders and hips—ideal for long travel days, family dinners, and winter festivities.',
        ],
      },
      {
        heading: 'Three Polished Combinations to Build a Capsule Winter Wardrobe',
        paragraphs: [
          'You do not need dozens of heavy coats to look pulled together across December and January. Pairing neutral bases with one richly woven Kashmir Stag highlight creates instant elevation.',
        ],
        bullets: [
          'Office & Travel Uniform: A Free-Size Aari woolen pheran worn over slim black trousers and a crisp turtleneck, finished with leather loafers or ankle boots.',
          'Evening Elegance: A Deep Wine, Emerald, or Jet Black embroidered velvet co-ord set layered under an ivory or antique-gold Sozni border shawl.',
          'Campus & Everyday Warmth: Textured cable or diamond-knit cardigans paired with denim and a narrow burgundy jamawar stole wrapped neatly as a scarf.',
        ],
      },
      {
        heading: 'Balancing Bold Colour with Restrained Texture',
        paragraphs: [
          'If your suit or velvet set carries heavy placket and hem embroidery, pick a solid or subtle border stole rather than competing all-over prints. Conversely, over a solid black or camel wool ensemble, an all-over Kani shawl or Shikargah wrap becomes the unambiguous centrepiece of your outfit.',
        ],
      },
    ],
  },
  {
    slug: 'spotting-authentic-handloom-weaves-vs-powerloom-imitations',
    title: 'Buyer’s Checklist: Spotting Genuine Kashmiri Craft vs. Mass-Printed Imitations',
    excerpt:
      'Five quick visual and tactile checks—from border continuity and reverse stitching to fabric weight and matte dye character—that protect you when shopping online.',
    category: 'Buyer Guide',
    readTime: '6 min read',
    publishedAt: '2026-12-14',
    author: 'Salik Pirzada',
    coverImage: '/uploads/heritage-collection/01-slate-blue-blush-tilla-suit-hero.jpg',
    keywords: [
      'real vs fake Kani shawl',
      'how to check embroidered Kashmiri suit quality',
      'authentic Kashmiri wear online India',
    ],
    relatedCategoryHref: '/category/kashmiri-embroidered-suits',
    relatedCategoryLabel: 'Explore Embroidered Suits',
    sections: [
      {
        heading: 'Why Online Textile Buyers Need Clear Inspection Standards',
        paragraphs: [
          'Mass-produced digital prints often borrow Kani paisley artwork and Sozni border names, leaving buyers disappointed by stiff polyester finishes or ink-flat patterns that fade after one season. Careful inspection of close-up photography and stitch anatomy immediately reveals whether a piece was woven/embroidered rather than printed.',
        ],
      },
      {
        heading: 'Five Signals of Authentic Construction',
        paragraphs: [
          'Whenever you review product photography or inspect an unboxing at home, look across these five details:',
        ],
        bullets: [
          '1. Three-Dimensional Stitch Depth: Genuine Aari, Tilla, and Sozni sit cleanly into the fabric surface with tactile relief—never flat digital ink.',
          '2. Organic Motif Alignment: Hand-finished embroidery shows slight, natural variation in petal angles and thread tension rather than laser-identical machine repeats.',
          '3. Cohesive Reverse Side: On reversible Kani and jamawar wraps, flipped weft yarns stay neatly integrated into the secondary face without loose synthetic backing film.',
          '4. Matte, Saturated Wool & Velvet Sheen: Quality micro-velvet and fine wool reflect soft light along folds rather than harsh plastic glare.',
          '5. Transparent Business & Tax Provenance: Always verify clear contact channels, verifiable GST registration, return policies, and honest stock quantities rather than endless countdown gimmicks.',
        ],
      },
      {
        heading: 'How Kashmir Stag Inspects Every Small-Batch Release',
        paragraphs: [
          'Every product in Kashmir Stag’s catalogue is stocked in measured batches with live variant inventory per colour and size, studio-photographed directly from real garments (never third-party stock photos), and dispatched from our Jammu & Kashmir operations with a verifiable GST invoice and 7-day return coverage.',
        ],
      },
    ],
  },
  {
    slug: 'winter-wardrobe-gifting-and-sizing-guide-india',
    title: 'Fit, Sizing & Wedding Gifting Guide for Kashmiri Apparel Across India',
    excerpt:
      'Navigate Velvet Co-ord sizing (M–4XL), Teen & Youth Knitwear (13–20 yrs), Free-Size Pherans & Shawls, gift presentation, and Pan-India GST checkout.',
    category: 'Sizing & Gifting',
    readTime: '4 min read',
    publishedAt: '2026-12-16',
    author: 'Kashmir Stag Editorial',
    coverImage: '/uploads/heritage-collection/23-burgundy-jamawar-paisley-stole-draped.jpg',
    keywords: [
      'Kashmiri shawl wedding gift India',
      'velvet co-ord set size guide M to 4XL',
      'Kashmir Stag ordering and COD guide',
    ],
    relatedCategoryHref: '/category/kashmiri-stoles-wraps',
    relatedCategoryLabel: 'Browse Stoles & Wraps',
    sections: [
      {
        heading: 'Choosing the Right Fit Without Guesswork',
        paragraphs: [
          'Across our collections, garments fall into three clear sizing structures designed for comfortable winter wear over inner layers:',
        ],
        bullets: [
          'Velvet Co-ord Sets & Woolen Suits (M, L, XL, 2XL, 3XL, 4XL): True-to-measurement Indian tailoring with relaxed ease for thermal innerwear underneath.',
          'Sweaters & Cardigans (Ages 13–20 / Free Youth Fit): Knitted with natural stretch across textured cable, basketweave, and striped silhouettes.',
          'Pherans, Kani/Sozni Shawls & Stoles (Free Size): Generous, heirloom-proportioned drapes that require zero exact waist or chest measurements—making them effortless gifts.',
        ],
      },
      {
        heading: 'Thoughtful Gifting Ideas by Occasion',
        paragraphs: [
          'If you are gifting a parent, partner, or friend during wedding season or peak winter without knowing their exact size, a Free-Size Reversible Kani Shawl, Sozni Border Pashmina Shawl, or Burgundy Jamawar Stole eliminates sizing risk entirely while carrying heirloom significance.',
          'For milestone birthdays or festive trousseaus, pair a floral-jaal Pheran or Tilla-yoke Velvet Co-ord Set with checkout code KASHMIR30 (30% OFF on orders of ₹999 or more) for immediate savings.',
        ],
      },
      {
        heading: 'Checkout, Pan-India Shipping & Returns Made Transparent',
        paragraphs: [
          'You can place orders seamlessly as a guest or signed-in member using Razorpay (UPI, cards, net banking) with free express shipping over ₹999, or select Cash on Delivery (+₹99 handling fee). Every shipment carries an official PDF GST tax invoice and 7-day return & exchange eligibility.',
        ],
      },
    ],
  },
];

export function getJournalArticleBySlug(slug: string): JournalArticle | undefined {
  return JOURNAL_ARTICLES.find((a) => a.slug === slug);
}
