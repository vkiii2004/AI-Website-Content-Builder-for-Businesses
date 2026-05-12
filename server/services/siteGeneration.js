import { v4 as uuidv4 } from 'uuid';
import { completeChatJson, getChatLlm } from './llmClient.js';

function hashHue(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function deriveTheme(businessName = 'Site') {
  const h = hashHue(businessName);
  return {
    primary: `hsl(${h}, 55%, 42%)`,
    secondary: `hsl(${(h + 40) % 360}, 45%, 92%)`,
    accent: `hsl(${(h + 180) % 360}, 65%, 48%)`,
    fontHeading: '"DM Sans", system-ui, sans-serif',
    fontBody: '"Source Sans 3", system-ui, sans-serif',
  };
}

function toneVoice(tone) {
  const t = (tone || '').toLowerCase();
  if (t.includes('formal')) return 'professional and trustworthy';
  if (t.includes('playful') || t.includes('fun')) return 'warm, energetic, and approachable';
  if (t.includes('luxury')) return 'refined and exclusive';
  return 'clear, friendly, and confident';
}

function buildSectionsFromBusiness(b) {
  const name = b.businessName || 'Your Business';
  const cat = b.category || 'services';
  const services = Array.isArray(b.services) ? b.services.filter(Boolean) : [];
  const audience = b.targetAudience || 'local customers';
  const tone = toneVoice(b.tone);

  const serviceItems = (services.length ? services : ['Consultation', 'Core offering', 'Support']).map((title, i) => ({
    id: uuidv4(),
    title,
    description: `Tailored ${title.toLowerCase()} for ${audience}, delivered with care and consistency.`,
    icon: ['spark', 'shield', 'rocket'][i % 3],
  }));

  const faqItems = [
    {
      id: uuidv4(),
      question: `What makes ${name} different?`,
      answer: `We focus on ${cat} outcomes for ${audience}, with a ${tone} voice in every interaction.`,
    },
    {
      id: uuidv4(),
      question: 'How do I get started?',
      answer: 'Reach out through our contact form or call us—we typically respond within one business day.',
    },
    {
      id: uuidv4(),
      question: 'Do you serve my area?',
      answer: 'We work with clients locally and remotely. Tell us your location and we will confirm fit.',
    },
  ];

  const testimonials = [
    {
      id: uuidv4(),
      quote: `${name} understood our needs quickly. The experience felt personal and efficient.`,
      author: 'Alex M.',
      role: 'Small business owner',
    },
    {
      id: uuidv4(),
      quote: `Professional, ${tone}, and easy to work with. We would recommend them to ${audience}.`,
      author: 'Jordan K.',
      role: 'Operations lead',
    },
  ];

  const order = (type, i) => i;

  return [
    {
      id: uuidv4(),
      type: 'hero',
      order: order('hero', 0),
      visible: true,
      props: {
        headline: `${name}: ${cat} that fits ${audience}`,
        subheadline: `We help ${audience} achieve results with a ${tone} approach and proven expertise in ${cat}.`,
        primaryCta: { label: 'Get started', href: '#contact' },
        secondaryCta: { label: 'Our services', href: '#services' },
      },
    },
    {
      id: uuidv4(),
      type: 'about',
      order: order('about', 1),
      visible: true,
      props: {
        title: `About ${name}`,
        paragraphs: [
          `${name} is built around one idea: ${audience} deserve ${cat} that is simple to understand and easy to act on.`,
          `Our team combines practical experience with a ${tone} style—so you always know what to expect next.`,
        ],
        highlights: ['Transparent process', 'Focused expertise', 'Long-term partnership'],
      },
    },
    {
      id: uuidv4(),
      type: 'services',
      order: order('services', 2),
      visible: true,
      props: {
        title: 'What we offer',
        subtitle: `Core ${cat} capabilities designed around your goals.`,
        items: serviceItems,
      },
    },
    {
      id: uuidv4(),
      type: 'faq',
      order: order('faq', 3),
      visible: true,
      props: {
        title: 'Frequently asked questions',
        items: faqItems,
      },
    },
    {
      id: uuidv4(),
      type: 'testimonials',
      order: order('testimonials', 4),
      visible: true,
      props: {
        title: 'What clients say',
        items: testimonials,
      },
    },
    {
      id: uuidv4(),
      type: 'contact',
      order: order('contact', 5),
      visible: true,
      props: {
        title: 'Contact',
        email: `hello@${name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'business'}.example.com`,
        phone: '(555) 010-0000',
        address: '123 Main Street, Your City',
        hours: 'Mon–Fri, 9am–5pm',
      },
    },
    {
      id: uuidv4(),
      type: 'cta',
      order: order('cta', 6),
      visible: true,
      props: {
        headline: `Ready to work with ${name}?`,
        subheadline: 'Tell us about your project—we will follow up with next steps.',
        buttonLabel: 'Contact us',
        href: '#contact',
      },
    },
    {
      id: uuidv4(),
      type: 'seo',
      order: 99,
      visible: false,
      props: {},
    },
  ];
}

function buildSeo(b, sections) {
  const name = b.businessName || 'Business';
  const cat = b.category || 'services';
  return {
    pageTitle: `${name} | ${cat}`,
    metaDescription: `${name} offers ${cat} for ${b.targetAudience || 'customers'}. ${sections[0]?.props?.subheadline || ''}`.slice(0, 160),
    keywords: [name, cat, ...(b.services || [])].filter(Boolean).slice(0, 12),
  };
}

export function generateStructuredSite(business) {
  const theme = deriveTheme(business.businessName);
  const sections = buildSectionsFromBusiness(business);
  const seo = buildSeo(business, sections);
  const seoSection = sections.find((s) => s.type === 'seo');
  if (seoSection) seoSection.props = seo;

  return {
    title: business.businessName || 'New website',
    business,
    theme,
    sections,
    seo,
    assets: {},
  };
}

export async function generateWithOpenAI(business) {
  const llm = await getChatLlm();
  if (!llm) return null;

  const { client, model } = llm;

  const system = `You are a website content strategist. Output ONLY valid JSON matching this shape (no markdown):
{
  "title": string,
  "theme": { "primary": string (css color), "secondary": string, "accent": string, "fontHeading": string, "fontBody": string },
  "sections": array of objects each with: "id" (uuid v4 string), "type" (one of: hero, about, services, faq, cta, testimonials, contact, seo), "order" (number), "visible" (boolean), "props" (object)
  Section props shapes:
  - hero: { headline, subheadline, primaryCta: {label, href}, secondaryCta: {label, href} }
  - about: { title, paragraphs: string[], highlights: string[] }
  - services: { title, subtitle, items: [{id, title, description, icon: "spark"|"shield"|"rocket"}] }
  - faq: { title, items: [{id, question, answer}] }
  - testimonials: { title, items: [{id, quote, author, role}] }
  - contact: { title, email, phone, address, hours }
  - cta: { headline, subheadline, buttonLabel, href }
  - seo: { pageTitle, metaDescription, keywords: string[] } — put keywords inside props only; duplicate top-level seo allowed in props
  Use 3-5 services from input if provided. Order: hero, about, services, faq, testimonials, contact, cta, seo last with order 99, visible false for seo type ok.
}`;

  const userPayload = JSON.stringify(business);

  const text = await completeChatJson(client, model, {
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: `Generate website JSON for this business:\n${userPayload}` },
    ],
    temperature: 0.7,
  });

  const parsed = JSON.parse(text);

  const theme = parsed.theme || deriveTheme(business.businessName);
  const sections = (parsed.sections || []).map((s, i) => ({
    id: s.id || uuidv4(),
    type: s.type,
    order: typeof s.order === 'number' ? s.order : i,
    visible: s.visible !== false,
    props: s.props || {},
  }));

  const seoFromSection = sections.find((s) => s.type === 'seo')?.props;
  const seo = {
    pageTitle: parsed.seo?.pageTitle || seoFromSection?.pageTitle || business.businessName,
    metaDescription: parsed.seo?.metaDescription || seoFromSection?.metaDescription || '',
    keywords: parsed.seo?.keywords || seoFromSection?.keywords || [],
  };

  return {
    title: parsed.title || business.businessName,
    business,
    theme,
    sections,
    seo,
    assets: {},
  };
}

export async function regenerateSectionWithAI(business, sectionType, currentSection) {
  const mergePropsFromFallback = () => {
    const full = generateStructuredSite(business);
    const fresh = full.sections.find((s) => s.type === sectionType);
    if (!fresh) return currentSection;
    return { ...currentSection, props: { ...fresh.props } };
  };

  const llm = await getChatLlm();
  if (!llm) {
    return mergePropsFromFallback();
  }

  try {
    const { client, model } = llm;

    const typeInstructions = {
      hero: 'hero props: headline, subheadline, primaryCta, secondaryCta',
      about: 'about props: title, paragraphs[], highlights[]',
      services: 'services props: title, subtitle, items[{id,title,description,icon}]',
      faq: 'faq props: title, items[{id,question,answer}]',
      testimonials: 'testimonials props: title, items[{id,quote,author,role}]',
      contact: 'contact props: title, email, phone, address, hours',
      cta: 'cta props: headline, subheadline, buttonLabel, href',
      seo: 'seo props: pageTitle, metaDescription, keywords[]',
    };

    const text = await completeChatJson(client, model, {
      messages: [
        {
          role: 'system',
          content: `Return JSON only: {"props": object} for section type "${sectionType}". ${typeInstructions[sectionType] || 'match existing shape'}. Use uuid strings for nested ids where applicable.`,
        },
        {
          role: 'user',
          content: `Business:\n${JSON.stringify(business)}\n\nCurrent section JSON:\n${JSON.stringify(currentSection)}`,
        },
      ],
      temperature: 0.6,
    });

    const parsed = JSON.parse(text || '{}');
    return {
      ...currentSection,
      props: { ...currentSection.props, ...parsed.props },
    };
  } catch (e) {
    console.warn('regenerateSectionWithAI fallback:', e.message);
    return mergePropsFromFallback();
  }
}
