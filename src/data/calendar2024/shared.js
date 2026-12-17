// Shared pieces of the 2024 events record (see ../calendar2024.js): the people
// who recur across events, the roles they played, photo captions, and the helpers
// each category's file uses to describe its events.
//
// Everything here is taken from Chemmozhi Newsletter 18 (Thai–Margazhi, January–
// December 2024). The newsletter is in Tamil; the English is a translation of it.

export const CICT = { en: 'CICT Campus, Chemmozhi Salai, Perumbakkam, Chennai', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம், செம்மொழிச் சாலை, பெரும்பாக்கம், சென்னை' }

const p = (en, ta) => ({ en, ta })

/* ---------- people ---------- */

export const DIR = p('Prof. R. Chandrasekaran, Director, CICT', 'பேராசிரியர் இரா. சந்திரசேகரன், நிறுவன இயக்குநர்')
export const REG = p('Dr. R. Bhuvaneswari, Registrar, CICT', 'முனைவர் ரெ. புவனேஸ்வரி, நிறுவனப் பதிவாளர்')
export const VC = p('Prof. Dr. Sudha Seshayyan, Vice-Chairperson, CICT', 'பேராசிரியர் மருத்துவர் சுதா சேஷய்யன், நிறுவனத் துணைத்தலைவர்')
export const FO = p('Thiru. A. Kumaresan, Finance Officer, CICT', 'திரு. ஆ. குமரேசன், நிறுவன நிதி அலுவலர்')
export const STAFF = p('All members of CICT staff', 'நிறுவனப் பணியாளர்கள் அனைவரும்')

const jro = (en, ta) => p(`${en}, Junior Research Officer`, `${ta}, இளநிலை ஆராய்ச்சி அலுவலர்`)
const ro = (en, ta) => p(`${en}, Research Officer`, `${ta}, ஆராய்ச்சி அலுவலர்`)
const programmer = (en, ta) => p(`${en}, Programmer`, `${ta}, நிரலாளர்`)

export const JAYAKUMARI = ro('Dr. K. Jayakumari', 'முனைவர் கு. ஜெயகுமாரி')
export const ARULMANI = ro('Dr. R. Arulmani', 'முனைவர் இரா. அருள்மணி')
export const DEVI = ro('Dr. N. Devi', 'முனைவர் ந. தேவி')
export const SUSILA = jro('Dr. M. Susila', 'முனைவர் மா. சுசிலா')
export const AROKKIYADASU = jro('Dr. A. Arokkiyadasu', 'முனைவர் அ. ஆரோக்கியதாசு')
export const KARUMBAYIRAM = jro('Dr. S. Karumbayiram', 'முனைவர் சே. கரும்பாயிரம்')
export const SELVADURAI = jro('Dr. M. Selvadurai', 'முனைவர் மு. செல்வதுரை')
export const MARIAPPAN = jro('Dr. V. Mariappan', 'முனைவர் வ. மாரியப்பன்')
export const NAGARAJAN = jro('Dr. M. Nagarajan', 'முனைவர் ம. நாகராஜன்')
export const TAMILVANAN = jro('Dr. M. Tamilvanan', 'முனைவர் ம. தமிழ்வாணன்')
export const SARAVANAN = jro('Dr. T. Saravanan', 'முனைவர் த. சரவணன்')
export const VENKATESAN = jro('Dr. R. Venkatesan', 'முனைவர் இரா. வெங்கடேசன்')
export const PERIYASAMY = jro('Dr. N. Periyasamy', 'முனைவர் ந. பெரியசாமி')
export const ALAGUMUTHU = jro('Dr. V. Alagumuthu', 'முனைவர் வே. அழகுமுத்து')
export const THAMARAI = p('Tmt. M. Thamaraiselvi, Junior Research Fellow', 'திருமதி ம. தாமரைச்செல்வி, இளநிலை ஆய்வு வளமையர்')
export const KANNAN = p('Thiru. K. Kannan, Junior Research Fellow', 'திரு. கி. கண்ணன், இளநிலை ஆய்வு வளமையர்')
export const ARULOLI = p('Thiru. T. N. Arul Oli, Data Entry Operator', 'திரு. தி. ஞா. அருள்ஒளி, தரவு உள்ளீட்டாளர்')
export const KARTHIKEYAN = programmer('Thiru. S. Karthikeyan', 'திரு. சு. கார்த்திகேயன்')
export const AKILAN = programmer('Dr. R. Akilan', 'முனைவர் இரா. அகிலன்')
export const MURUGASWAMI = programmer('Thiru. A. Murugaswaminathan', 'திரு. அ. முருகசுவாமிநாதன்')

export const GOVINDARAJAN = p('Dr. M. Govindarajan, Hindi scholar', 'முனைவர் மா. கோவிந்தராஜன், இந்தி மொழியறிஞர்')
export const MUTHIAH = p(
  'Prof. O. Muthiah, Faculty of Tamil, Indian Languages and Rural Arts, Gandhigram Rural Institute (Deemed to be University), Dindigul',
  'பேராசிரியர் ஒ. முத்தையா, தமிழ், இந்திய மொழிகள் மற்றும் கிராமியக் கலைகள் புலம், காந்திகிராம கிராமிய நிகர்நிலைப் பல்கலைக்கழகம், திண்டுக்கல்',
)
export const BHARATHI = p(
  'Prof. S. Bhakthavatsala Bharathi, former Director, Pondicherry Institute of Linguistics and Culture',
  'பேராசிரியர் சீ. பக்தவத்சல பாரதி, மேனாள் இயக்குநர், புதுச்சேரி மொழியியல் பண்பாட்டு ஆராய்ச்சி நிறுவனம்',
)
export const BALUSAMY = p('Dr. S. Balusamy, former Professor of Tamil, Madras Christian College', 'முனைவர் சா. பாலுசாமி, மேனாள் தமிழ்ப் பேராசிரியர், சென்னைக் கிறித்துவக் கல்லூரி')
export const SELVASHANMUGAM = p('Dr. P. Selvashanmugam, Siddha physician', 'மருத்துவர் முனைவர் ப. செல்வசண்முகம், சித்த மருத்துவர்')

/* ---------- roles ---------- */

export const ROLE = {
  presided: p('Presided', 'தலைமையுரை'),
  felicitation: p('Felicitations', 'வாழ்த்துரை'),
  introduction: p('Introductory address', 'அறிமுகவுரை'),
  welcome: p('Welcome address', 'வரவேற்புரை'),
  thanks: p('Vote of thanks', 'நன்றியுரை'),
  special: p('Special address', 'சிறப்புரை'),
  keynote: p('Keynote address', 'நோக்கவுரை'),
  inaugural: p('Chief guest, inauguration', 'தொடக்க விழாச் சிறப்பு விருந்தினர்'),
  valedictory: p('Chief guest, valedictory', 'நிறைவு விழாச் சிறப்பு விருந்தினர்'),
  speakers: p('Resource persons', 'கருத்துரை வழங்கியோர்'),
  coordinator: p('Coordinator', 'ஒருங்கிணைப்பாளர்'),
  cocoordinator: p('Co-coordinator', 'இணை ஒருங்கிணைப்பாளர்'),
  coordinators: p('Coordinators', 'ஒருங்கிணைப்பாளர்கள்'),
  participants: p('Participants', 'பங்கேற்பாளர்கள்'),
  expert: p('External expert', 'புறநிலை வல்லுநர்'),
  experts: p('External experts', 'புறநிலை வல்லுநர்கள்'),
  attended: p('In attendance', 'கலந்துகொண்டோர்'),
  dignitaries: p('Dignitaries present', 'முன்னிலை வகித்தோர்'),
  inauguratedBy: p('Inaugurated by', 'தொடங்கிவைத்தவர்'),
  releasedBy: p('Released by', 'வெளியிட்டவர்'),
  presentedBy: p('Presented by', 'வழங்கியவர்'),
  recipient: p('Recipient', 'பெற்றவர்'),
  handedOver: p('Handed over by', 'ஒப்படைத்தோர்'),
  visitors: p('Visitors', 'வருகை தந்தோர்'),
  received: p('Received by', 'வரவேற்றோர்'),
  sales: p('In charge of the stalls', 'நூல் விற்பனைப் பொறுப்பாளர்கள்'),
  performance: p('Performance', 'கலை நிகழ்ச்சி'),
  winners: p('Prize winners', 'பரிசு பெற்றோர்'),
  trainer: p('Fieldwork training', 'கள ஆய்வுப் பயிற்சி'),
}

/** One line of the "people" section: a role and the people who filled it. */
export const R = (role, ...names) => ({ role, names })

/* ---------- photos ---------- */

export const CAP = {
  dais: p('Dignitaries on the dais', 'மேடையில் சிறப்பு விருந்தினர்கள்'),
  address: p('An address from the lectern', 'விழாவில் உரை'),
  audience: p('Participants at the sessions', 'அமர்வுகளில் பங்கேற்பாளர்கள்'),
  group: p('Group photograph', 'குழுப் படம்'),
  release: p('Release of the book', 'நூல் வெளியீடு'),
  certificate: p('Presentation of a certificate', 'சான்றிதழ் வழங்குதல்'),
  honour: p('Honouring the guest', 'சிறப்பு விருந்தினருக்குச் சிறப்புச் செய்தல்'),
  mou: p('Exchange of the Memorandum of Understanding', 'புரிந்துணர்வு ஒப்பந்தப் பரிமாற்றம்'),
  tour: p('Touring the institute', 'நிறுவனத்தைப் பார்வையிடுதல்'),
  library: p('At the CICT library', 'நிறுவன நூலகத்தில்'),
  studio: p('At the CICT studio', 'நிறுவனப் படப்பிடிப்புக் கூடத்தில்'),
  discussion: p('In discussion with CICT officials', 'நிறுவன அலுவலர்களுடன் கலந்துரையாடல்'),
  meeting: p('The meeting in session', 'கூட்ட நிகழ்வு'),
  welcome: p('Welcoming the guest', 'விருந்தினரை வரவேற்றல்'),
  flag: p('Hoisting the national flag', 'தேசியக் கொடியேற்றம்'),
  prize: p('Presentation of prizes', 'பரிசளிப்பு'),
  stall: p('The CICT stall', 'நிறுவன அரங்கு'),
}

/** The photos saved for an event in public/images/events/: <slug>-<n>.jpg and its thumbnail. */
export const photos = (slug, captions) =>
  captions.map((c, i) => ({
    src: `/images/events/${slug}-${i + 1}.jpg`,
    thumb: `/images/events/${slug}-${i + 1}-t.jpg`,
    captionEn: c.en,
    captionTa: c.ta,
  }))

/**
 * An event. `when`: one day ('2024-07-29'), a run of days (['2024-10-14',
 * '2024-10-18']) or separate days ({ days: [...] }). `overview`: paragraphs,
 * { en: [...], ta: [...] }, the same in both languages.
 */
export const E = (fields) => ({ sessions: null, people: [], photos: [], ...fields })
