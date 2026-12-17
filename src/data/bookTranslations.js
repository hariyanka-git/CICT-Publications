// English translations of the Tamil catalogue descriptions in the Books room,
// keyed by the book's id in publications.json and laid over book-details.json
// by booksData.js (bilingual()). The Tamil originals stay in book-details.json,
// so each book's Tamil text is always the catalogue's own.
//
// Translated from the catalogue's Tamil for this site: faithful to the source,
// with Tamil technical terms kept in transliteration (and glossed on first use)
// and classical verse given in transliteration with an English rendering in
// square brackets. They have not yet been reviewed by the Institute; corrections
// go here.
//
// Fields as in booksData.js: titleEn / titleTa (where the catalogue gives only
// one script), subtitleEn, glossEn (what a Tamil-only title means in English,
// shown under it), and descriptionEn (paragraphs separated by a blank line).
// The Tamil side of the books the catalogue describes only in English is in
// bookTranslationsTa.js.

// the three volumes of the grammatical thesaurus (cat-83, cat-84, cat-85) share one description
const THESAURUS = `This thesaurus of grammatical terms identifies the technical terms found in the classical grammars, the Tolkāppiyam and Iṟaiyaṉār Akapporuḷ, and gathers every place in those two grammars where the conceptual meaning of each term is discussed, with its types and finer points, so that users can understand them.

The book has been prepared with these principal aims: to know each classical grammatical term; to know the book (atikāram), chapter (iyal) and number of the sūtra in which it occurs; and to follow in detail, through the commentators, the stages of its conceptual development.

The book is designed to support research on many levels: the history of the growth of Tamil traditional grammatical thought and theory, the changes grammatical meaning has undergone over time, the governance of grammatical rules in the classical literature, and the interpretive skill of the commentators.

Professors, researchers and students are the principal users of this thesaurus. Following the Tamil grammatical tradition, it has been compiled in three volumes: Eḻuttatikāram, Collatikāram and Poruḷatikāram. Together the three volumes contain 1,306 entries for grammatical terms. For fuller explanation, the terms introduced by the commentators are given alongside those given by the author of the grammar.

Each of these entries comprises a simple explanation by the authors, the sūtra, a transliteration, a translation, the meaning and the commentary. Within each entry, the explanation is given in detail on the basis of the meaning of the author's sūtra and the interpretations of the commentators.`

export const BOOK_TRANSLATIONS = {
  'cat-30': {
    subtitleEn: 'A critical edition',
    descriptionEn: `This is a critical edition of Iṟaiyaṉār Kaḷaviyal. Its text was established after a careful selection among the variant readings. No sub-headings have been supplied to aid the understanding of the sūtras (nūṟpā), and no punctuation marks are used within them. The sūtras are numbered in Tamil numerals. A word that forms a metrical foot by itself (coṟcīr) is shown as a separate foot, and the lines are divided according to the rules of Tamil prosody (yāppu). All the sūtras are set out, foot by foot and line by line, in keeping with the rules of sandhi, word-junction (puṇarcci) and metre.

In this section each sūtra is given first. To trace the variant readings found in the sūtras, every first edition was taken up for study; these editions are described in the sixth part of the book. For the selection of readings, only the editions published in 1883, 1899 and 1916 were used. The basis for this choice is that these three alone are early editions prepared by collating manuscripts; as the study in the section "Description of the Editions" shows, all the other editions were derived from these three. The notes on variant readings found in the editions are also given in the section on commentarial citations.

Variant readings have also been gathered from the many commentaries, beginning with the commentaries on the Tolkāppiyam, that quote the sūtras of Iṟaiyaṉār Kaḷaviyal. The old commentaries on Paripāṭal, Tirukkōvaiyār, Yāpparuṅkalam, Nampi Akapporuḷ, Tañcaivāṇaṉ Kōvai, Kaḷaviyaṟkārikai and Ilakkaṇa Viḷakkam were used for this purpose. In all, eighteen manuscripts, fifteen on palm leaf and three on paper, were used for the variant readings. The dates of the manuscripts were established, and the section on the selection of readings is arranged in that chronological order. The manuscripts were further divided into two groups, palm-leaf and paper, with the palm-leaf manuscripts placed first. In addition, the Kaḷaviyal sūtras quoted as citations in ten manuscripts of Iṟaiyaṉār Kaḷaviyal that carry commentaries were also taken into account for the variant readings.

These eighteen manuscripts were gathered from around the world. The manuscript of Iṟaiyaṉār Kaḷaviyal in the collection of the Bibliothèque in France was obtained by contacting that institution. All the remaining manuscripts were digitised (digital copies) by the staff of the Central Institute of Classical Tamil. The sūtras were then located on leaves that had fallen out of order, arranged in sequence and numbered by the Manuscriptology Department. A search tool was also built by the Institute's programmer so that the sūtras could be found quickly. Many of the manuscripts had been eaten by termites and bored through by bookworms; identifying and separating out the sūtras from them was an exhausting task. This painstaking work by the Manuscriptology Department is what made it possible to give the editor and the experts a draft of the book. In particular, the palm-leaf manuscript of the Madurai Tamil Sangam was badly damaged, and it was the labour of the Manuscriptology Department that helped the editor read that termite-eaten manuscript and identify the Kaḷaviyal sūtras in it.

The list of selected readings was compiled with the aim of examining every reading on a scientific basis, and so that researchers may know every record found in the manuscripts.`,
  },

  'cat-35': {
    subtitleEn: 'A critical edition',
    descriptionEn: `This section presents the text as finally established after the readings were examined by the scientific method in the section on the selection of readings. Writing the titles of the decades (pattu), marking the close of each with "pattu muṟṟum" ("the decade is complete"), and naming the poet at the end of the text follow the practice of the palm-leaf manuscripts, and so only these are printed in this section; the sub-headings usually supplied to explain the poems have been omitted. The poems are edited in accordance with the rules of metre (yāppu), word-junction (puṇarcci) and sandhi; the kūṟṟu (the headnote naming the speaker and the situation) are likewise set out here according to the rules of Tamil word-junction. It should be noted that printing with the sandhi split is not the method of a critical edition; splitting the sandhi does not render Classical Tamil in its entirety.

In earlier editions all the kūṟṟu were printed with the sandhi split; in this critical edition they are printed without splitting the sandhi, so as to preserve the grammatical tradition of early Tamil. For this very reason the abbreviation "e-tu", standing for "eṉpatu" ("that is to say"), is printed at the beginning of each kūṟṟu, exactly as in the palm-leaf manuscripts.

This is the indispensable part of a critical edition. Every available manuscript has been examined and its readings collected, and a careful effort has been made to list against each reading, in chronological order, the manuscripts that attest it; the paper manuscripts are shown after the palm-leaf manuscripts, separated by a small space. After these, all the printed editions were examined, and readings are given only from those editions that were based on manuscripts. Readers of this critical edition will readily see that this method is better than printing small superscript numbers over the readings and giving notes (footnotes) at the foot of the page.`,
  },

  'cat-36': {
    subtitleEn: 'A critical edition',
    descriptionEn: `Aiṅkuṟunūṟu is one of the Eight Anthologies (Eṭṭuttokai), the anthologies of the Sangam age. The whole work concerns akam, the poetry of love. It takes its name, Aiṅkuṟunūṟu ("the five hundred short poems"), from its five hundred short poems, each with a minimum of three lines and a maximum of six. It contains one hundred poems for each of the five tiṇai (the landscapes of love), five hundred in all, and each tiṇai was sung by a single poet.

Marutamō rampōki neytalam mūvaṉ

karutuṅ kuṟiñci kapilaṉ – karutiya

pālaiyōta lāntai paṉimullai pēyaṉē

nūlaiyō taiṅkuṟu nūṟu (U. Vē. Cā., Aiṅkuṟunūṟu, Preface, 1920, p. 2)

[Marutam is by Ōrampōki, Neytal by Ammūvaṉ, the esteemed Kuṟiñci by Kapilaṉ, the cherished Pālai by Ōtalāntai, and the cool Mullai by Pēyaṉ: read, then, the book Aiṅkuṟunūṟu.]

The practice of composing one hundred poems for each tiṇai is first found in Aiṅkuṟunūṟu. The practice of composing ten, fourteen or thirty poems for each tiṇai can be seen in the Kīḻkkaṇakku works (Aintiṇai Aimpatu, Aintiṇai Eḻupatu, Tiṇaimālai Nūṟṟaimpatu). Although Akanāṉūṟu contains two hundred poems on the pālai tiṇai, it is worth noting that they were not composed by a single poet. Further, each tiṇai of Aiṅkuṟunūṟu is divided into decades of ten poems, and each decade is named after its kūṟṟu (speaker) or after the karupporuḷ (the native elements of the landscape) of which it speaks. Composing in decades is also found in Patiṟṟuppattu. In later times the Tiruvācakam can be seen composing in decades on the basis of uripporuḷ (the theme proper) or karupporuḷ; this may be called the tradition of Aiṅkuṟunūṟu, and the fact that the Nāyaṉmār and the Āḻvār also sang in decades may be regarded as a continuation of it. The Toṇṭi decade in the neytal tiṇai of this work is composed in antāti linkage, in which the close of one poem begins the next. The akam poems of the Sangam age are dramatic in character: though the poems of Aiṅkuṟunūṟu are short, every one of them has the nature of a dramatic monologue. Clarifying this dramatic quality further is the kūṟṟu, an element standing outside the poem proper. This section presents the text as finally established after the readings were examined by the scientific method in the section on the selection of readings.

Writing the titles of the decades, marking "pattu muṟṟum" ("the decade is complete"), and naming the poet at the end of the text follow the practice of the palm-leaf manuscripts, and so only these are printed in this section; the sub-headings usually supplied to explain the poems have been omitted.

The poems are edited in accordance with the rules of metre (yāppu), word-junction (puṇarcci) and sandhi; the kūṟṟu too are edited here according to the rules of Tamil word-junction. It should be noted that splitting the sandhi is not the aim of a critical edition; printing with the sandhi split does not render Classical Tamil in its entirety. In earlier editions all the kūṟṟu were printed with the sandhi split; in this critical edition they are printed without splitting the sandhi, so as to preserve the grammatical tradition of early Tamil. For this very reason the abbreviation "e-tu", standing for "eṉpatu" ("that is to say"), is printed at the beginning of each kūṟṟu, exactly as in the palm-leaf manuscripts.`,
  },

  'cat-47': {
    glossEn: 'The commentarial method of Teyvaccilaiyār',
    descriptionEn: `The Tolkāppiyam is the traditional grammar that sets out the antiquity of the Tamil language. Although its meaning can be grasped from its sūtras alone, it is the rich commentaries of the early Tamil commentators that illuminate its full refinement; it is through those commentaries that the Tolkāppiyam can be understood in its finer detail. Of these, the commentaries of six scholars, Iḷampūraṇar, Cēṉāvaraiyar, Nacciṉārkkiṉiyar, Pērāciriyar, Teyvaccilaiyār and Kallāṭar, are regarded as foremost. Iḷampūraṇar's commentary survives complete for all three books of the Tolkāppiyam: Eḻuttatikāram, Collatikāram and Poruḷatikāram. For Eḻuttatikāram, Nacciṉārkkiṉiyar's commentary also survives alongside Iḷampūraṇar's. For Collatikāram, the commentaries of Cēṉāvaraiyar, Nacciṉārkkiṉiyar, Teyvaccilaiyār and Kallāṭar are available. For Poruḷatikāram, Nacciṉārkkiṉiyar's commentary survives only for the Akattiṇaiyiyal, Kaḷaviyal, Kaṟpiyal, Puṟattiṇaiyiyal, Poruḷiyal and Ceyyuḷiyal, and Pērāciriyar's commentary for the Meyppāṭṭiyal, Uvamaviyal, Ceyyuḷiyal and Marapiyal.

Focused on the commentarial tradition of the Tolkāppiyam, this book, Teyvaccilaiyār Uraineṟi, is a valuable effort to carry that tradition to the younger generation, to scholars of the Tolkāppiyam and to all who are interested in it.`,
  },

  'cat-48': {
    glossEn: 'The history of the Kaḷappirar (Kalabhras) from a new perspective',
    descriptionEn: `The rule of the Kaḷappirar (Kalabhras), which followed the Sangam age with its exceptional culture and high civilisation, has been regarded by scholars as the "dark age" of Tamil history. Many studies of the Kaḷappirar have been written and published by historians such as Mayilai Cīṉi. Vēṅkaṭacāmi, Mā. Irācamāṇikkaṉār, K. K. Pillai, P. T. Srinivasa Iyengar, C. Meenakshi and Mu. Aruṇācalam, and by archaeologists such as Naṭaṉa. Kācinātaṉ and R. Nagaswamy. Faced with the question of what new could be said, the author, Dr. Ā. Patmāvati, has departed from those works and based this study on the inscriptions discovered at Pūlāṅkuṟicci.

Following an approach like the one the philosopher Debiprasad Chattopadhyaya adopted in his own research, the author has sought to recover the history of Kaḷappira rule with the help of the inscriptions and copper plates issued under the Pāṇṭiya and Pallava kings who rose at the close of Kaḷappira rule. In this book she examines and brings to light the Kaḷappirar's political policy, their skill in administration, their economy and their relations with other kings.`,
  },

  'cat-49': {
    titleEn: 'Aiṅkuṟunūṟu: Kuṟiñci',
    titleTa: 'ஐங்குறுநூறு: குறிஞ்சி',
    subtitleEn: 'A critical edition',
    descriptionEn: `This is the fourth publication in the Critical Edition series of the Central Institute of Classical Tamil. These poems of the kuṟiñci tiṇai of Aiṅkuṟunūṟu are edited with all the components proper to a critical edition: the established text, an account of the selection of readings, a description of the manuscripts, a description of the editions, a list of erroneous readings, correspondences with the Tolkāppiyam, parallel phrases, a word index, a phrase concordance and technical terms. The edition is based on the manuscripts and on the early editions that were themselves based on manuscripts, and its readings have been settled in accordance with the grammatical and literary traditions of early Tamil. The book will be of great use to scholars of Sangam literature.`,
  },

  'cat-50': {
    subtitleEn: 'A critical edition',
    descriptionEn: `This is the fifth publication in the Critical Edition series of the Central Institute of Classical Tamil. These poems of the pālai tiṇai of Aiṅkuṟunūṟu are edited with all the components proper to a critical edition: the established text, an account of the selection of readings, a description of the manuscripts, a description of the editions, a list of erroneous readings, correspondences with the Tolkāppiyam, parallel phrases, a word index, a phrase concordance and technical terms. The edition is based on the manuscripts and on the early editions that were themselves based on manuscripts, and its readings have been settled in accordance with the grammatical and literary traditions of early Tamil. The book will be of great use to scholars of Sangam literature.`,
  },

  'cat-51': {
    glossEn: "U. Vē. Cā.'s dictionary of difficult literary words and word index of the Sangam works",
    descriptionEn: `This book will be a great help for studying early Tamil literature without distorting its meaning. Once the texts are studied with clarity, it enables one to appreciate the scholarship of their authors and, along with the richness of the Tamil vocabulary, the profound power of the language to convey meaning; it is also of great use for perceiving the classical qualities folded into the poetic character and subject matter of Tamil literature. It will serve as a fine instrument for demonstrating Tamil's standing as a classical language. It is indispensable for students of language and literature, and it will also serve research in the historical grammar of Tamil.

The book has been prepared without disturbing the methodology followed by U. Vē. Cā. (U. Vē. Cāminātaiyar). This dictionary of difficult literary words (Ilakkiya Arumpata Akarāti) and word index of the Sangam works (Caṅkanūṟ Collaṭaivu) will serve as primary data for any close study of Cāminātaiyar's principles of lexicography.`,
  },

  'cat-52': {
    glossEn: 'The diary of U. Vē. Cā.',
    descriptionEn: `Born on 19 February 1855, U. Vē. Cā. lived for 87 years. Over this long life he distinguished himself and won renown in many roles: as teacher, author, editor and commentator.

U. Vē. Cā. spent his life searching out Tamil works of many kinds, Sangam literature, epics, minor literary genres (ciṟṟilakkiyam) and grammars, and studying and editing them to the highest standard. His diaries therefore lend added richness and certainty to the history of Tamil literature. Through them one also gains a clear record of the history of how he collected manuscripts. The diaries contain accounts of the Tamil scholars and learned men he associated with, the Tamil work he carried out, the events of his life, and notes on the culture, economy and politics of his time.

The diaries record the occasions on which U. Vē. Cā. sought out and obtained manuscripts and the principles by which he edited them. Such notes can be taken as an excellent guide to his editorial principles.`,
  },

  'cat-53': {
    glossEn: 'Sangam literature in the light of the oral-formulaic theory',
    descriptionEn: `The Sangam literature, known as cāṉṟōr ceyyuḷ ("the poetry of the noble"), shines as the summit of the long expanse of Tamil literature. Many studies of Sangam literature have been carried out, but theoretical studies among them are very few, and theoretical approaches are essential for understanding Sangam literature in full. This book is accordingly written on the basis of the oral-formulaic theory, a theory that arose in Western thought. The oral-formulaic theory was developed by the European classicists Milman Parry and A. B. Lord, and it may be said to have had a great influence on folklore studies. Through extensive evidence from the Sangam poems, the book introduces the oral-formulaic theory; explains the epithet, a key element of the theory; discusses the importance that the study of epithets holds for research on the language and style of the Sangam age; and demonstrates in practice how, in epithet phrases, the noun stands on the right and the epithets on the left. The book establishes that traces of the formulaic quality described by Western scholars are present in the Sangam poems, that the language of Sangam literature is a linguistic structure drawn from several periods, and that it comprises many elements of literary structure.`,
  },

  'cat-54': {
    glossEn: 'A study of the Tolkāppiyam',
    descriptionEn: `Although many have written Tamil grammars, it is as plain as a mountain in open daylight that the Tolkāppiyam is the finest of them. The author of the Ilakkaṇa Viḷakkam declared: "For grammar there is only the Tolkāppiyam; for poetry there is only the Tiruvaḷḷuvam written by Tiruvaḷḷuvar." Considering this, it becomes clear that the Tolkāppiyam is a grammar without equal or superior.

The grammar known as the Tolkāppiyam stands as a treasury of many things for the Tamil land. From it, scholars can study and come to understand many good things needed not only by the Tamil land but by the whole world.

The Tolkāppiyam, with all its excellences, has many passages that call for explanation. This book, Tolkāppiya Āyvu, selects those passages and explains them.`,
  },

  // (from the catalogue's Hindi)
  'cat-55': {
    subtitleEn: 'With a Hindi translation',
    descriptionEn: `The Central Institute of Classical Tamil is translating classical Tamil works such as the Tolkāppiyam, the Tirukkuṟaḷ and Sangam literature into the languages of India and of the world, and publishing them. In this direction, the Hindi translation of the Tolkāppiyam is now ready for publication.

Of the grammatical works available in Tamil today, the Tolkāppiyam is regarded as the very first. Just as Pāṇini's grammar has its own distinction in Sanskrit, so the Tolkāppiyam holds a special place in Tamil. This Hindi translation gives scholars of Sanskrit and Hindi the opportunity to study the Tolkāppiyam in comparison with Pāṇini's grammar. It would be no exaggeration to say that Prof. H. Balasubrahmanyam has made this opportunity possible.

The polyglot Prof. H. Balasubrahmanyam has been honoured by the Central Government with the President's award for his services to language and literature, and it is a matter of joy that the Hindi translation of the Tolkāppiyam has been completed by so eminent a scholar. Prof. Krishnasamy Nachimuthu assisted him in this work. In this translation each Tamil verse is given with its transliteration in the Devanagari script, followed by a Hindi translation of the verse. After that comes a brief explanation, based on the commentaries of Iḷampūraṇar and Nacciṉārkkiṉiyar, that Hindi readers can easily understand, with examples where necessary. Finally, where further explanation is needed, comparisons are made with the grammars of other languages such as Hindi and Malayalam. In this way the translation differs from the earlier Hindi translation of the Tolkāppiyam by Acharya Kashiram Sharma, who rendered only the chapters on letters and words, in abridged form. The distinction of this translation is that it is detailed, covering all three books, letters, words and meaning (poruḷ), at length.`,
  },

  // (from the catalogue's Telugu)
  'cat-82': {
    titleEn: 'Nālaṭiyār',
    titleTa: 'நாலடியார்',
    subtitleEn: 'A work of the Patiṉeṇ Kīḻkkaṇakku, in Telugu translation',
    descriptionEn: `Among the ancient Tamil works of moral instruction, the Tirukkuṟaḷ and the Nālaṭiyār have become famous as books without rival in the world. A proverb is in circulation: "Nālum iraṇṭum collukku uruti; ālum vēlum pallukku uruti" [Four and two give strength to speech; the banyan and the babul give strength to the teeth]. The proverb means that nālum ("the four") is the Nālaṭiyār, whose verses have four lines, and iraṇṭum ("the two") is the Tirukkuṟaḷ, whose verses have two; and that these two books lend dignity and strength to speech, just as the banyan and the babul give strength to the teeth.

The Nālaṭiyār, believed to date from the first century CE, is an anthology: a collection of verses composed by many Jain monks. Because it consists of verses of four lines, it received the name Nālaṭiyār: aṭi means a line (foot) in Tamil, and nālaṭi (nāl + aṭi) means four lines. The work contains four hundred verses composed in the veṇpā metre.

The principal aim of the Nālaṭiyār is to shape an ideal society by purifying the thoughts and deeds of humankind.`,
  },

  'cat-77': {
    titleEn: 'Uyartaṉic Cemmoḻi: Muṉmoḻinta Mūtaṟiñarkaḷ',
    glossEn: 'The eminent classical language: the elder scholars who first proclaimed it',
    descriptionEn: `It was Parithimāṟ Kalaiñar who, as early as the nineteenth century, insisted that the British rulers of India and the officials of the education department must recognise Tamil as an eminent classical language (uyartaṉic cemmoḻi), and that Tamil scholars must proclaim this to the world. Even before him, the English polyglot scholar Ellis set out to introduce Tamil into the curriculum of the young Englishmen who came to India for government service, not merely as one of the modern languages but also as one of the classical languages.

The book recounts the Tamil service of scholars including Ilakkuvaṉār, who lived as professor, critic, translator, poet, orator, journalist, linguist and founder of institutions, and above all as a warrior in the struggle for the language, and who laboured hard for the growth of Tamil; and Taṉināyaka Aṭikaḷār, a many-sided personality: a world-renowned scholar of comparative literature, an educator in Sangam literature, a scholar of the Tolkāppiyam and the Tirukkuṟaḷ, editor of research journals, compiler of collections of essays in Tamil studies of high quality, a true friend of the Tamils abroad, a campaigner for the Tamil people, founder of Tamil research associations, and a champion of pure Tamil (taṉittamiḻ).

Through this book one can also learn of the many Tamil services of Tēvanēyap Pāvāṇar, who proclaimed tirelessly, with fitting evidence, that Tamil was the language spoken by the first human beings, that the Tamil race was the first human race to arise, that Kumari Kaṇṭam was the land where human beings first lived, and that Sanskrit language, literature and culture are deeply indebted to Tamil language, literature and culture. In this way the book discusses the contributions of fifteen elder scholars who were the first to raise their voices declaring that Tamil is a classical language.`,
  },

  'cat-78': {
    titleEn: 'Caṅkakāla Makkaṭ Peyark Kaḷañciyam',
    glossEn: 'A thesaurus of personal names of the Sangam age',
    descriptionEn: `The names of the Tamil people are all in harmony with nature. Every one of these nouns stands out as a kāraṇap peyar, a name given for a reason.

"Ellāc collum poruḷ kuṟittaṉavē" [Every word signifies a meaning] (Tol. Peyar. 1). "Moḻipporuṭ kāraṇam viḻippat tōṉṟā" [The reason behind a word's meaning does not always appear plainly] (Tol. Uri. 96).

These two sūtras establish the antiquity of Tamil. On that basis, the names of the Tamil people of the Sangam age likewise reveal the antiquity and the distinction of the Tamil language.

In this thesaurus the personal names of the Sangam age have been collected from the Sangam works. They include the names of everyone: kings, minor kings, chieftains of small territories, patrons (vaḷḷal), warriors, poets and common people. All the names of poets, kings and people found in the editions of Sangam literature are listed in alphabetical order, together with their variant readings.`,
  },

  'cat-79': {
    titleEn: 'Tamiḻnāṭṭil Camaṇam: Ki. Pi. Āṟām Nūṟṟāṇṭu Varai',
    glossEn: 'Jainism in Tamil Nadu: up to the sixth century CE',
    descriptionEn: `This book examines the spread of Jainism in Tamil Nadu, the cave-shelter inscriptions and stone beds, the Tamiḻi (Tamil-Brāhmī) inscriptions and Jainism, Jainism in literature, Jain arts, and the decline of Jainism. Through the inscriptions associated with the Jain stone beds, the book illustrates the growth of the Tamil language and the way the monks made use of the language.

The book makes clear that, just as the integration of the Jain monks' teachings into Tamil life can be known from the Eighteen Minor Works (Patiṉeṇ Kīḻkkaṇakku), it can also be known from the inscriptions associated with the Jain stone beds.

Drawing on the evidence of the inscriptions, the book describes the practices followed by the Jain monks who lived in the cave shelters: the fivefold division of land (aintiṇai) suited to the terrain of Tamil Nadu, and its character; the natural environment and its changes, and the good and harm those changes bring; foreseeing and announcing the changes on land caused by changes in the heavens; the diseases that afflict living beings; the use of the medicinal properties of plants; and adapting to the changes of the seasons and of nature, making use of their effects and guarding against them.`,
  },

  'cat-80': {
    titleEn: 'Oppil Tolkāppiyam',
    titleTa: 'ஒப்பில் தொல்காப்பியம்',
    glossEn: 'The incomparable Tolkāppiyam',
    descriptionEn: `The twenty-seven essays in this book establish, with evidence, that the Tolkāppiyam is not only the earliest in time and the most complete in scope among the grammars of the world's languages that have come down to us, but also without equal. Anyone who reads the book without prejudice for or against will see clearly that this is neither mere praise nor empty talk. The ideas set out in the twenty-seven chapters (iyal) of the Tolkāppiyam's three books, Eḻuttu (letters), Col (words) and Poruḷ (subject matter), are far superior, in extent and in quality, to the explanations found in the traditional grammars and linguistic works of Greek, Latin, Aryan, Hebrew and the modern languages of Western Europe. The principal aim of this book is that scholars and the younger generation in Tamil Nadu should know that the incomparable greatness of the Tolkāppiyam has repeatedly been obscured, in many ways, by the enemies of Tamil both within and without.`,
  },

  'cat-81': {
    titleEn: 'Cemmoḻit Tamiḻ Ilakkiya Ilakkaṇa Mēṟkōḷ Aṭaivu',
    descriptionEn: `It is only through the commentaries of the commentators and the citations in them that we, across the centuries, are able to learn, infer and delight in the grammatical wealth and literary beauty of Classical Tamil, a language built up and flourishing over thousands of years. Some works and poems have come down to us only through such citations in the commentaries. In this way the commentators, through their citations, have left many riches to Tamil as a gift. This great work by J. Araṅkarāj, Cemmoḻit Tamiḻ Ilakkiya Ilakkaṇa Mēṟkōḷ Aṭaivu ("An Index of Citations in Classical Tamil Literature and Grammar"), is published in order to open up many fields for research in Classical Tamil.`,
  },

  'cat-83': {
    titleEn: 'Cemmoḻit Tamiḻ Ilakkaṇak Kalaiccoṟ Kaḷañciyam: Eḻuttatikāram',
    glossEn: 'Thesaurus of Classical Tamil grammatical terms: Eḻuttatikāram',
    descriptionEn: THESAURUS,
  },

  'cat-84': {
    titleEn: 'Cemmoḻit Tamiḻ Ilakkaṇak Kalaiccoṟ Kaḷañciyam: Collatikāram',
    glossEn: 'Thesaurus of Classical Tamil grammatical terms: Collatikāram',
    descriptionEn: THESAURUS,
  },

  'cat-85': {
    titleEn: 'Cemmoḻit Tamiḻ Ilakkaṇak Kalaiccoṟ Kaḷañciyam: Poruḷatikāram',
    glossEn: 'Thesaurus of Classical Tamil grammatical terms: Poruḷatikāram',
    descriptionEn: THESAURUS,
  },

  'cat-86': {
    titleEn: 'Tamiḻar Pārampariya Nel Vakaic Collakarāti',
    descriptionEn: `Regional dialect words, social-dialect words and occupational words, which have long served as a treasure chest of the Tamil language, are on the verge of disappearing, and the need has now arisen to collect and preserve them. Such words explain the cultural features of the Tamil people, their history, their religious and social rituals, their beliefs and their occupational skills. It is therefore essential to gather them all together and proclaim to the world the richness and abundance of the Tamil language. In that spirit, the traditional paddy varieties of the Tamils have been compiled in this dictionary.`,
  },

  'cat-94': {
    titleEn: 'Uṭampiṉai Uṟuticeyyat Tirumūlar Kāṭṭum Vaḻikaḷ',
    titleTa: 'உடம்பினை உறுதிசெய்யத் திருமூலர் காட்டும் வழிகள்',
    glossEn: 'The ways Tirumūlar shows to make the body strong',
    descriptionEn: `Tamil medicine, practised from an antiquity whose origins cannot be traced, was created by the Siddhas (cittar), and so it is known as Siddha medicine. The Tirumantiram of Tirumūlar, who holds the foremost place of honour among the Siddhas, is regarded as the oldest of the Tamil medical works that have come down to us. Making clear that it is the duty of every human being to protect the body obtained through the rare gift of human birth, this book enables the reader to learn from the Tirumantiram how the life within the body may attain the divine state and be saved. Comparing the medicine of the early Tamils with modern medicine, and drawing on the conclusions of careful research, the author has written this book as an account of the ways Tirumūlar shows for making the body strong. For a world beset and troubled by ever new diseases, this book will be a help towards a life free of disease through the early Tamil Siddha medicine.`,
  },

  'cat-99': {
    glossEn: 'The Tolkāppiyam and Sangam literature',
    descriptionEn: `Studying how the rules of a grammar apply to the literature of a particular period is useful in many ways. In this way, by comparing the Tolkāppiyam, the grammar of the Middle Sangam (iṭaiccaṅkam) age, with the poems of Sangam literature, many new conclusions can be reached. Through this study one can see clearly set out the antiquity of the Tolkāppiyam, the grammatical rules of the Sangam age, the development of the language and the growth of its vocabulary. The book is an excellent resource for advancing research into the interval of time between Sangam literature and the Tolkāppiyam.

The book is a comparative study that matches Sangam literature against the Tolkāppiyam, beginning with its special preface (ciṟappuppāyiram) and continuing through its three divisions, Eḻuttu, Col and Poruḷ. Its line of research is distinctive: alongside the fit of the grammatical rules, it considers what perspective the statements and citations of the commentators on the Tolkāppiyam, Iḷampūraṇar, Nacciṉārkkiṉiyar, Teyvaccilaiyār, Cēṉāvaraiyar, Kallāṭaṉār, Pērāciriyar and others, brought to the comparison of the Tolkāppiyam with Sangam literature.

Notably, just as the book lists the words and rules of the Tolkāppiyam that are not used in Sangam literature, it also identifies and lists the changes in rules and the innovations that arose in the Sangam age after the time of Tolkāppiyar. Through this one can see the antiquity of both the Tolkāppiyam and Sangam literature reaching still further back, and the interval between the Tolkāppiyam and Sangam literature growing wider. This study is distinguished as a forerunner of many further studies.`,
  },

  'cat-100': {
    glossEn: 'Ancient Tamil classical literature and hero stones: society, politics, language',
    descriptionEn: `In Tamil Nadu, many hero stones (naṭukal) have been discovered in the regions of Ceṅkam, Dharmapuri and Tēṉkaṉikkōṭṭai. Most of the hero stones found here have been identified as belonging to the times of the kings who ruled these regions, Atiyamāṉ among them. History also records that hero stones were set up in Tamil Nadu in the times of the Cēra, Cōḻa and Pāṇṭiya kings. The records of the classical literature reveal evidence that the idea of the hero stone was prominent among the ancient Tamils.

The memorial stone set up in remembrance of the dead was also called vīrakkal, "the hero stone". The custom of erecting memorial stones was not peculiar to people of any particular language, race, culture or nation; it existed the world over. Although memorial stones were erected for all the dead, great honour was given only to the stones of those who died a hero's death, and it was such stones that the people revered and worshipped.

This study, Paṇṭaiya Tamiḻc Cevvilakkiyaṅkaḷum Naṭukaṟkaḷum, is built on all these historical backgrounds. Its subject is notably shaped by these research aims: a comparative study of hero-stone inscriptions with the ancient Tamil literary tradition, a study of the language of hero-stone inscriptions, and a comparison of ancient hero stones with later ones.`,
  },

  'cat-101': {
    glossEn: 'A dictionary of words from the Maṇimēkalai in living speech',
    descriptionEn: `"Āṟṟunark kaḷippōr aṟavilai pakarvōr

āṟṟā mākka ḷarumpaci kaḷaivōr

mēṟṟē yulakiṉ meynneṟi vāḻkkai

maṇṭiṇi ñālattu vāḻvōrk kellām uṇṭi koṭuttō ruyirkoṭut tōrē."

[Those who give to the able are merely selling virtue for a price; the true way of life in this world belongs to those who relieve the cruel hunger of the helpless. For all who live on this earth of packed soil, those who give food are those who give life.]

The true way of life, lived by relieving the cruel hunger of the helpless, is the highest life; those who give food are those who give life. Cāttaṉār teaches this great virtue of curing the disease of hunger through the Maṇimēkalai. For humans and gods alike, the virtue that stands highest is the curing of the disease of hunger alone. The Maṇimēkalai, renowned in the literary world next only to the Cilappatikāram, is one of the Five Great Epics. Words found in this epic are still in use today as regional dialect words. This dictionary was created to bring out the antiquity and richness of Tamil, and so that the words of everyday speech may not be lost.`,
  },

  'cat-102': {
    glossEn: 'Maritime trade and cultural exchange in Sangam literature',
    descriptionEn: `The maritime trade of the ancient Tamils, and the sway they held over the seas, can be learned from early Tamil literary and grammatical works and from the historical notes and travel accounts written by foreigners. This book is built on these primary sources. From it one can learn of the trade relations, and the linguistic and cultural relations, of the Tamils with the peoples that history names as their trading partners: the Yavaṉar, comprising the Greeks, Romans, Arabs, Phoenicians, Chaldeans, Sumerians and Egyptians; the peoples of the eastern lands, such as the Chinese, the people of Kaṭāram, the people of Cāvakam (Java), the Japanese and the Balinese; and the peoples of the north, such as the Āriyar, Vaṭukar, Mōriyar (Mauryas), Sātavāhanas and Kōcar. The trading journeys of the early Tamils were made both by land and by sea, but it was the sea voyages that brought great wealth to the Tamil land. The book is of great use for learning rare facts such as that the Tamil people, living amid abundant wealth, had no wish to migrate.`,
  },

  'cat-104': {
    titleEn: 'Caṅka Kālak Kaṭaṟkaraiyōrak Kuṭiyiruppukaḷum Tuṟaimukaṅkaḷum',
    subtitleEn: 'Coastal settlements and harbours of the Sangam age: from Rāmēsvaram to Pūmpukār',
    descriptionEn: `Apart from its introduction and conclusion, this book, titled Caṅka Kālak Kaṭaṟkaraiyōrak Kuṭiyiruppukaḷum Tuṟaimukaṅkaḷum (Irāmēsvaram Mutal Pūmpukār Varai), discusses the trade of the Tamil land in the Sangam age, gives an overview of the harbours of the Sangam age, covers the coast from Rāmēsvaram to Pūmpukār, and describes the excavated harbours and trading towns. The book is a treasury of information on the trading towns of Aḻakaṉkuḷam, Mantirippaṭṭaṉam, Nākappaṭṭiṉam and Pūmpukār (Kāvērippūmpaṭṭiṉam). The research data obtained from the fieldwork carried out from Rāmēsvaram to Pūmpukār are also given as appendices. These appendices, a gazetteer of the locations of harbours and coastal villages, maps and drawings, enrich the book. There is no doubt that it will serve as a hand-lamp for anyone who wishes to know about the many Tamil harbours and towns that flourished 2,500 years ago.`,
  },

  'cat-105': {
    titleEn: 'Caṅka Kālak Kaṭaṟkaraiyōrak Kuṭiyiruppukaḷum Tuṟaimukaṅkaḷum',
    subtitleEn: 'Coastal settlements and harbours of the Sangam age: from Kanniyakumari to Rāmēsvaram',
    descriptionEn: `Apart from its introduction and conclusion, this book, titled Caṅka Kālak Kaṭaṟkaraiyōrak Kuṭiyiruppukaḷum Tuṟaimukaṅkaḷum (Kaṉṉiyākumari Mutal Irāmēsvaram Varai), is arranged under these headings: trade in the Sangam age; the harbours of the Sangam age; an overview of "Argeru", mentioned by foreign writers; and the Kanniyakumari–Rāmēsvaram fieldwork and its findings. The research data obtained from the fieldwork carried out from Kanniyakumari to Rāmēsvaram are given as appendices. The Sangam-age harbours mentioned in the classical literature, the location of "Argeru", the villages where fieldwork was carried out with notes on their locations, maps of those villages, and photographs from the fieldwork enrich the book. It will be of great value to researchers who wish to learn about the trade, sea routes and harbours of the early Tamils.`,
  },

  'cat-106': {
    glossEn: 'Dramatic elements and visual language in Kalittokai',
    descriptionEn: `The akam tradition of Sangam literature is built on kūṟṟu, utterances assigned to speakers: the words of the hero (talaivaṉ), the heroine (talaivi), her friend (tōḻi), the foster-mother (cevili), the mother (naṟṟāy), the hero's companion (pāṅkaṉ), the bard (pāṇaṉ) and onlookers (kaṇṭōr). These utterances have a dramatic character, ranging from the one-act play to plays of many acts, and it is said that the very word kūṟṟu became kūttu, the name of the dramatic tradition. The akam poems of Sangam literature may be cited as evidence that the earliest dramatic tradition of Tamil was based on the kūṟṟu. This book is of great use for understanding such ideas and for researching the ancient dramatic tradition. In it one can see the dramatic distinction of Kalittokai: akam poems composed in the kali metre, renowned for its leaping rhythm (tuḷḷalōcai), rich in folk elements and expressive of drama, whose arrangement of utterances lets several speakers perform within a single poem. Through this book one can learn of the dramatic manner and the scenes in such poems of Kalittokai. Because it compares the course of Tamil drama with Greek and Sanskrit drama, the book is a great help for understanding the ancient dramatic tradition well.`,
  },

  'cat-107': {
    titleEn: 'Viḷavaṅkōṭu Vaṭṭāra Vaḻakkukaḷil Cevvilakkiya Moḻik Kūṟukaḷ',
    glossEn: 'Elements of classical literary language in the dialects of Vilavancode',
    descriptionEn: `Vilavancode taluk is one of the six taluks of Kanniyakumari district in Tamil Nadu. Its headquarters is Vilavancode.

"Māyōṉ mēya kāṭuṟai ulakamum

cēyōṉ mēya maivarai ulakamum

vēntaṉ mēya tīmpuṉal ulakamum

varuṇaṉ mēya perumaṇal ulakamum

mullai kuṟiñci marutam neytal eṉac

colliya muṟaiyāl collavum paṭumē"

[The forest world beloved of Māyōṉ, the world of dark mountains beloved of Cēyōṉ, the world of sweet waters beloved of Vēntaṉ, and the world of wide sands beloved of Varuṇaṉ: these may also be named, in the order stated, mullai, kuṟiñci, marutam and neytal.]

In keeping with this sūtra of the Tolkāppiyam, the region is surrounded by all four kinds of land and presents a scene of natural beauty. On examining the speech of the people of this region, most of the words turn out to be words of Sangam literature. It is the duty of the Tamils to protect these words so that they are not lost through the advance of modern life. The book shows that the cultural features of this region closely match those of the Sangam age.`,
  },

  'cat-108': {
    titleEn: 'Caṅka Ilakkiya Uraikaḷil Ilakkaṇak Kuṟippukaḷ',
    titleTa: 'சங்க இலக்கிய உரைகளில் இலக்கணக் குறிப்புகள்',
    glossEn: 'Grammatical notes in the commentaries on Sangam texts',
    descriptionEn: `Throughout the long expanse of Tamil literature, fine commentaries have appeared in every age. But the commentaries of the old commentators on the ancient Sangam literature, especially those of Parimēlaḻakar and Nacciṉārkkiṉiyar, reveal their grammatical power and skill along with their learning in many fields. This book encompasses that old grammatical wealth and grammatical thought. It gathers the grammatical notes of the old commentators on Sangam literature, and it stands as a forerunner for similar efforts to gather the grammatical notes in the commentaries on later literature.`,
  },

  'cat-109': {
    titleEn: 'Cevviyal Nūlkaḷil Aḷavaikaḷ',
    titleTa: 'செவ்வியல் நூல்களில் அளவைகள்',
    glossEn: 'Measures in the classical texts',
    descriptionEn: `This book identifies, explains together and examines the measures of counting (eṇṇal), capacity (mukattal), weight (niṟuttal), length (nīṭṭal) and time found in the Tamil classical texts. Measures of counting with large numbers such as veḷḷam, āmpal, neytal and kuvaḷai show that the Tamils excelled, with a character all their own, in mathematical science. A distinctive feature of the book is that it records, from forty-one classical texts including the Tolkāppiyam, the cultural practice, arising from everyday life, of taking a number and adding to it, dividing it and multiplying it. It demonstrates that the knowledge of the Tamils, who from the Sangam age onwards gradually worked out through experience, in their own circumstances, quantities for each of these kinds of measure, was a pioneering achievement for the world. For example, the book explains, by comparison with the language of the balance (tulākkōl), a measure of weight, that a ruling king must act even-handedly towards his people. Cevviyal Nūlkaḷil Aḷavaikaḷ also stands as a document that clarifies how the Tamils, in their agricultural traditions, used measures of capacity such as kalam, tūṇi, patakku, nāḻi, uri, uḻakku, ampaṇam, paṉai and vaṭṭil to measure grains and produce.

Mantiram teyvam maruntē nimittam tantiram iṭaṉē kālam karuviyeṉṟu eṭṭuṭa ṉaṉṟē iḻukkaṭai marapiṟ kaṭṭuṇ mākkaḷ tuṇaiyeṉat tirivatu (Cilampu, Kolaikkaḷakkātai, 166–169)

[Spells, deities, drugs, omens, stratagems, place, time and tools: these eight are the aids with which thieves, people of base ways, go about.]

the counting measure eight, and

Koṭuppatūum tuyppatūum illārkku aṭukkiya

kōṭiuṇ ṭāyiṉum il. (Kuṟaḷ 1005)

[For those who neither give nor enjoy, even heaped-up crores amount to nothing.]

the counting measure kōṭi (ten million): the book presents these as teachings of virtue (aṟam) for the human society that lives in this world.`,
  },

  'cat-110': {
    titleEn: 'Pattuppāṭṭil Icai',
    titleTa: 'பத்துப்பாட்டில் இசை',
    glossEn: 'Music in the Pattuppāṭṭu',
    descriptionEn: `The ancient Tamils excelled in musical learning, as the information about music given in the Pattuppāṭṭu (the Ten Idylls) shows well. In the Sangam age, musicians combined deep learning, accomplished knowledge in many fields and refined musical art. The references to music in the Pattuppāṭṭu bear witness that they lived with lasting fame and great eloquence, and it is worth knowing that they were pioneers in the development of Tamil music. Composing many paṇ (melodic modes) with a feeling for the flavour of each, singing them with the voice and playing them on instruments with refinements such as icaikkaraṇam and icai eḻāl, and bringing together every quality proper to music, pitch (curuti), rhythm (tāḷam) and the times at which each paṇ should be sung, they displayed their musical power and learning in the concert halls. The book documents these references to music, and their finer points, found in the Pattuppāṭṭu.`,
  },

  'cat-111': {
    titleEn: 'Tolkāppiyac Ceyti',
    titleTa: 'தொல்காப்பியச் செய்தி',
    glossEn: 'The message of the Tolkāppiyam',
    descriptionEn: `Many have studied the excellence of the Tolkāppiyam in detail in every age. Professor Cāmi. Tiyākarācaṉ has studied it in a way that differs from theirs. He states that the Tolkāppiyam is seven thousand years old, and his use of the pāyiram (preface) for this purpose is noteworthy. He calls it an incomparable work whose three divisions, Eḻuttu, Col and Poruḷ, express not only Tolkāppiyar's command of the language but also the way of life of the Tamils. With fitting evidence he carries the excellence and greatness of the Tolkāppiyam to the next generation. The book gathers the subjects of the Tolkāppiyam and presents them simply, so that everyone can understand them. It is noteworthy that the introductions to the books (atikāram) are written following the old commentators. It is also noteworthy that, where he examines the interpolations in the Tolkāppiyam, he says: "To discover the truth of something ancient, internal evidence rather than external evidence must be given first place."`,
  },

  'cat-112': {
    titleEn: 'The Grammatical Texts of South Indian Languages',
    descriptionEn: `This book, Teṉṉintiya Moḻikaḷiṉ Ilakkaṇa Nūlkaḷ, comprises these themes: history and research; the formation of meta-concepts; theorisation and grammatical theory; the first grammars, the Tolkāppiyam, the Āndhra Śabdacintāmaṇi (11th century CE), the Kavirājamārgam (9th century CE) and the Līlātilakam (19th century CE); and comparative grammar: the need for a rereading. Its principal aims are to set out the importance of grammatical research and to introduce the first grammars of the South Indian languages.`,
  },

  'cat-113': {
    glossEn: 'Sangam literature in the traditions of the bards (pāṇar) of Kerala and Tamil Nadu',
    descriptionEn: `Not only in the Tamil land but in every part of the world, it is the bards (pāṇar) who appear as the first singers of a language. Without knowing it, they sowed the seeds of the growth of muttamiḻ, the threefold Tamil of literature (iyal), music (icai) and drama (nāṭakam). They are the patriarchs of the Tamil intellectual heritage. They carried news of events in one part of the land to others; they sang the praises of kings; they did long ago the work of communication that today's media do. Taking the arts as their hereditary and family occupation, they wandered from land to land with their kin, and turned the people's village assemblies (maṉṟam) into assemblies of song. Though there were many divisions among them, the perumpāṇar, ciṟupāṇar, yāḻppāṇar and maṇṭaippāṇar, song was the breath of their life. From the young bards who carried the instruments onwards, every member of the family was bound up with music. Although the companies of singers included many groups, it can be seen that the bards were foremost among them and indispensable to a warrior society. Though the pāṇar live in Kerala today as settled communities, some of their rituals and customs remain a continuation of the Sangam bards. As far as Kerala society is concerned, if its Sanskrit superstructure is set aside, the fragrance of the culture of the earliest Tamils can be sensed. Folklorists of Kerala point out that the akam and puṟam principles, the most important division of Tamil literature, have made a notable contribution to the nomadic drama of Kerala.`,
  },

  'cat-135': {
    titleEn: 'Paḻantamiḻ Ilakkiyaṅkaḷil Ūrtikaḷum Uppum Mīṉkaḷum',
    glossEn: 'Vehicles, salt and fish in early Tamil literature',
    descriptionEn: `This book provides evidence that the early Tamils stood higher in the development of civilisation than the Greeks and Romans. Just as cars hold a special place in the civilised social life of today, vehicles held a special place in the civilised life of ancient times; they played a great part in marking a person's standing and social influence. The book explains the use and influence of such vehicles in the Sangam age. Salt and fish held a special place in the food culture and the trade of the early Tamils. The book also examines how the salt trade was carried on, within the life of the tiṇai landscapes, by the ancient community called the Umaṇar, and how the fish trade and food practices of the neytal (coastal) way of life were distinguished within its cultural structure.`,
  },

  'cat-136': {
    titleEn: 'Cilappatikārattil Āṭal Araṅkēṟṟa Nuṭpaṅkaḷ',
    glossEn: 'The art of the dance debut (araṅkēṟṟam) in the Cilappatikāram',
    descriptionEn: `Whereas the other cantos (kātai) of the Cilappatikāram stand as literature, this book singles out the Araṅkēṟṟu Kātai alone as a treatise on the grammar of dance and music, and expounds it in a way that invites the reader in. Noteworthy is its explanation that Iḷaṅkōvaṭikaḷ, through Mātavi, conveys the dance debut that a dancer ought to know. The book establishes, through the author of the Cilappatikāram himself, that the Araṅkēṟṟu Kātai is finely constructed as a section containing the grammar of dance. The study extends over ten headings, from the qualifications of the dancer (kūttiyatu amaiti) to the manner of entering the stage and dancing. The most important part of the book is the account of the stage (araṅku amaiti) given in the Cilappatikāram. Its explanations of the choice of soil, the choice of site, the measuring rod, the proportions of the stage, its construction, the fine lamps set on the stage, the stage curtains (eḻiṉi), and the stage of rare craftsmanship laid out as a feast for the eye are matters not found in any other study. The seventy-two (72) observations the author gives in the conclusion are not only noteworthy but also open the way for further research.`,
  },
}
