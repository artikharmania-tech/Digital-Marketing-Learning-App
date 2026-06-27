const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { getDb } = require('./db');

const lessons = [
  { id: 'seo1', title: 'Keyword Research', category: 'seo', content: '<h2>Keyword Research</h2><p>Keyword research is the foundation of SEO. It helps you understand what your target audience is searching for.</p><div class="highlight-box"><strong>Key Insight:</strong> 75% of users never scroll past the first page of search results.</div><h3>Step 1: Brainstorm Seed Keywords</h3><p>Start with broad terms related to your business. Think like your customer — what would they type into Google?</p><h3>Step 2: Use Keyword Tools</h3><p>Google Keyword Planner, Ahrefs, SEMrush, and Ubersuggest can help you find search volume and competition data.</p><h3>Step 3: Analyze Keyword Metrics</h3><ul><li><strong>Search Volume:</strong> How many monthly searches</li><li><strong>Keyword Difficulty:</strong> How hard to rank (0-100)</li><li><strong>CPC:</strong> Cost per click for ads</li><li><strong>Trend:</strong> Is interest growing or declining?</li></ul><h3>Step 4: Group by Intent</h3><p>Informational, Navigational, Transactional</p><h3>Pro Tips</h3><ul><li>Target long-tail keywords (3-5 words) — less competition, higher conversion</li><li>Look at "People Also Ask" boxes for content ideas</li></ul><p>Remember: SEO is a marathon, not a sprint.</p>', lesson_order: 1 },
  { id: 'seo2', title: 'On-Page SEO', category: 'seo', content: '<h2>On-Page SEO</h2><p>On-page SEO refers to optimizing individual web pages to rank higher and earn relevant traffic.</p><h3>Title Tags</h3><p>Keep it under 60 characters, include your primary keyword, and make it clickable.</p><h3>Meta Descriptions</h3><p>A compelling meta description (under 160 characters) improves click-through rate.</p><h3>Header Tags (H1-H6)</h3><p>Use one H1 per page, and structure your content with H2s and H3s.</p><h3>Image Optimization</h3><ul><li>Use descriptive file names</li><li>Add alt text with keywords naturally</li><li>Compress images for faster loading</li></ul><div class="highlight-box"><strong>Checklist:</strong> Title tag, meta description, H1, URL slug, image alt text, internal links, keyword density.</div>', lesson_order: 2 },
  { id: 'seo3', title: 'Off-Page SEO', category: 'seo', content: '<h2>Off-Page SEO</h2><p>Off-page SEO involves actions taken outside your website to improve its ranking.</p><h3>Link Building</h3><p>Backlinks are links from other websites to yours. They act as "votes of confidence."</p><h3>Types of Backlinks</h3><ul><li><strong>Editorial:</strong> Natural links from high-quality content</li><li><strong>Guest Post:</strong> Links from articles you write for other sites</li><li><strong>Broken Link Building:</strong> Find broken links → offer your content as replacement</li></ul><h3>Domain Authority (DA)</h3><p>A metric that predicts how well a site will rank. Higher DA = easier to rank.</p><div class="highlight-box"><strong>Remember:</strong> One high-quality link from a relevant, authoritative site is worth more than 100 low-quality links.</div>', lesson_order: 3 },
  { id: 'seo4', title: 'Technical SEO', category: 'seo', content: '<h2>Technical SEO</h2><p>Technical SEO ensures search engines can crawl, index, and render your website effectively.</p><h3>Site Speed</h3><p>Google uses Core Web Vitals (LCP, FID, CLS) as ranking signals. Aim for LCP under 2.5 seconds.</p><h3>Mobile-Friendliness</h3><p>With Google\'s mobile-first indexing, your site must perform well on mobile devices.</p><h3>Crawlability</h3><p>Ensure search engines can find your pages using a well-structured sitemap.xml and robots.txt.</p><h3>Structured Data (Schema)</h3><p>Add schema markup to enable rich snippets (star ratings, FAQs, etc.).</p><div class="highlight-box"><strong>Check:</strong> HTTPS, Core Web Vitals, mobile-friendliness, sitemap, robots.txt.</div>', lesson_order: 4 },
  { id: 'social1', title: 'Facebook & Instagram Ads', category: 'social', content: '<h2>Facebook & Instagram Ads</h2><p>Meta\'s advertising platforms reach over 3 billion monthly active users.</p><h3>Campaign Structure</h3><p>Campaign → Ad Set → Ad. Each layer has specific settings: objective, targeting, creative.</p><h3>Ad Objectives</h3><ul><li><strong>Awareness:</strong> Brand awareness, reach</li><li><strong>Consideration:</strong> Traffic, engagement, lead generation</li><li><strong>Conversion:</strong> Conversions, catalog sales, store traffic</li></ul><h3>Targeting</h3><p>Core audiences, Custom audiences (retargeting), Lookalike audiences.</p><div class="highlight-box"><strong>Best Practice:</strong> Test 3-5 creative variations per ad set. Let campaigns run for at least 7 days.</div>', lesson_order: 5 },
  { id: 'social2', title: 'LinkedIn Marketing', category: 'social', content: '<h2>LinkedIn Marketing</h2><p>LinkedIn is the premier B2B social platform with over 900 million members.</p><h3>Profile Optimization</h3><p>Your company page should have a clear value proposition and regular updates.</p><h3>Content Strategy</h3><ul><li>Share industry insights and thought leadership</li><li>Post employee spotlights and company culture</li><li>Engage with comments within the first hour</li></ul><h3>LinkedIn Ads</h3><p>Sponsored Content, Message Ads, Text Ads, and Dynamic Ads with precise targeting by job title, company, and industry.</p><div class="highlight-box"><strong>Pro Tip:</strong> Best time to post: Tuesday-Thursday, 8-10 AM and 4-6 PM.</div>', lesson_order: 6 },
  { id: 'social3', title: 'TikTok & Short-form Content', category: 'social', content: '<h2>TikTok & Short-form Content</h2><p>TikTok has over 1 billion monthly active users and the highest engagement rate of any platform.</p><h3>The Algorithm</h3><p>The "For You" page uses: user interactions, video information, and device/account settings.</p><h3>Content Types</h3><ul><li>Educational: Quick tips and how-tos</li><li>Entertainment: Trends, dances, humor</li><li>Behind-the-scenes: Show your process</li></ul><h3>Best Practices</h3><p>Hook viewers in the first 2 seconds, use trending sounds, keep videos 15-30 seconds, add captions.</p><div class="highlight-box"><strong>Note:</strong> Instagram Reels and YouTube Shorts follow similar principles. Cross-post your content!</div>', lesson_order: 7 },
  { id: 'social4', title: 'Content Calendar Planning', category: 'social', content: '<h2>Content Calendar Planning</h2><p>A content calendar helps you plan, organize, and schedule social media content consistently.</p><h3>Why You Need One</h3><ul><li>Consistency builds audience trust</li><li>Saves time through batch creation</li><li>Aligns content with marketing goals</li></ul><h3>Tools</h3><p>Hootsuite, Buffer, Later, CoSchedule, or even a Google Sheet work well for planning.</p><h3>Content Mix</h3><p>The 4-1-1 Rule: 4 pieces of curated content, 1 piece of original content, 1 sales-oriented post.</p><div class="highlight-box"><strong>Tip:</strong> Plan at least 1 month ahead. Include important dates and product launches.</div>', lesson_order: 8 },
  { id: 'email1', title: 'List Building Strategies', category: 'email', content: '<h2>List Building Strategies</h2><p>Your email list is one of your most valuable marketing assets.</p><h3>Lead Magnets</h3><p>Offer something valuable in exchange for an email address: ebooks, checklists, templates, webinars, discount codes.</p><h3>Opt-in Forms</h3><ul><li>Pop-up forms: High conversion but can annoy users</li><li>Inline forms: Placed within content</li><li>Landing pages: Dedicated pages for lead generation</li></ul><div class="highlight-box"><strong>Best Practice:</strong> Keep opt-in forms simple — ask for name and email only.</div>', lesson_order: 9 },
  { id: 'email2', title: 'Email Copywriting', category: 'email', content: '<h2>Email Copywriting</h2><p>Great email copywriting can dramatically improve open rates, click-through rates, and conversions.</p><h3>Subject Lines</h3><p>47% of recipients decide to open based on subject line alone. Keep it under 50 characters, create urgency.</p><h3>The AIDA Formula</h3><p><strong>Attention:</strong> Grab interest | <strong>Interest:</strong> Build engagement | <strong>Desire:</strong> Create wanting | <strong>Action:</strong> Clear CTA</p><h3>Tips</h3><ul><li>Write like a human, not a corporation</li><li>Use short paragraphs (2-3 sentences max)</li><li>One clear call-to-action per email</li></ul><div class="highlight-box"><strong>Remember:</strong> The goal isn\'t just to open emails — it\'s to build a relationship.</div>', lesson_order: 10 },
  { id: 'email3', title: 'Automation & Sequences', category: 'email', content: '<h2>Automation & Sequences</h2><p>Email automation saves time and delivers the right message at the right time.</p><h3>Welcome Sequence</h3><p>The most important sequence. Send within 24 hours, introduce your brand, deliver your lead magnet.</p><h3>Drip Campaigns</h3><p>A series of pre-scheduled emails triggered by an action or time interval.</p><h3>Behavioral Triggers</h3><ul><li>Abandoned cart: Send within 1 hour</li><li>Post-purchase: Thank you + upsell</li><li>Re-engagement: Win back inactive subscribers</li></ul><div class="highlight-box"><strong>Stat:</strong> Automated emails generate 320% more revenue than non-automated emails.</div>', lesson_order: 11 },
  { id: 'email4', title: 'A/B Testing & Analytics', category: 'email', content: '<h2>A/B Testing & Analytics</h2><p>Data-driven email marketing consistently outperforms guesswork.</p><h3>What to Test</h3><ul><li>Subject lines (emojis, length, personalization)</li><li>From name (company vs. person)</li><li>Send time and day</li><li>CTA button color, text, placement</li></ul><h3>Key Metrics</h3><p><strong>Open Rate:</strong> 15-25% | <strong>CTR:</strong> 2-5% | <strong>Bounce Rate:</strong> Keep under 3%</p><div class="highlight-box"><strong>Pro Tip:</strong> Segment your list before testing. What works for one segment may not work for another.</div>', lesson_order: 12 },
  { id: 'ads1', title: 'Search Campaigns', category: 'googleads', content: '<h2>Google Search Campaigns</h2><p>Google Search ads appear when users search for keywords related to your business.</p><h3>Campaign Setup</h3><p>Choose your goal (Sales, Leads, Web Traffic), select Search as campaign type.</p><h3>Keyword Match Types</h3><ul><li><strong>Broad:</strong> Most reach, least control</li><li><strong>Phrase:</strong> Match meaning of phrase</li><li><strong>Exact:</strong> Most control, highest relevance</li><li><strong>Negative:</strong> Exclude irrelevant searches</li></ul><h3>Ad Rank</h3><p>Ad Rank = Bid Amount x Quality Score. Quality Score depends on CTR, ad relevance, landing page experience.</p><div class="highlight-box"><strong>Best Practice:</strong> Use all three match types. Start with Exact and Phrase.</div>', lesson_order: 13 },
  { id: 'ads2', title: 'Display Advertising', category: 'googleads', content: '<h2>Google Display Advertising</h2><p>Display ads reach users across millions of websites, apps, and Google properties.</p><h3>Ad Formats</h3><ul><li>Responsive display ads (auto-generated sizes)</li><li>Uploaded image ads (static and animated)</li><li>Native ads (match site design)</li></ul><h3>Targeting</h3><p>In-market audiences, affinity audiences, remarketing, custom intent, topic targeting, placement targeting.</p><div class="highlight-box"><strong>Note:</strong> Display ads typically have lower CTR but are excellent for brand awareness and retargeting.</div>', lesson_order: 14 },
  { id: 'ads3', title: 'Keyword Bidding Strategy', category: 'googleads', content: '<h2>Keyword Bidding Strategy</h2><p>Choosing the right bidding strategy is crucial for campaign profitability.</p><h3>Manual Bidding</h3><p>Full control over keyword-level bids. Best for experienced advertisers.</p><h3>Automated Bidding</h3><ul><li><strong>Target CPA:</strong> Optimize for conversions at target cost</li><li><strong>Target ROAS:</strong> Optimize for return on ad spend</li><li><strong>Maximize Conversions:</strong> Get most conversions within budget</li></ul><div class="highlight-box"><strong>Warning:</strong> Automated bidding needs conversion tracking data. Without it, you\'re flying blind.</div>', lesson_order: 15 },
  { id: 'ads4', title: 'Conversion Tracking', category: 'googleads', content: '<h2>Conversion Tracking</h2><p>Conversion tracking tells you which clicks lead to valuable actions.</p><h3>Setting Up</h3><p>Add the Google tag (gtag.js) to your site, then set up conversion actions for purchases, signups, calls.</p><h3>Types of Conversions</h3><ul><li>Website actions (purchases, form fills)</li><li>Phone calls (click-to-call)</li><li>Import from CRM (Salesforce, HubSpot)</li></ul><h3>Key Metrics</h3><p><strong>ROAS:</strong> Revenue / Ad Spend | <strong>CPA:</strong> Cost / Conversions</p><div class="highlight-box"><strong>Remember:</strong> A campaign without conversion tracking is like a boat without a compass.</div>', lesson_order: 16 }
];

const quizQuestions = {
  seo: [
    { q: 'What does SEO stand for?', opts: ['Search Engine Operation', 'Search Engine Optimization', 'Site Engagement Optimization', 'Social Engagement Online'], correct: 1 },
    { q: 'Which tool is best for keyword research?', opts: ['Photoshop', 'Google Keyword Planner', 'Microsoft Word', 'Slack'], correct: 1 },
    { q: 'What is a backlink?', opts: ['A link on your own site', 'A link from another site to yours', 'A broken link', 'A link to a PDF'], correct: 1 },
    { q: 'What is the ideal meta description length?', opts: ['50 characters', '160 characters', '300 characters', '500 characters'], correct: 1 },
    { q: 'What does LCP stand for?', opts: ['Large Content Paint', 'Largest Contentful Paint', 'Loading Content Page', 'Last Click Performance'], correct: 1 }
  ],
  social: [
    { q: 'Best time to post on LinkedIn?', opts: ['Monday morning', 'Tue-Thu 8-10 AM', 'Weekends', 'Friday afternoon'], correct: 1 },
    { q: 'Which platform has highest engagement?', opts: ['Facebook', 'LinkedIn', 'TikTok', 'Twitter'], correct: 2 },
    { q: 'What is a Lookalike Audience?', opts: ['People who look like employees', 'Users similar to best customers', 'Same as competitors', 'Random users'], correct: 1 },
    { q: 'What is the 4-1-1 rule?', opts: ['4 posts daily', '4 curated, 1 original, 1 sales', '4 images, 1 video', '4 questions, 1 answer'], correct: 1 },
    { q: 'Best ad objective for brand awareness?', opts: ['Conversions', 'Reach', 'Traffic', 'Engagement'], correct: 1 }
  ],
  email: [
    { q: 'Good email open rate average?', opts: ['5-10%', '15-25%', '40-50%', '70-80%'], correct: 1 },
    { q: 'What does AIDA stand for?', opts: ['Attention, Interest, Desire, Action', 'Action, Interest, Design, Analysis', 'Awareness, Intent, Data, Action', 'Attention, Integration, Delivery, Analysis'], correct: 0 },
    { q: 'How much more revenue from automated emails?', opts: ['50%', '120%', '320%', '500%'], correct: 2 },
    { q: 'What is a lead magnet?', opts: ['Magnetic email template', 'Incentive for email signups', 'Spam filter', 'Email server type'], correct: 1 },
    { q: 'When to send abandoned cart email?', opts: ['After 1 week', 'Within 1 hour', 'After 1 month', 'Never'], correct: 1 }
  ],
  googleads: [
    { q: 'What determines Ad Rank?', opts: ['Only bid', 'Bid x Quality Score', 'Only budget', 'Only keywords'], correct: 1 },
    { q: 'Which match type gives most control?', opts: ['Broad', 'Phrase', 'Exact', 'Negative'], correct: 2 },
    { q: 'What does ROAS stand for?', opts: ['Return on Ad Spend', 'Rate of Ad Sales', 'Return on Average Sales', 'Revenue of Ad Service'], correct: 0 },
    { q: 'Automated bid strategy?', opts: ['Manual CPC', 'Target CPA', 'Enhanced CPC only', 'None'], correct: 1 },
    { q: 'What is a negative keyword?', opts: ['Poor-performing keyword', 'Keyword you exclude', 'High CPC keyword', 'Low volume keyword'], correct: 1 }
  ],
  mixed: [
    { q: 'Primary goal of SEO?', opts: ['Paid traffic', 'Organic search ranking', 'Social followers', 'Email signups'], correct: 1 },
    { q: 'Best platform for B2B marketing?', opts: ['TikTok', 'Instagram', 'LinkedIn', 'Snapchat'], correct: 2 },
    { q: 'What is CTR?', opts: ['Cost to Revenue', 'Click-Through Rate', 'Conversion to Return', 'Content Traffic Ratio'], correct: 1 },
    { q: 'What is a KPI?', opts: ['A type of ad', 'A measurable value for success', 'A keyword tool', 'A social media platform'], correct: 1 },
    { q: 'Not a digital marketing channel?', opts: ['SEO', 'Email Marketing', 'Print Advertising', 'Social Media'], correct: 2 }
  ]
};

function seed() {
  const db = getDb();

  const insLesson = db.prepare('INSERT OR IGNORE INTO lessons (id, title, category, content, lesson_order) VALUES (?, ?, ?, ?, ?)');
  const insQuiz = db.prepare('INSERT OR IGNORE INTO quiz_questions (topic, question, options, correct) VALUES (?, ?, ?, ?)');

  const seedLessons = db.transaction(() => {
    for (const l of lessons) {
      insLesson.run(l.id, l.title, l.category, l.content, l.lesson_order);
    }
  });

  const seedQuizzes = db.transaction(() => {
    for (const [topic, questions] of Object.entries(quizQuestions)) {
      for (const q of questions) {
        insQuiz.run(topic, q.q, JSON.stringify(q.opts), q.correct);
      }
    }
  });

  seedLessons();
  seedQuizzes();
  console.log('Database seeded successfully!');
  console.log(`  - ${lessons.length} lessons`);
  console.log(`  - ${Object.values(quizQuestions).flat().length} quiz questions`);
}

module.exports = seed;

if (require.main === module) {
  seed();
}
