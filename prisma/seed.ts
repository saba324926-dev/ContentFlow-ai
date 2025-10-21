// prisma/seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const templates = [
    {
      name: "Blog Post Introduction",
      description: "Create engaging blog post introductions that hook readers",
      type: "BLOG_POST",
      prompt: "Write an engaging introduction for a blog post about {topic}. The introduction should hook the reader, establish credibility, and preview what they'll learn.",
      category: "Blog",
    },
    {
      name: "Social Media Caption",
      description: "Generate compelling social media captions",
      type: "SOCIAL_MEDIA",
      prompt: "Write a compelling social media caption for {platform} about {topic}. Include relevant hashtags and a call-to-action.",
      category: "Social Media",
    },
    {
      name: "Email Subject Lines",
      description: "Create attention-grabbing email subject lines",
      type: "EMAIL",
      prompt: "Write 10 attention-grabbing email subject lines for {topic}. Make them compelling, curiosity-inducing, and under 50 characters.",
      category: "Email Marketing",
    },
    {
      name: "Product Description",
      description: "Write persuasive product descriptions",
      type: "PRODUCT_DESCRIPTION",
      prompt: "Write a persuasive product description for {product}. Highlight key features, benefits, and include a call-to-action.",
      category: "E-commerce",
    },
    {
      name: "Facebook Ad Copy",
      description: "Create high-converting Facebook ad copy",
      type: "AD_COPY",
      prompt: "Write compelling Facebook ad copy for {product/service}. Include a strong headline, engaging body text, and clear call-to-action.",
      category: "Advertising",
    },
    {
      name: "Video Script Outline",
      description: "Create structured video script outlines",
      type: "VIDEO_SCRIPT",
      prompt: "Create a video script outline for {topic}. Include hook, introduction, main points, and call-to-action. Target duration: {duration} minutes.",
      category: "Video Content",
    },
    {
      name: "SEO Meta Description",
      description: "Generate SEO-optimized meta descriptions",
      type: "SEO_CONTENT",
      prompt: "Write an SEO-optimized meta description for {topic}. Include target keywords naturally and keep it under 160 characters.",
      category: "SEO",
    },
    {
      name: "Press Release",
      description: "Create professional press releases",
      type: "PRESS_RELEASE",
      prompt: "Write a professional press release announcing {news/event}. Follow standard press release format with headline, dateline, body, and boilerplate.",
      category: "PR",
    },
  ];

  for (const template of templates) {
    await prisma.template.upsert({
      where: { name: template.name },
      update: {},
      create: template,
    });
  }

  console.log("✅ Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });