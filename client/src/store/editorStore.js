import { create } from 'zustand';

function normalizeAssistantConversation(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map((m) => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    text: m.text || '',
    at: (() => {
      const d = m.at ?? m.createdAt;
      if (!d) return new Date().toISOString();
      return typeof d === 'string' ? d : new Date(d).toISOString();
    })(),
  }));
}

const defaultTheme = {
  primary: '#0ea5e9',
  secondary: '#e0f2fe',
  accent: '#6366f1',
  fontHeading: '"DM Sans", system-ui, sans-serif',
  fontBody: '"Source Sans 3", system-ui, sans-serif',
};

export const useEditorStore = create((set, get) => ({
  projectId: null,
  title: '',
  business: {},
  theme: defaultTheme,
  sections: [],
  seo: {},
  assets: {},
  assistantConversation: [],
  selectedSectionId: null,
  dirty: false,
  saving: false,
  lastSaved: null,
  previewMode: 'desktop',

  hydrateFromProject(project) {
    set({
      projectId: project._id,
      title: project.title || '',
      business: project.business || {},
      theme: { ...defaultTheme, ...(project.theme || {}) },
      sections: project.sections || [],
      seo: project.seo || {},
      assets: project.assets || {},
      assistantConversation: normalizeAssistantConversation(project.assistantConversation),
      selectedSectionId: (project.sections || []).find((s) => s.type !== 'seo')?.id || null,
      dirty: false,
    });
  },

  setPreviewMode(mode) {
    set({ previewMode: mode });
  },

  setTitle(title) {
    set({ title, dirty: true });
  },

  setTheme(partial) {
    set((s) => ({ theme: { ...s.theme, ...partial }, dirty: true }));
  },

  setSeo(partial) {
    set((s) => ({ seo: { ...s.seo, ...partial }, dirty: true }));
  },

  setAssets(partial) {
    set((s) => ({ assets: { ...s.assets, ...partial }, dirty: true }));
  },

  selectSection(id) {
    set({ selectedSectionId: id });
  },

  updateSectionProps(sectionId, props) {
    set((s) => ({
      sections: s.sections.map((sec) => (sec.id === sectionId ? { ...sec, props: { ...sec.props, ...props } } : sec)),
      dirty: true,
    }));
  },

  replaceSection(section) {
    set((s) => ({
      sections: s.sections.map((sec) => (sec.id === section.id ? section : sec)),
      dirty: true,
    }));
  },

  toggleSectionVisible(sectionId) {
    set((s) => ({
      sections: s.sections.map((sec) => (sec.id === sectionId ? { ...sec, visible: sec.visible === false } : sec)),
      dirty: true,
    }));
  },

  reorderSections(orderedIds) {
    set((s) => {
      const map = new Map(s.sections.map((x) => [x.id, x]));
      const reordered = orderedIds.map((id, index) => {
        const sec = map.get(id);
        return sec ? { ...sec, order: index } : null;
      }).filter(Boolean);
      const ids = new Set(orderedIds);
      const rest = s.sections.filter((x) => !ids.has(x.id));
      return { sections: [...reordered, ...rest], dirty: true };
    });
  },

  addSection(type) {
    const id = crypto.randomUUID();
    const templates = {
      hero: {
        type: 'hero',
        props: {
          headline: 'New headline',
          subheadline: 'Supporting line',
          primaryCta: { label: 'Primary', href: '#' },
          secondaryCta: { label: 'Secondary', href: '#' },
        },
      },
      about: {
        type: 'about',
        props: { title: 'About', paragraphs: ['Tell your story.'], highlights: ['Point one', 'Point two'] },
      },
      services: {
        type: 'services',
        props: {
          title: 'Services',
          subtitle: 'What we do',
          items: [{ id: crypto.randomUUID(), title: 'Service', description: 'Description', icon: 'spark' }],
        },
      },
      faq: {
        type: 'faq',
        props: {
          title: 'FAQ',
          items: [{ id: crypto.randomUUID(), question: 'Question?', answer: 'Answer.' }],
        },
      },
      cta: {
        type: 'cta',
        props: { headline: 'Call to action', subheadline: 'Encourage the next step.', buttonLabel: 'Contact', href: '#contact' },
      },
      testimonials: {
        type: 'testimonials',
        props: {
          title: 'Testimonials',
          items: [{ id: crypto.randomUUID(), quote: 'Great experience.', author: 'Name', role: 'Role' }],
        },
      },
      contact: {
        type: 'contact',
        props: { title: 'Contact', email: 'hello@example.com', phone: '', address: '', hours: '' },
      },
    };
    const t = templates[type];
    if (!t) return;
    const maxOrder = Math.max(0, ...get().sections.map((x) => x.order || 0));
    set((s) => ({
      sections: [...s.sections, { id, type, order: maxOrder + 1, visible: true, props: t.props }],
      selectedSectionId: id,
      dirty: true,
    }));
  },

  removeSection(sectionId) {
    set((s) => ({
      sections: s.sections.filter((x) => x.id !== sectionId),
      selectedSectionId: s.selectedSectionId === sectionId ? null : s.selectedSectionId,
      dirty: true,
    }));
  },

  markClean() {
    set({ dirty: false, lastSaved: new Date().toISOString() });
  },

  setSaving(v) {
    set({ saving: v });
  },

  appendAssistantMessages(entries) {
    set((s) => ({
      assistantConversation: [...(s.assistantConversation || []), ...entries].slice(-200),
    }));
  },
}));
