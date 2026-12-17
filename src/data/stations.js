// The four sections reachable from the header and the glass cards in the hall.
// Books is backed by the data extracted from the publication PDFs (see
// publications.js); the other three show the copy below.
// NOTE: the Achievements / News / About copy is starter content — replace it
// with the institute's real text before going live.

export const STATIONS = [
  {
    id: 'books',
    title: 'Books',
    tamil: 'நூல்கள்',
    art: 'books',
  },
  {
    id: 'achievements',
    title: 'Achievements',
    tamil: 'சாதனைகள்',
    art: 'achievements',
    lead: 'Milestones in research, publication and recognition for the study of Classical Tamil.',
    items: [
      { heading: 'Awards for Classical Tamil', text: 'Honouring lifetime contributions and young scholars in the field.' },
      { heading: 'Translations of the classics', text: 'Classical works carried into Indian and world languages.' },
      { heading: 'Digital initiatives', text: 'Digitisation and online access to classical texts and resources.' },
      { heading: 'Collaborations', text: 'Partnerships with universities and research institutions.' },
    ],
  },
  {
    id: 'news',
    title: 'News & Events',
    tamil: 'செய்திகள் & நிகழ்வுகள்',
    art: 'news',
    lead: 'Book releases, seminars, workshops and announcements from the institute.',
    items: [
      { meta: 'Book release', heading: 'New publications', text: 'Announcements of newly released titles will appear here.' },
      { meta: 'Seminar', heading: 'Seminars & conferences', text: 'Upcoming national and international seminars.' },
      { meta: 'Workshop', heading: 'Workshops', text: 'Training programmes for researchers and teachers.' },
    ],
  },
  {
    id: 'about',
    title: 'About Us',
    tamil: 'எங்களைப் பற்றி',
    art: 'about',
    lead:
      'Founded in 2004, the Central Institute of Classical Tamil (CICT), Chennai, is an autonomous institution under the Ministry of Education, Government of India. Its publications since 2008 illuminate the depth of Tamil culture, language and literature.',
    items: [
      { heading: 'Our mission', text: 'To preserve, research and share the heritage of Classical Tamil.' },
      { heading: 'Publications', text: 'Critical editions, translations, research monographs and Braille books.' },
      { heading: 'Address', text: 'Chemmozhi Salai, Perumbakkam, Chennai – 600 100.' },
      { heading: 'Contact', text: 'books@cict.in · WhatsApp +91 78458 74314 · 044-2254 0125' },
    ],
  },
]
