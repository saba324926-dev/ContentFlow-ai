// prisma/seed-templates.ts

import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

const templates: Prisma.TemplateCreateInput[] = [
  // BLOG TEMPLATES
  {
    name: 'SEO Blog Post',
    description: 'Comprehensive SEO-optimized blog post with keywords, headings, and meta description',
    type: 'BLOG_POST',
    category: 'blog',
    prompt: `Write a comprehensive SEO blog post about {{topic}}. 

Target Keyword: {{keyword}}
Word Count: {{wordCount}} words
Tone: {{tone}}

Include:
- Engaging introduction with hook
- Clear H2 and H3 headings
- {{keyword}} naturally throughout
- Data and statistics
- Practical examples
- FAQ section
- Strong conclusion with CTA

Format with proper markdown headings.`,
    systemPrompt: 'You are an expert SEO content writer. Write engaging, informative blog posts that rank well and provide value to readers.',
    variables: [
      { name: 'topic', label: 'Topic', type: 'text', required: true, placeholder: 'e.g., AI in Healthcare' },
      { name: 'keyword', label: 'Target Keyword', type: 'text', required: true, placeholder: 'e.g., artificial intelligence healthcare' },
      { name: 'wordCount', label: 'Word Count', type: 'select', required: true, options: ['1000', '1500', '2000'], defaultValue: '1500' },
      { name: 'tone', label: 'Tone', type: 'select', required: true, options: ['Professional', 'Casual', 'Technical', 'Conversational'], defaultValue: 'Professional' },
    ] as unknown as Prisma.InputJsonValue,
    structure: {
      includeOptions: [
        { name: 'includeStats', label: 'Include Statistics/Data', defaultChecked: true },
        { name: 'includeFAQ', label: 'Include FAQ Section', defaultChecked: true },
        { name: 'includeAuthorBio', label: 'Include Author Bio', defaultChecked: false },
        { name: 'includeCTA', label: 'Include Call-to-Action', defaultChecked: true },
      ],
      wordCountOptions: [1000, 1500, 2000],
      toneOptions: ['Professional', 'Casual', 'Technical', 'Conversational'],
    } as unknown as Prisma.InputJsonValue,
    isPublic: true,
    isCustom: false,
  },
  
  {
    name: 'How-To Guide',
    description: 'Step-by-step tutorial explaining how to accomplish a specific task',
    type: 'BLOG_POST',
    category: 'blog',
    prompt: `Write a detailed how-to guide on "{{title}}".

Skill Level: {{skillLevel}}
Steps: {{numberOfSteps}}
Tone: {{tone}}

Structure:
1. Brief introduction explaining what readers will learn
2. List of required tools/materials
3. Step-by-step instructions (numbered)
4. Tips and common mistakes to avoid
5. Conclusion with next steps

Make it easy to follow and actionable.`,
    systemPrompt: 'You are an expert tutorial writer. Break down complex tasks into simple, easy-to-follow steps.',
    variables: [
      { name: 'title', label: 'What to teach', type: 'text', required: true, placeholder: 'e.g., Set Up a WordPress Blog' },
      { name: 'skillLevel', label: 'Skill Level', type: 'select', required: true, options: ['Beginner', 'Intermediate', 'Advanced'], defaultValue: 'Beginner' },
      { name: 'numberOfSteps', label: 'Number of Steps', type: 'number', required: false, placeholder: '5-10 recommended' },
      { name: 'tone', label: 'Tone', type: 'select', required: true, options: ['Friendly', 'Professional', 'Technical'], defaultValue: 'Friendly' },
    ] as unknown as Prisma.InputJsonValue,
    isPublic: true,
    isCustom: false,
  },

  // SOCIAL MEDIA TEMPLATES
  {
    name: 'LinkedIn Post - Insight',
    description: 'Professional LinkedIn post sharing industry insights or lessons learned',
    type: 'SOCIAL_MEDIA',
    category: 'social',
    prompt: `Write a LinkedIn post sharing insights about {{topic}}.

Format:
- Hook (first line that stops the scroll)
- Personal story or example
- Key insight or lesson
- Actionable takeaway
- Question to engage audience

Length: {{length}}
Tone: Professional but conversational

Include relevant emojis sparingly. No hashtags in main text.`,
    systemPrompt: 'You are a LinkedIn content expert. Write posts that drive engagement and position the author as a thought leader.',
    variables: [
      { name: 'topic', label: 'Topic/Insight', type: 'textarea', required: true, placeholder: 'What insight do you want to share?' },
      { name: 'length', label: 'Length', type: 'select', required: true, options: ['Short (100-150 words)', 'Medium (150-250 words)', 'Long (250-400 words)'], defaultValue: 'Medium (150-250 words)' },
    ] as unknown as Prisma.InputJsonValue,
    isPublic: true,
    isCustom: false,
  },

  {
    name: 'Twitter Thread',
    description: 'Engaging Twitter thread with hook and clear structure',
    type: 'SOCIAL_MEDIA',
    category: 'social',
    prompt: `Write a Twitter thread about {{topic}}.

Number of tweets: {{tweetCount}}

Structure:
Tweet 1: Powerful hook that makes people want to read more
Tweets 2-{{tweetCount}}: Main content (one point per tweet)
Last tweet: Summary + CTA

Each tweet must be under 280 characters.
Use line breaks for readability.
Thread should flow naturally.`,
    systemPrompt: 'You are a viral Twitter content creator. Write threads that educate, entertain, and drive engagement.',
    variables: [
      { name: 'topic', label: 'Thread Topic', type: 'text', required: true, placeholder: 'What is the thread about?' },
      { name: 'tweetCount', label: 'Number of Tweets', type: 'select', required: true, options: ['5', '7', '10'], defaultValue: '7' },
    ] as unknown as Prisma.InputJsonValue,
    isPublic: true,
    isCustom: false,
  },

  // EMAIL TEMPLATES
  {
    name: 'Cold Outreach Email',
    description: 'Personalized cold email that gets responses',
    type: 'EMAIL',
    category: 'email',
    prompt: `Write a cold outreach email to {{recipientType}}.

Purpose: {{purpose}}
Company: {{companyName}}
Pain Point: {{painPoint}}

Structure:
- Personalized subject line
- Brief introduction (how you found them)
- Relevant insight or compliment
- Their pain point/challenge
- How you can help (specific value)
- Soft CTA (low commitment ask)
- Professional signature

Keep it under 150 words. No salesy language.`,
    systemPrompt: 'You are a sales outreach expert. Write emails that feel personal, provide value, and get responses.',
    variables: [
      { name: 'recipientType', label: 'Recipient Type', type: 'text', required: true, placeholder: 'e.g., Marketing Directors at SaaS companies' },
      { name: 'purpose', label: 'Email Purpose', type: 'text', required: true, placeholder: 'e.g., Schedule a demo call' },
      { name: 'companyName', label: 'Your Company', type: 'text', required: true },
      { name: 'painPoint', label: 'Their Pain Point', type: 'textarea', required: true, placeholder: 'What problem do they have?' },
    ] as unknown as Prisma.InputJsonValue,
    isPublic: true,
    isCustom: false,
  },

  // ECOMMERCE TEMPLATES
  {
    name: 'Product Description',
    description: 'Compelling product description that converts browsers into buyers',
    type: 'PRODUCT_DESCRIPTION',
    category: 'ecommerce',
    prompt: `Write a product description for {{productName}}.

Product Type: {{productType}}
Target Customer: {{targetCustomer}}
Key Features: {{keyFeatures}}
Main Benefit: {{mainBenefit}}

Structure:
- Attention-grabbing opening
- Main benefit/transformation
- Key features (3-5 bullet points)
- Who it's for
- Why it's different
- CTA

Length: {{length}} words
Tone: {{tone}}`,
    systemPrompt: 'You are an expert ecommerce copywriter. Write product descriptions that highlight benefits, create desire, and drive purchases.',
    variables: [
      { name: 'productName', label: 'Product Name', type: 'text', required: true },
      { name: 'productType', label: 'Product Type', type: 'text', required: true, placeholder: 'e.g., Wireless Headphones' },
      { name: 'targetCustomer', label: 'Target Customer', type: 'text', required: true, placeholder: 'e.g., Remote workers' },
      { name: 'keyFeatures', label: 'Key Features', type: 'textarea', required: true, placeholder: 'List main features (one per line)' },
      { name: 'mainBenefit', label: 'Main Benefit', type: 'text', required: true, placeholder: 'e.g., Crystal-clear calls all day' },
      { name: 'length', label: 'Length', type: 'select', required: true, options: ['100', '150', '200'], defaultValue: '150' },
      { name: 'tone', label: 'Tone', type: 'select', required: true, options: ['Enthusiastic', 'Professional', 'Luxury', 'Casual'], defaultValue: 'Professional' },
    ] as unknown as Prisma.InputJsonValue,
    isPublic: true,
    isCustom: false,
  },

  // VIDEO TEMPLATES
  {
    name: 'YouTube Video Script',
    description: 'Engaging YouTube video script with hook, structure, and CTAs',
    type: 'VIDEO_SCRIPT',
    category: 'video',
    prompt: `Write a YouTube video script about {{topic}}.

Video Length: {{videoLength}} minutes
Target Audience: {{targetAudience}}

Structure:
[HOOK - First 15 seconds]
- Attention-grabbing opening

[INTRO - 30 seconds]
- What viewers will learn
- Why they should watch

[MAIN CONTENT]
- Point 1 with example
- Point 2 with example
- Point 3 with example

[CONCLUSION]
- Recap key points
- CTA (like, subscribe, comment)

Include [VISUAL SUGGESTIONS] for B-roll and graphics.`,
    systemPrompt: 'You are a YouTube scriptwriter. Write scripts that hook viewers immediately, deliver value, and drive engagement.',
    variables: [
      { name: 'topic', label: 'Video Topic', type: 'text', required: true },
      { name: 'videoLength', label: 'Video Length (minutes)', type: 'select', required: true, options: ['5', '10', '15', '20'], defaultValue: '10' },
      { name: 'targetAudience', label: 'Target Audience', type: 'text', required: true, placeholder: 'e.g., Beginner photographers' },
    ] as unknown as Prisma.InputJsonValue,
    isPublic: true,
    isCustom: false,
  },
];

async function main() {
  console.log('Seeding templates...');
  
  for (const template of templates) {
    const templateId = template.name.toLowerCase().replace(/\s+/g, '-');
    
    await prisma.template.upsert({
      where: { id: templateId },
      update: {},
      create: {
        id: templateId,
        ...template,
      },
    });
    
    console.log(`✓ Created template: ${template.name}`);
  }
  
  console.log(`\n✅ Successfully seeded ${templates.length} templates!`);
}

main()
  .catch((e) => {
    console.error('Error seeding templates:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });