import { SiteConfig } from '../types/siteConfig';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  schemaVersion: 5,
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
    imageDataUrl: './assets/site/portrait.webp',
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
        imageUrl: './assets/site/srv-meta-ads.webp',
        imageFit: 'contain',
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
        imageUrl: './assets/site/srv-social-media.webp',
        imageFit: 'contain',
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
        imageUrl: './assets/site/srv-shopify.webp',
        imageFit: 'contain',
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
        imageUrl: './assets/site/srv-video-editing.webp',
        imageFit: 'contain',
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
        imageUrl: './assets/site/srv-ai-image.webp',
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
        imageUrl: './assets/site/srv-ai-video.webp',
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
        id: 'proj-1796403874943',
        title: 'NK Collection',
        category: 'Logo Design',
        visualType: 'design-board',
        imageUrl: './assets/site/proj-nk-collection.webp',
        imageFit: 'contain',
        metric: 'Custom Brand Work',
        client: 'Client Brand',
        summary:
          'High-impact visual design and campaign work tailored for growth.',
        strategy:
          'Clean visual hierarchy and persuasive messaging built for mobile.',
        outcome:
          'Delivered scroll-stopping assets ready for ads and social feeds.',
        tags: ['Design', 'Portfolio'],
      },
      {
        id: 'proj-1796403835179',
        title: 'Luxury Perfume Website Banner',
        category: 'Website Hero Banner',
        visualType: 'design-board',
        imageUrl: './assets/site/proj-laathani-banner.webp',
        imageFit: 'contain',
        metric: 'Custom Brand Work',
        client: 'Client Brand',
        summary:
          'High-impact visual design and campaign work tailored for growth.',
        strategy:
          'Clean visual hierarchy and persuasive messaging built for mobile.',
        outcome:
          'Delivered scroll-stopping assets ready for ads and social feeds.',
        tags: ['Design', 'Portfolio'],
      },
      {
        id: 'proj-1796403752114',
        title: 'Luxury Perfume Website Banner',
        category: 'E-commerce Design',
        visualType: 'design-board',
        imageUrl: './assets/site/proj-oud-roses-banner.webp',
        imageFit: 'contain',
        metric: 'Custom Brand Work',
        client: 'Client Brand',
        summary:
          'High-impact visual design and campaign work tailored for growth.',
        strategy:
          'Clean visual hierarchy and persuasive messaging built for mobile.',
        outcome:
          'Delivered scroll-stopping assets ready for ads and social feeds.',
        tags: ['Design', 'Portfolio'],
      },
      {
        id: 'proj-1796403633287',
        title: 'Luminara – Hair Care Product Mockup',
        category: 'Brand Identity',
        visualType: 'design-board',
        imageUrl: './assets/site/proj-luminara-bag.webp',
        imageFit: 'contain',
        metric: 'Custom Brand Work',
        client: 'Client Brand',
        summary:
          'High-impact visual design and campaign work tailored for growth.',
        strategy:
          'Clean visual hierarchy and persuasive messaging built for mobile.',
        outcome:
          'Delivered scroll-stopping assets ready for ads and social feeds.',
        tags: ['Design', 'Portfolio'],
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
        title: 'Luminara Hair Grow Shampoo Ad',
        format: '3D Product Video',
        category: 'AI Video & Ads',
        client: 'Luminara Hair Care',
        metric: 'AI 3D Product Showcase',
        caption:
          '3D animated shampoo commercial with playful storytelling crafted to grab attention on social feeds.',
        duration: '0:10',
        posterUrl: './videos/posters/ugc-reel-1-poster.jpg',
        videoUrl: './videos/ugc-reel-2-1795905085733.mp4',
      },
      {
        id: 'ugc-reel-2',
        title: 'Luminara Brand Commercial',
        format: 'AI Brand Ad',
        category: 'AI Video & Ads',
        client: 'Luminara',
        metric: 'Viral Hook Creative',
        caption:
          'High-retention cinematic brand commercial designed to stop scrolling and drive curiosity.',
        duration: '0:11',
        posterUrl: './videos/posters/ugc-reel-2-poster.jpg',
        videoUrl: './videos/ugc-reel-1-1795905076140.mp4',
      },
      {
        id: 'ugc-reel-3',
        title: 'NK Collection Perfume Ad',
        format: 'AI UGC Video',
        category: 'Luxury Product Video',
        client: 'NK Collection',
        metric: 'Product Showcase Reel',
        caption:
          'Warm luxury fragrance showcase featuring realistic presenter storytelling for e-commerce ads.',
        duration: '0:10',
        posterUrl: './videos/posters/ugc-reel-3-poster.jpg',
        videoUrl: './videos/ugc-reel-1796337484731-1796337498841.mp4',
      },
      {
        id: 'ugc-reel-4',
        title: 'Travel Campaign Motion UI Video',
        format: 'Web UI & Motion',
        category: 'Motion & Web',
        client: 'Globe Express',
        metric: 'Interactive Motion Showcase',
        caption:
          'Smooth 60fps interactive travel landing page and destination showcase motion video.',
        duration: '0:19',
        posterUrl: './videos/posters/web-ui-campaign-poster.jpg',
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
