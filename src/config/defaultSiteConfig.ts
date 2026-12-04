import { SiteConfig } from '../types/siteConfig';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  schemaVersion: 4,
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
      {
        id: 'portfolio',
        label: 'Portfolio (Images & Videos)',
        visible: true,
      },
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
      'From Facebook and Instagram ads to SEO optimization, video editing, and AI content, we help your business get more customers online.',
    primaryCtaText: "Let's Grow Together",
    secondaryCtaText: 'Watch Intro',
    introSummary:
      'We help businesses grow online with Meta Ads & Paid Advertising, Social Media Marketing, SEO Optimization, Video Editing, and AI Creative Content.',
  },
  portrait: {
    imageDataUrl: '',
    caption: 'Nazar Jalalzai',
    badgeText: 'Founder & Digital Marketer',
    headline: 'Helping Your Business Grow Online',
    subtext:
      'I help business owners get more sales and customers using clear ads, smart SEO, and engaging videos.',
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
        title: 'Meta Ads & Paid Advertising',
        tagline:
          'Grow your brand with creative content and smart social media strategies.',
        description:
          'Complete online growth covering Paid Ads Management, Social Media Marketing, Content Creation, Branding & Identity, and Strategy & Consulting.',
        deliverables: [
          'Paid Ads Management for Facebook & Instagram',
          'Content Creation & Branding & Identity design',
          'Social Media Marketing for steady audience growth',
          '1-on-1 Growth Strategy & Marketing Consulting',
        ],
        iconKey: 'meta-ads',
      },
      {
        id: 'srv-social-media',
        title: 'Social Media Marketing',
        tagline: 'Turn Followers into Loyal Customers.',
        description:
          'Engaging posts, short Reels, and content across Facebook, Instagram, TikTok, and YouTube designed to reach your target audience and boost engagement.',
        deliverables: [
          'Targeted audience planning across top social channels',
          'Higher engagement with Reels, TikToks & YouTube Shorts',
          'Clean brand visuals and content direction',
          'Monthly growth tracking for followers, clicks, and sales',
        ],
        iconKey: 'social-media',
      },
      {
        id: 'srv-shopify',
        title: 'SEO Optimization',
        tagline:
          'Improve your website ranking and attract organic traffic from Google.',
        description:
          'Boost your Google search rankings and bring steady organic traffic with complete On-Page SEO, Technical SEO, Off-Page SEO, and Keyword Strategy.',
        deliverables: [
          'On-Page SEO — Clean titles, headings, and page optimization',
          'Technical SEO — Fast speed, indexing, and site health',
          'Off-Page SEO — Quality backlinks and brand authority',
          'Keyword Strategy — Target searches that bring real buyers',
        ],
        iconKey: 'analytics',
      },
      {
        id: 'srv-video-editing',
        title: 'Video Editing & Ad Creatives',
        tagline: 'Think Smart. Market Better.',
        description:
          'Scroll-stopping Reels, product showcase videos, and conversion-focused video ads edited to lift Meta Ads ROAS and drive online sales.',
        deliverables: [
          'Short Reels, TikToks & Shorts with clear captions',
          'High-ROAS Meta Ads video creatives & opening hooks',
          'E-commerce product showcase & unboxing video edits',
          'Smooth cuts, clean color grading, and crisp audio',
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
    bio: 'I am a Digital Marketer helping businesses grow online with Meta Ads & Paid Advertising, Social Media Marketing, SEO Optimization, Video Editing & Ad Creatives, and AI Image & Video Generation.',
    expandedBio:
      'I work closely with business owners, online brands, and creators to turn marketing budgets into real growth. From Meta Lead Gen campaigns and Google SEO Optimization to scroll-stopping video editing and AI creative visuals, every service is handled clearly with honest results.',
    specialties: [
      'Meta Ads & Paid Advertising',
      'Social Media Marketing',
      'SEO Optimization',
      'Video Editing & Ad Creatives',
      'AI Image Generation',
      'AI Video Generation',
    ],
    ctaText: 'Know More About Me',
    stats: [
      {
        id: 'stat-clients',
        value: '5',
        label: 'Happy Clients',
        iconKey: 'clients',
      },
      {
        id: 'stat-rating',
        value: '4.7/5',
        label: 'Client Rating',
        iconKey: 'rating',
      },
      {
        id: 'stat-reach',
        value: '3',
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
    subtitle: 'Real projects, ad campaigns, store results, and product videos.',
    ctaText: 'View All Projects',
    projects: [
      {
        id: 'proj-social-campaign',
        title: 'Meta Lead Gen Campaign',
        category: 'Meta Ads & Lead Generation',
        visualType: 'social-phone',
        metric: '8,475 Leads at $1.74 CPL · 27.86x ROAS',
        client: 'Lead Gen Master Account',
        summary:
          'Managed high-intent Facebook & Instagram Lead Gen campaigns generating 8,475 qualified leads at $1.74 cost per lead.',
        strategy:
          'Combined Advantage+ Audience, Lookalike, and Retargeting campaigns with clear offer creatives and optimized lead forms.',
        outcome:
          'Achieved 26.24% conversion rate, 4.26% CTR, and $421,100+ estimated leads value across active campaigns.',
        tags: ['Meta Ads', 'Lead Generation', '27.86x ROAS'],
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
          'Brought in quality customer leads in 3 months at a 41% lower cost per call.',
        tags: ['Meta Ads', 'More Leads', 'Better Pages'],
      },
      {
        id: 'proj-ecommerce-store',
        title: 'E-commerce Store Growth',
        category: 'Conversion & Traffic Scaling',
        visualType: 'ecommerce-cart',
        metric: '$11,527.88 Sales · 274 Orders · 3.39% CVR',
        client: 'Aura Botanics',
        summary:
          'Optimized their online store for mobile buyers, lifting conversion rate by 389% and driving 274 orders.',
        strategy:
          'Cleaned up product pages, streamlined mobile checkout, and paired the store with targeted social traffic.',
        outcome:
          'Reached 3.39% conversion rate (+389%) and $11,527.88 in total tracked store sales.',
        tags: ['E-commerce', 'Store Growth', '274 Orders'],
      },
      {
        id: 'proj-creative-branding',
        title: 'Boost Sales Ad Creative',
        category: 'Social & Ad Poster Design',
        visualType: 'brand-cube',
        metric: 'Scroll-Stopping Conversion Ad Design',
        client: 'Campaign Creative Series',
        summary:
          'Designed bold, high-contrast social ad creatives ("Let Us Boost Your Sales") made to stop scrolling instantly.',
        strategy:
          'Paired punchy headline typography with memorable visual storytelling and bold blue contrast for feeds.',
        outcome:
          'Improved ad click-through engagement and helped campaigns stand out cleanly on social feeds.',
        tags: ['Ad Poster', 'Graphic Design', 'High CTR'],
      },
      {
        id: 'proj-social-ad-designs',
        title: 'Brand Style Guide & Social Ad Designs',
        category: 'Graphic & Ad Design',
        visualType: 'design-board',
        imageUrl: './assets/aistudio/WhatsApp_Image_2026-11-30_at_1.48.03_PM_117394c8.jpeg',
        imageFit: 'contain',
        metric: 'Scroll-Stopping Ad & Brand Graphics',
        client: 'Brand Design Collection',
        summary:
          'Clean, bold social media posts, brand hero concepts, and ad visuals designed to look sharp on every screen.',
        strategy:
          'Used clear headlines, balanced neon colors, and strong focal framing so buyers stop scrolling and click.',
        outcome:
          'Gave brands a cleaner, more trusted look and helped bring more ad clicks and profile visits.',
        tags: ['Post Designs', 'Brand Style', 'Social Graphics'],
      },
      {
        id: 'proj-ai-visual-designs',
        title: 'Carbon Sliver 3D Luxury Ad Visual',
        category: 'AI Creative Design',
        visualType: 'design-board',
        imageUrl: './assets/aistudio/Carbon_Sliver_381fc44d.jpg',
        imageFit: 'contain',
        metric: 'Custom AI Product Photography & Art',
        client: 'Carbon Sliver Fragrance',
        summary:
          'Custom AI-generated luxury perfume product photography and dark dramatic creative scenes made for campaigns.',
        strategy:
          'Combined modern AI image generation with precision lighting and texture styling to create studio-grade visuals.',
        outcome:
          'Ready-to-post luxury product creative that stands out immediately on Instagram, Facebook, and landing pages.',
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
        title: 'Luminara Heist AI Video Ad',
        format: 'AI Video Ad',
        category: 'Video & Ads',
        client: 'Luminara Hair Care',
        metric: 'Viral Hook Creative',
        caption:
          'Attention-grabbing heist-style brand video ad designed to stop the scroll in the first two seconds.',
        duration: '0:11',
        posterKey: 'skincare',
        posterUrl: './videos/posters/ugc-reel-1.jpg',
        videoUrl: './videos/ugc-reel-1-1795905076140.mp4',
      },
      {
        id: 'ugc-reel-2',
        title: 'Luminara 3D Shampoo Mascot Video',
        format: 'AI 3D Video',
        category: 'Video & Ads',
        client: 'Luminara Hair Care',
        metric: '3D Product Animation',
        caption:
          'Playful 3D talking product mascot showcase crafted for high-retention Reels and TikTok campaigns.',
        duration: '0:10',
        posterKey: 'tech',
        posterUrl: './videos/posters/ugc-reel-2.jpg',
        videoUrl: './videos/ugc-reel-2-1795905085733.mp4',
      },
      {
        id: 'ugc-reel-3',
        title: 'Travel Campaign Motion UI Video',
        format: 'Web UI & Motion',
        category: 'Motion & Web',
        client: 'Globe Express',
        metric: 'Interactive Motion Showcase',
        caption:
          'Smooth 60fps interactive travel landing page and destination showcase motion video.',
        duration: '0:19',
        posterUrl: './videos/posters/ugc-reel-4-web-ui.jpg',
        videoUrl: './videos/ugc-reel-4-web-ui.mp4',
      },
    ],
  },
  testimonials: {
    kicker: 'Client Reviews',
    heading: 'What Clients Say',
    subtitle: "Honest feedback from clients featured in our portfolio work.",
    items: [
      {
        id: 'test-bilal',
        quote:
          'Nazar managed our Meta Lead Gen campaigns with sharp targeting and clear tracking. We got steady daily leads at a low cost per lead and strong return on ad spend.',
        author: 'Bilal Raza',
        role: 'Founder',
        company: 'Lead Gen Campaign Client',
        rating: 5,
        initials: 'BR',
      },
      {
        id: 'test-ayesha',
        quote:
          'He improved our online store for mobile shoppers and created scroll-stopping ad posters for our campaign. Orders grew steadily and our conversion rate jumped right away.',
        author: 'Ayesha Siddiqui',
        role: 'Owner',
        company: 'E-commerce & Ad Design Client',
        rating: 5,
        initials: 'AS',
      },
      {
        id: 'test-usman',
        quote:
          'We worked with Nazar on our product showcase and unboxing video reels. The pacing, clean cuts, and captions grabbed attention in the first three seconds and boosted clicks.',
        author: 'Usman Tariq',
        role: 'Co-Founder',
        company: 'Product Video Reel Client',
        rating: 4,
        initials: 'UT',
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
