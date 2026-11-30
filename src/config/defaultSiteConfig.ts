import { SiteConfig } from '../types/siteConfig';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  schemaVersion: 2,
  brand: {
    monogram: 'NJ',
    name: 'Nazar Jalalzai',
    role: 'Digital Marketer',
    tagline: 'Think Smart. Market Better.',
    copyright: '© 2026 Nazar Jalalzai. All Rights Reserved.',
  },
  theme: {
    primaryBlue: '#3b82f6',
    primaryPurple: '#8b5cf6',
    glowIntensity: 0.9,
    rotationSpeed: 1.1,
    full3DSpin: true,
    floatIntensity: 1.0,
    cardTilt3D: true,
    customCursor: true,
  },
  layout: {
    sections: [
      { id: 'front-portrait', label: 'Front Full Image', visible: true },
      { id: 'hero', label: 'Hero & 3D NJ Logo', visible: true },
      { id: 'services', label: 'Our Services', visible: true },
      { id: 'portfolio', label: 'Latest Work Portfolio', visible: true },
      { id: 'about', label: 'About & 3D Laptop', visible: true },
      {
        id: 'testimonials-contact',
        label: 'Reviews & Contact',
        visible: true,
      },
    ],
  },
  hero: {
    kicker: 'Digital Marketing Agency',
    headlineLine1: 'We Build Brands.',
    headlineLine2: 'We Create Growth.',
    subheadline: 'Simple Plans. Real Results.',
    description:
      'From Facebook and Instagram ads to online stores and videos, we help your business get more customers online.',
    primaryCtaText: "Let's Grow Together",
    secondaryCtaText: 'Watch Intro',
    introSummary:
      'We help businesses grow online with Facebook and Instagram ads, daily social media posts, clean Shopify stores, and eye-catching videos.',
  },
  portrait: {
    imageDataUrl: '',
    caption: 'Nazar Jalalzai',
    badgeText: 'Founder & Digital Marketer',
    headline: 'Helping Your Business Grow Online',
    subtext:
      'I help business owners get more sales and customers using clear ads, clean online stores, and engaging videos.',
    ctaText: 'Work With Me',
    imageFit: 'cover',
    imagePosition: 'top',
    scroll3DStrength: 1.1,
  },
  services: {
    kicker: 'Our Services',
    headingPrefix: 'What We',
    headingHighlight: 'Offer?',
    subtitle: 'Simple services to grow your business online.',
    items: [
      {
        id: 'srv-meta-ads',
        title: 'Meta Ads',
        tagline: 'Reach People. Get Sales.',
        description:
          'We run clear Facebook and Instagram ads that reach the right buyers and bring real messages, leads, and sales.',
        deliverables: [
          'Complete Facebook & Instagram ad setup',
          'Eye-catching ad photos and short videos',
          'Website tracking so every sale is counted',
          'Weekly checks to lower your ad cost',
        ],
        iconKey: 'meta-ads',
      },
      {
        id: 'srv-digital-marketing',
        title: 'Digital Marketing',
        tagline: 'Grow Your Brand.',
        description:
          'A clear step-by-step online marketing plan to bring more visitors, turn them into buyers, and keep them coming back.',
        deliverables: [
          'Simple monthly growth plan for your business',
          'Checking your website so more visitors buy',
          'Follow-up messages by email and WhatsApp',
          'Easy-to-read monthly results report',
        ],
        iconKey: 'digital-marketing',
      },
      {
        id: 'srv-social-media',
        title: 'Social Media Marketing',
        tagline: 'Post. Engage. Grow.',
        description:
          'Daily and weekly posts, Reels, and videos on Instagram, TikTok, Facebook, and YouTube to grow your followers and trust.',
        deliverables: [
          'Monthly posting plan and easy video ideas',
          'Short Reels and TikTok videos that get views',
          'Replying and growing a loyal audience',
          'Monthly report on views, likes, and followers',
        ],
        iconKey: 'social-media',
      },
      {
        id: 'srv-shopify',
        title: 'Shopify',
        tagline: 'Sell More Online.',
        description:
          'Clean, fast Shopify online stores that look great on mobile phones and make it easy for customers to order.',
        deliverables: [
          'Full Shopify store setup that looks great on mobile',
          'Clear product pages with photos and simple details',
          'Easy payment and shipping setup',
          'Fast checkout so fewer people leave their cart',
        ],
        iconKey: 'shopify',
      },
      {
        id: 'srv-video-editing',
        title: 'Video Editing',
        tagline: 'Clean Edits. More Views.',
        description:
          'Smooth, fast-paced Reels, TikToks, YouTube videos, and video ads made to grab attention in the first 3 seconds.',
        deliverables: [
          'Short Reels, Shorts & TikTok edits with clear captions',
          'Video ads made for Facebook, Instagram & YouTube',
          'Clean colors, smooth cuts, and clear sound',
          'Different opening clips to see what gets more clicks',
        ],
        iconKey: 'video-editing',
      },
      {
        id: 'srv-ai-image',
        title: 'AI Image Generation',
        tagline: 'Custom Visuals. Fast & Unique.',
        description:
          'We create eye-catching AI product photos, ad posters, and brand images made to stand out on social media and websites.',
        deliverables: [
          'Studio-style product photos made with AI',
          'Eye-catching ad posters and social media visuals',
          'YouTube thumbnails and website banners',
          'Clean custom edits ready for any ad size',
        ],
        iconKey: 'ai-image',
        imageFit: 'contain',
      },
      {
        id: 'srv-ai-video',
        title: 'AI Video Generation',
        tagline: 'Smart Videos. More Views.',
        description:
          'We create modern AI product videos, talking presenter clips, and short video ads that grab attention and bring buyers.',
        deliverables: [
          'AI UGC product videos and presenter clips',
          'Short AI video ads for Facebook, Instagram & TikTok',
          'Clear voiceovers, smooth motion, and captions',
          'Fast testing clips to see which video sells best',
        ],
        iconKey: 'ai-video',
        imageFit: 'contain',
      },
    ],
  },
  about: {
    kicker: 'About Me',
    headingPrefix: "Hi, I'm",
    headingHighlight: 'Nazar Jalalzai',
    bio: 'I am a Digital Marketer who loves helping businesses grow online with simple plans, honest work, and modern tools.',
    expandedBio:
      'I work closely with business owners, online shops, and small brands to turn their ad budget into real customers. Whether you need better Facebook ads, a clean Shopify store, or engaging videos, I explain everything in plain words and focus on real results.',
    specialties: [
      'Meta Ads Expert',
      'Social Media Manager',
      'Shopify Store Builder',
      'Video Editor',
    ],
    ctaText: 'Know More About Me',
    stats: [
      {
        id: 'stat-clients',
        value: '8',
        label: 'Happy Clients',
        iconKey: 'clients',
      },
      {
        id: 'stat-rating',
        value: '4.0/5',
        label: 'Client Rating',
        iconKey: 'rating',
      },
      {
        id: 'stat-reach',
        value: '5',
        label: 'Projects Done',
        iconKey: 'reach',
      },
    ],
    hologramBadgeText: 'Grow Together',
  },
  portfolio: {
    kicker: 'My Work',
    headingPrefix: 'Our',
    headingHighlight: 'Latest Work',
    subtitle: 'Real projects. Simple results.',
    ctaText: 'View All Projects',
    projects: [
      {
        id: 'proj-social-campaign',
        title: 'Social Media Campaign',
        category: 'Social Media Marketing',
        visualType: 'social-phone',
        metric: '+240% More Reach in 90 Days',
        client: 'Veloce Apparel',
        summary:
          'Made short Reels and TikTok videos with simple, catchy openings so more people noticed the brand.',
        strategy:
          'Created 24 short vertical videos every month and boosted the best ones to reach new buyers.',
        outcome:
          'Got over 1.4M views, 3x more link clicks, and a lower cost per customer.',
        tags: ['Instagram Reels', 'TikTok Videos', 'Content Plan'],
      },
      {
        id: 'proj-brand-growth',
        title: 'Brand Growth Strategy',
        category: 'Meta Ads & Sales',
        visualType: 'growth-bars',
        metric: '4.2x Return on Ad Spend',
        client: 'TechVision Solutions',
        summary:
          'Helped the brand grow from small local tests to getting daily leads and customer calls online.',
        strategy:
          'Tested different ad messages for different buyers and sent them to fast, simple signup pages.',
        outcome:
          'Brought in 310+ quality customer leads in 3 months at a 41% lower cost per call.',
        tags: ['Meta Ads', 'More Leads', 'Better Pages'],
      },
      {
        id: 'proj-ecommerce-store',
        title: 'E-commerce Store',
        category: 'Shopify & Online Ads',
        visualType: 'ecommerce-cart',
        metric: '$185K+ Monthly Store Sales',
        client: 'Aura Botanics',
        summary:
          'Rebuilt their Shopify store to make shopping easy on phones and added simple product bundle deals.',
        strategy:
          'Cleaned up product pages, added real customer reviews, and made checkout quick and simple.',
        outcome:
          'Doubled the share of visitors who bought (from 1.7% to 3.4%) and raised average orders by 28%.',
        tags: ['Shopify', 'Clean Design', 'Product Ads'],
      },
      {
        id: 'proj-creative-branding',
        title: 'Creative Branding',
        category: 'Brand Look & Ads',
        visualType: 'brand-cube',
        metric: '2.6x More Ad Clicks',
        client: 'NJ Studio & Partners',
        summary:
          'Designed a fresh 3D dark-neon brand look and ready-to-use social media ad styles.',
        strategy:
          'Used matching colors, clean fonts, and bold 3D visuals across every post and ad.',
        outcome:
          'Made 44% of viewers stop scrolling on ads and made the brand easy to recognize.',
        tags: ['3D Look', 'Ad Designs', 'Brand Style'],
      },
      {
        id: 'proj-social-ad-designs',
        title: 'Social Media & Ad Designs',
        category: 'Graphic & Ad Design',
        visualType: 'design-board',
        imageFit: 'contain',
        metric: 'Scroll-Stopping Ad & Post Graphics',
        client: 'Brand Design Collection',
        summary:
          'Clean, bold social media posts, carousel slides, and ad banners designed to look great on every phone screen.',
        strategy:
          'Used clear headlines, balanced colors, and strong product layouts so buyers stop scrolling and click.',
        outcome:
          'Gave brands a cleaner, more trusted look and helped bring more ad clicks and profile visits.',
        tags: ['Post Designs', 'Ad Banners', 'Social Graphics'],
      },
      {
        id: 'proj-ai-visual-designs',
        title: 'AI Visual & Brand Designs',
        category: 'AI Creative Design',
        visualType: 'design-board',
        imageFit: 'contain',
        metric: 'Custom AI Images & Creative Art',
        client: 'NJ Design Studio',
        summary:
          'Custom AI-generated product photos, creative scenes, and brand visuals made for ads, stores, and campaigns.',
        strategy:
          'Combined modern AI image generation with clean editing to make studio-level visuals fast.',
        outcome:
          'Ready-to-post creative visuals that save time and make products look high quality online.',
        tags: ['AI Images', 'Product Scenes', 'Creative Design'],
      },
    ],
  },
  recentWork: {
    kicker: 'AI UGC Videos',
    headingPrefix: 'AI UGC',
    headingHighlight: 'Videos',
    subtitle:
      'Short product videos made to grab attention and show products clearly.',
    videos: [
      {
        id: 'ugc-reel-1',
        title: 'Skincare Product Video',
        format: 'AI UGC Video',
        caption:
          'Clear product demo video with smooth pacing, bright studio look, and easy-to-read captions.',
        duration: '0:11',
        posterKey: 'skincare',
        videoUrl: './videos/ugc-reel-1-1795905076140.mp4',
      },
      {
        id: 'ugc-reel-2',
        title: 'Tech Unboxing Video',
        format: 'AI UGC Video',
        caption:
          'Fast-paced unboxing video with clear voiceover and smooth cuts made to bring sales.',
        duration: '0:10',
        posterKey: 'tech',
        videoUrl: './videos/ugc-reel-2-1795905085733.mp4',
      },
    ],
  },
  testimonials: {
    kicker: 'Client Reviews',
    heading: 'What Clients Say',
    subtitle: "Honest words from businesses and creators I've worked with.",
    items: [
      {
        id: 'test-bilal',
        quote:
          'Nazar ran Meta ads for our online clothing page for the first time and helped us get steady daily WhatsApp messages. He replies on time and explains everything clearly.',
        author: 'Bilal Raza',
        role: 'Owner',
        company: 'Raza Menswear, Lahore',
        rating: 5,
        initials: 'BR',
      },
      {
        id: 'test-ayesha',
        quote:
          'I needed help setting up my Instagram page and Reels. Nazar edited clean short videos for my kitchen brand and guided me on what to post each week. Very good experience.',
        author: 'Ayesha Siddiqui',
        role: 'Founder',
        company: 'Zayka Homemade, Karachi',
        rating: 4,
        initials: 'AS',
      },
      {
        id: 'test-usman',
        quote:
          'We asked Nazar to organize our Shopify store products and improve the mobile look. The store looks much cleaner now and customers find items easily. Honest and hardworking.',
        author: 'Usman Tariq',
        role: 'Co-Founder',
        company: 'PakCraft Leather, Sialkot',
        rating: 4,
        initials: 'UT',
      },
      {
        id: 'test-hamza',
        quote:
          'Very cooperative guy. He started our Facebook ad campaign on a small budget, checked the results with us every few days, and helped bring real local buyers to our page.',
        author: 'Hamza Qureshi',
        role: 'Manager',
        company: 'Qureshi Electronics, Islamabad',
        rating: 5,
        initials: 'HQ',
      },
    ],
  },
  contact: {
    kicker: 'Contact Me',
    headingPrefix: "Let's Work",
    headingHighlight: 'Together!',
    subtitle: 'Have a project in mind? Send a message and let us grow your business.',
    ctaText: 'Contact Me',
    email: 'nazarjalalzai36@gmail.com',
    phone: '+92 3098059749',
    location: 'Pakistan · Remote Worldwide',
    whatsappEnabled: true,
    whatsappMessage: "Hi Nazar! I'd like to talk about growing my business.",
    socials: [
      { platform: 'facebook', url: 'https://facebook.com', enabled: true },
      { platform: 'instagram', url: 'https://instagram.com', enabled: true },
      { platform: 'youtube', url: 'https://youtube.com', enabled: true },
      { platform: 'tiktok', url: 'https://tiktok.com', enabled: true },
      { platform: 'linkedin', url: 'https://linkedin.com', enabled: true },
      { platform: 'x', url: 'https://x.com', enabled: true },
    ],
    studioMap: {
      heading: 'Where We Work',
      subtitle:
        'Work with us from anywhere in the world or message us directly anytime.',
      studioLabel: 'Nazar Jalalzai Studio',
      lat: 25.2048,
      lng: 55.2708,
      zoom: 11,
    },
  },
};
