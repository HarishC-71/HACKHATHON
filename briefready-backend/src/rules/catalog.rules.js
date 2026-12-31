'use strict';

/**
 * Recognised requirement vocabulary. A match here only says WHAT was mentioned.
 * Whether it is confirmed is decided by the cue, negation and uncertainty rules.
 *
 * category: deliverable | page | functional | design | technical
 */
const entry = (key, title, category, source) => ({
  key,
  title,
  category,
  pattern: new RegExp(`\\b(?:${source})\\b`, 'gi'),
});

const CATALOG = [
  // Deliverables
  entry('website', 'Website development', 'deliverable', 'web[- ]?sites?|web portal|online portal|(?<!about |contact |home |web )site'),
  entry('mobile-app', 'Mobile app development', 'deliverable', '(?:mobile|android|ios|iphone)(?: and (?:android|ios))? app(?:lication)?s?'),
  entry('web-app', 'Web application development', 'deliverable', 'web[- ]?app(?:lication)?s?'),
  entry('app', 'Application development', 'deliverable', '(?<!(?:mobile|android|ios|iphone|web)[- ])app(?:lication)?(?! form)'),
  entry('landing-page', 'Landing page', 'deliverable', 'landing[- ]pages?'),
  entry('logo', 'Logo design', 'deliverable', 'logos?'),
  entry('documentation', 'Documentation', 'deliverable', 'documentation|user (?:manual|guide)'),
  entry('copywriting', 'Content writing', 'deliverable', 'copywriting|content writing'),

  // Pages
  entry('home-page', 'Home page', 'page', 'home[- ]?page'),
  entry('about-page', 'About page', 'page', 'about(?: us)? page'),
  entry('contact-page', 'Contact page', 'page', 'contact(?: us)? page'),
  entry('services-page', 'Services page', 'page', 'services? page'),
  entry('pricing-page', 'Pricing page', 'page', 'pricing page'),
  entry('faq', 'FAQ section', 'page', 'faqs?(?: (?:page|section))?|frequently asked questions'),
  entry('portfolio', 'Portfolio section', 'page', 'portfolio(?: (?:page|section))?'),

  // Functional
  entry('payments', 'Online payments', 'functional', '(?:(?:online|card|upi) )?payments?(?: (?:gateway|processing|integration|option|system)s?)?'),
  entry('blog', 'Blog', 'functional', 'blogs?(?: (?:page|section))?'),
  entry('contact-form', 'Contact form', 'functional', '(?:contact|enquiry|inquiry) forms?'),
  entry('auth', 'User login and accounts', 'functional', '(?:(?:user|student|customer|member) )?(?:log[- ]?in|sign[- ]?in|sign[- ]?up|registration|authentication|accounts?)(?: (?:page|system|feature))?'),
  entry('search', 'Search', 'functional', 'search(?: (?:bar|feature|function(?:ality)?|option))?'),
  entry('admin', 'Admin panel', 'functional', 'admin(?:istration|istrator)? (?:panel|dashboard|portal|area)'),
  entry('dashboard', 'Dashboard', 'functional', '(?<!admin(?:istration|istrator)? )dashboards?'),
  entry('cart', 'Shopping cart and checkout', 'functional', '(?:shopping )?cart|check[- ]?out(?: (?:page|flow))?'),
  entry('store', 'Online store', 'functional', '(?:online (?:store|shop)|e[- ]?commerce(?: (?:store|shop|functionality|features?))?)'),
  entry('ordering', 'Online ordering', 'functional', '(?:online|food) order(?:ing|s)(?: (?:system|feature))?'),
  entry('booking', 'Booking system', 'functional', '(?:(?:online|appointment) )?(?:booking|reservation)s?(?: (?:system|feature|form))?|appointment scheduling'),
  entry('newsletter', 'Newsletter', 'functional', 'newsletters?(?: (?:sign[- ]?up|subscription))?'),
  entry('chat', 'Chat support', 'functional', '(?:live )?chat(?:[- ]?bot)?(?: (?:support|feature|widget))?'),
  entry('notifications', 'Notifications', 'functional', '(?:(?:email|sms|push) )?notifications?'),
  entry('gallery', 'Gallery', 'functional', '(?:(?:photo|image|video) )?gallery'),
  entry('courses', 'Course listings', 'functional', 'course (?:listings?|catalog(?:ue)?|pages?)'),
  entry('video-lessons', 'Video lessons', 'functional', 'video (?:lessons?|lectures?|courses?)'),
  entry('reviews', 'Reviews and testimonials', 'functional', 'testimonials?|(?:customer |user )?reviews(?: section)?|ratings'),
  entry('uploads', 'File uploads', 'functional', '(?:file|document|image) uploads?'),
  entry('social', 'Social media integration', 'functional', 'social[- ]media(?: (?:links?|integration|buttons?|feed))?'),
  entry('maps', 'Map integration', 'functional', 'google maps?|location map'),

  // Design
  entry('responsive', 'Responsive design', 'design', 'responsive(?: design)?|mobile[- ]friendly|mobile responsive'),
  entry('dark-mode', 'Dark mode', 'design', 'dark mode'),
  entry('branding', 'Branding', 'design', 'branding|brand (?:colou?rs?|guidelines|identity)'),
  entry('accessibility', 'Accessibility', 'design', 'accessibility|accessible|wcag'),

  // Technical
  entry('seo', 'Search engine optimisation', 'technical', 'seo|search engine optimi[sz]ation'),
  entry('hosting', 'Hosting', 'technical', 'hosting|domain(?: name)?'),
  entry('analytics', 'Analytics', 'technical', '(?:google )?analytics'),
  entry('multilingual', 'Multi-language support', 'technical', 'multi[- ]?(?:language|lingual)(?: support)?|multiple languages'),
  entry('security', 'SSL and data security', 'technical', 'ssl|https|data encryption'),
  entry('stack', 'Technology choice', 'technical', 'react(?:\\.js)?(?= |$|[,.])|node(?:\\.js)?|wordpress|shopify|tailwind(?: css)?|next\\.js|flutter'),
  entry('api', 'Third-party integration', 'technical', '(?:third[- ]party )?api(?: integration)?|crm integration'),
];

/** Items that describe the project itself, so "The website should ..." keeps them in scope. */
const PROJECT_KEYS = new Set(['website', 'mobile-app', 'web-app', 'app', 'landing-page']);
const WEB_KEYS = new Set(['website', 'web-app', 'landing-page']);

module.exports = { CATALOG, PROJECT_KEYS, WEB_KEYS };
