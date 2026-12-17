// What the About Us room shows, used by its 3D walls and by the page version for
// keyboards, screen readers and browsers without WebGL. Text as supplied by CICT.

export const ABOUT_WALL = {
  plaque: { en: 'ABOUT CICT', ta: 'நிறுவனத்தைப் பற்றி' },
  name: { en: 'Central Institute of Classical Tamil', ta: 'செம்மொழித் தமிழாய்வு மத்திய நிறுவனம்' },
  status: 'An Autonomous Institution under the Ministry of Education, Government of India',
  en: {
    title: 'About CICT',
    paragraphs: [
      'The Central Institute of Classical Tamil (CICT), located in Chennai, is an autonomous institution under the Ministry of Education, Government of India, dedicated to the research, preservation, and promotion of Classical Tamil language, literature, and cultural heritage.',
      'Through scholarly research, manuscript preservation, critical editions, publications, and digital initiatives, CICT works to make the timeless treasures of Classical Tamil accessible to scholars, students, and readers worldwide.',
    ],
  },
  ta: {
    title: 'நிறுவனத்தைப் பற்றி',
    paragraphs: [
      'சென்னையில் அமைந்துள்ள செம்மொழித் தமிழாய்வு மத்திய நிறுவனம், இந்திய அரசின் கல்வி அமைச்சகத்தின் கீழ் இயங்கும் தன்னாட்சி நிறுவனமாகும்.',
      'செவ்வியல் தமிழ் மொழி, இலக்கியம் மற்றும் பண்பாட்டு மரபுகளை ஆய்வு செய்தல், பாதுகாத்தல் மற்றும் உலகளவில் பரப்புதல் ஆகிய பணிகளை இந்நிறுவனம் மேற்கொண்டு வருகிறது. ஆய்வு நூல்கள், செம்பதிப்புகள், சுவடிப் பாதுகாப்பு மற்றும் மின்னாக்கப் பணிகள் மூலம் தமிழின் தொன்மையையும் சிறப்பையும் அடுத்த தலைமுறைக்குக் கொண்டு சேர்க்கிறது.',
    ],
  },
}

// `width` is the cell's share of the strip on the wall.
export const ABOUT_LINKS = [
  { id: 'website', icon: 'globe', label: 'Official Website', value: 'cict.in', href: 'https://cict.in', width: 0.95 },
  { id: 'library', icon: 'book', label: 'Digital Tamil Library', value: 'library.cict.in', href: 'https://library.cict.in', width: 1.25 },
  { id: 'address', icon: 'pin', label: 'Address', value: 'Chemmozhi Salai, Perumbakkam, Chennai – 600 100, Tamil Nadu, India', width: 2.05 },
  { id: 'telephone', icon: 'phone', label: 'Telephone', value: '+91 44 2254 0127', href: 'tel:+914422540127', width: 1.05 },
  { id: 'email', icon: 'mail', label: 'Email', value: 'director@cict.in', href: 'mailto:director@cict.in', width: 1 },
]

export const TEAM_PLAQUE = { en: 'MEET THE TEAM', ta: 'எங்கள் குழுவினர்' }

// In gallery order: three frames to a row, left to right. `photo`: in public/ui/team/
export const TEAM = [
  { id: 'chandrasekaran', name: 'Prof. R. Chandrasekaran', role: 'Director', group: 'Chief Patron', photo: 'chandrasekaran.jpg' },
  { id: 'bhuvaneshwari', name: 'Dr. R. Bhuvaneshwari', role: 'Registrar', group: 'Patron', photo: 'bhuvaneshwari.jpg' },
  { id: 'hariyanka', name: 'Hariyanka', role: 'Intern', group: 'Interns', photo: 'hariyanka.jpg' },
  { id: 'senthil-kumar', name: 'Senthil Kumar', role: 'Coordinator', group: 'Coordinators', photo: 'senthil-hd.png' },
  { id: 'murugaswaminathan', name: 'Murugaswaminathan', role: 'Associate Coordinator', group: 'Coordinators', photo: 'murugaswaminathan-hd.png' },
  { id: 'dinesh', name: 'Dinesh', role: 'Intern', group: 'Interns', photo: 'dinesh.jpg' },
]
