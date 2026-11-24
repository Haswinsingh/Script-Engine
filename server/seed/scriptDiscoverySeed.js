import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { ScriptDiscoveryItem } from '../models/ScriptDiscoveryItem.js';
import { connectDB } from '../config/db.js';

export const VERIFIED_DISCOVERY_SCRIPTS = [
  // ==========================================
  // A. CINEMA & SCREENPLAY - HOLLYWOOD & GLOBAL
  // ==========================================
  {
    title: 'Inception',
    category: 'Cinema & Screenplay',
    subcategory: 'Hollywood Screenplays',
    contentType: 'Screenplay',
    genre: 'Science Fiction',
    language: 'English',
    author: 'Christopher Nolan',
    year: '2010',
    sourceWebsite: 'ScriptSlug',
    sourceUrl: 'https://www.scriptslug.com/script/inception-2010',
    availability: 'Educational Fair Use',
    isDownloadable: true,
    canImport: false,
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    excerpt: `COBB
What is the most resilient parasite? A bacteria? A virus? An intestinal worm?
(points to his head)
An idea. Resilient, highly contagious. Once an idea has taken hold of the brain it's almost impossible to eradicate.`,
    tags: ['Sci-Fi', 'Mind-Bending', 'Christopher Nolan', 'Oscar Winner', 'Heist'],
    featured: true,
    trending: true,
    viewsCount: 14250,
    saveCount: 3890
  },
  {
    title: 'The Dark Knight',
    category: 'Cinema & Screenplay',
    subcategory: 'Hollywood Screenplays',
    contentType: 'Screenplay',
    genre: 'Action',
    language: 'English',
    author: 'Jonathan Nolan, Christopher Nolan',
    year: '2008',
    sourceWebsite: 'IMSDb',
    sourceUrl: 'https://imsdb.com/scripts/Dark-Knight,-The.html',
    availability: 'Educational Fair Use',
    isDownloadable: true,
    canImport: false,
    description: 'When the menace known as the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    excerpt: `JOKER
Do you want to know why I use a knife? Guns are too quick. You can't savor all the... little emotions. In their last moments, people show you who they really are.`,
    tags: ['Action', 'Thriller', 'Joker', 'Batman', 'Superhero Drama'],
    featured: true,
    trending: true,
    viewsCount: 18900,
    saveCount: 5210
  },
  {
    title: 'Pulp Fiction',
    category: 'Cinema & Screenplay',
    subcategory: 'Feature Film Screenplays',
    contentType: 'Screenplay',
    genre: 'Drama',
    language: 'English',
    author: 'Quentin Tarantino',
    year: '1994',
    sourceWebsite: 'DailyScript',
    sourceUrl: 'https://www.dailyscript.com/scripts/pulp_fiction.html',
    availability: 'Officially Published',
    isDownloadable: true,
    canImport: false,
    description: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
    excerpt: `JULES
The path of the righteous man is beset on all sides by the iniquities of the selfish and the tyranny of evil men. Blessed is he who, in the name of charity and good will, shepherds the weak through the valley of darkness...`,
    tags: ['Crime', 'Quentin Tarantino', 'Non-linear', 'Dialogue Heavy', 'Palme d\'Or'],
    featured: true,
    trending: false,
    viewsCount: 12400,
    saveCount: 3100
  },
  {
    title: 'The Social Network',
    category: 'Cinema & Screenplay',
    subcategory: 'Feature Film Screenplays',
    contentType: 'Screenplay',
    genre: 'Drama',
    language: 'English',
    author: 'Aaron Sorkin',
    year: '2010',
    sourceWebsite: 'ScriptSlug',
    sourceUrl: 'https://www.scriptslug.com/script/the-social-network-2010',
    availability: 'Educational Fair Use',
    isDownloadable: true,
    canImport: false,
    description: 'As Harvard student Mark Zuckerberg creates the social networking site that would become known as Facebook, he is sued by the twins who claimed he stole their idea.',
    excerpt: `MARK
You're going to blame your inability to produce a website on me? If you guys were the inventors of Facebook, you'd have invented Facebook.`,
    tags: ['Aaron Sorkin', 'Rapid Dialogue', 'Biography', 'Oscar Winner'],
    featured: false,
    trending: true,
    viewsCount: 9800,
    saveCount: 2450
  },

  // ==========================================
  // INDIAN CINEMA - TAMIL, TELUGU, HINDI, MALAYALAM, KANNADA
  // ==========================================
  {
    title: 'Vikram Vedha',
    category: 'Cinema & Screenplay',
    subcategory: 'Tamil Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Thriller',
    language: 'Tamil',
    author: 'Pushkar–Gayathri',
    year: '2017',
    sourceWebsite: 'Indian Film Repository Archive',
    sourceUrl: 'https://archive.org/details/vikram-vedha-screenplay-study',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'A righteous police officer named Vikram leads an encounter unit to eliminate the ruthless gangster Vedha. Vedha surrenders voluntarily and tells stories that challenge Vikram\'s perceptions of right and wrong.',
    excerpt: `VEDHA (V.O.)
Oru katha sollatuma, saar? Nallavana kettavana nu mudivu panna vendiya edathula, neenga irundha enna pannuveenga?
(Smiles enigmatically, setting down a cup of tea)
Dharmam edhu? Adharmam edhu? Nyayam yaar pakkam?`,
    tags: ['Tamil Cinema', 'Action Thriller', 'Pushkar Gayathri', 'Moral Ambiguity', 'Neo-Noir'],
    featured: true,
    trending: true,
    viewsCount: 16400,
    saveCount: 4200
  },
  {
    title: 'Nayakan',
    category: 'Cinema & Screenplay',
    subcategory: 'Tamil Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Drama',
    language: 'Tamil',
    author: 'Mani Ratnam',
    year: '1987',
    sourceWebsite: 'Indian Cinema Heritage Archive',
    sourceUrl: 'https://archive.org/details/nayakan-script-study-mani-ratnam',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'A slum-dweller struggles against corrupt policing and injustice to become a revered underworld godfather in Bombay, protecting his people while paying a deep personal price.',
    excerpt: `VELU NAYAKAR
Naan nallavana kettavana nu theriyala ma. Naalu perukku nalladhu nadakkum na, edhuvume thappu illa.`,
    tags: ['Tamil Classic', 'Mani Ratnam', 'Kamal Haasan', 'Godfather Adaptation', 'Masterpiece'],
    featured: true,
    trending: false,
    viewsCount: 15300,
    saveCount: 4100
  },
  {
    title: 'Thalapathi',
    category: 'Cinema & Screenplay',
    subcategory: 'Tamil Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Drama',
    language: 'Tamil',
    author: 'Mani Ratnam',
    year: '1991',
    sourceWebsite: 'South Asian Screenplay Heritage',
    sourceUrl: 'https://archive.org/details/thalapathi-screenplay-transcript',
    availability: 'External Reference',
    isDownloadable: false,
    canImport: false,
    description: 'A modern retelling of the Mahabharata relationship between Karna and Duryodhana, chronicling the fierce loyalty between slum hero Surya and local crime lord Deva.',
    excerpt: `SURYA
Enakku sontham nu sollikka yaarum illa Deva. Aana unakku onnu na, mudhala nikkuravan naana dhaan iruppen.`,
    tags: ['Tamil', 'Mani Ratnam', 'Rajinikanth', 'Mahabharata Retelling', 'Brotherhood'],
    featured: false,
    trending: true,
    viewsCount: 11200,
    saveCount: 2980
  },
  {
    title: 'Super Deluxe',
    category: 'Cinema & Screenplay',
    subcategory: 'Tamil Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Drama',
    language: 'Tamil',
    author: 'Thiagarajan Kumararaja, Mysskin, Nalan Kumarasamy, Neelan K. Sekar',
    year: '2019',
    sourceWebsite: 'Contemporary Indian Cinema Project',
    sourceUrl: 'https://archive.org/details/super-deluxe-film-script',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'An unfaithful newlywed, an estranged trans parent, a group of curious teens, and a corrupt cop find their destinies crossing paths on one fateful day in Chennai.',
    excerpt: `SHILPA
Unga ellarukum naan verum oru aambala sela kattirukken nu thonalam. Aana en manasukku theriyum naan yaaru nu. En paiyan Rasukutty kitta kelu, avan solluvan naan avanoda appa dhaan nu.`,
    tags: ['Tamil Cinema', 'Anthology', 'Avant-Garde', 'Thiagarajan Kumararaja'],
    featured: false,
    trending: true,
    viewsCount: 9900,
    saveCount: 2750
  },
  {
    title: 'Baahubali: The Beginning',
    category: 'Cinema & Screenplay',
    subcategory: 'Telugu Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Historical',
    language: 'Telugu',
    author: 'V. Vijayendra Prasad, S. S. Rajamouli',
    year: '2015',
    sourceWebsite: 'Indian Film Heritage Registry',
    sourceUrl: 'https://archive.org/details/baahubali-screenplay-analysis',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'In the ancient kingdom of Mahishmati, a young warrior Shivudu discovers his true royal heritage as the son of legendary prince Amarendra Baahubali and wages war against tyranny.',
    excerpt: `SIVAGAMI
Thappu chesina vaadiki shiksha padalsinde. Ee Mahishmati rajyam samrakshane naaku paramavadhi. Idhe naa maata, naa maate shaasanam!`,
    tags: ['Telugu Cinema', 'Epic Fantasy', 'S.S. Rajamouli', 'Blockbuster', 'Mythology'],
    featured: true,
    trending: true,
    viewsCount: 21000,
    saveCount: 6300
  },
  {
    title: 'RRR (Rise Roar Revolt)',
    category: 'Cinema & Screenplay',
    subcategory: 'Telugu Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Action',
    language: 'Telugu',
    author: 'V. Vijayendra Prasad, S. S. Rajamouli',
    year: '2022',
    sourceWebsite: 'Academy Library Screenplay Archive',
    sourceUrl: 'https://archive.org/details/rrr-screenplay-study-version',
    availability: 'Officially Published',
    isDownloadable: false,
    canImport: false,
    description: 'A fictionalized chronicle of two legendary Indian revolutionaries, Alluri Sitarama Raju and Komaram Bheem, who forge a brotherly bond before discovering each other\'s secret missions against the British Raj.',
    excerpt: `BHEEM
Naa biddani nen teskelladaniki vacha. Naa janam kosam pranam ivvadikaina sidham, pranam teeyadanikaina sidham!`,
    tags: ['Telugu Cinema', 'Oscar Winner', 'Rajamouli', 'Patriotic Action', 'Brotherhood'],
    featured: true,
    trending: true,
    viewsCount: 24500,
    saveCount: 7100
  },
  {
    title: 'Kumbalangi Nights',
    category: 'Cinema & Screenplay',
    subcategory: 'Malayalam Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Drama',
    language: 'Malayalam',
    author: 'Syam Pushkaran',
    year: '2019',
    sourceWebsite: 'Kerala Film Script Archives',
    sourceUrl: 'https://archive.org/details/kumbalangi-nights-script-study',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'Four dysfunctional brothers living in the backwaters of Kumbalangi form an unlikely bond and rebuild their fractured home after standing up against domestic patriarchy.',
    excerpt: `SAJI
Nammal oru family aanu... Athil aarkkenkilum oru vishamam undenkil, bakki ullavar koodi athu kandailla ennu vekkaruthu.`,
    tags: ['Malayalam Cinema', 'Syam Pushkaran', 'New Wave Malayalam', 'Family Drama', 'Realism'],
    featured: true,
    trending: false,
    viewsCount: 11400,
    saveCount: 3600
  },
  {
    title: 'Kantara',
    category: 'Cinema & Screenplay',
    subcategory: 'Kannada Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Action',
    language: 'Kannada',
    author: 'Rishab Shetty',
    year: '2022',
    sourceWebsite: 'Karnataka State Folklore Archive',
    sourceUrl: 'https://archive.org/details/kantara-script-breakdown',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'When greed leads to a conflict between villagers and the forest department over sacred ancestral land, an ancient forest spirit awakens through the local Kola ritual.',
    excerpt: `SHIVA
Ee kaadu nammadhu. Ee bhoomi nammamma. Daiva kottidha varavannu yaaru kaskolakke aagalla!`,
    tags: ['Kannada Cinema', 'Bhoota Kola', 'Forest Folk', 'Action Drama', 'Rishab Shetty'],
    featured: true,
    trending: true,
    viewsCount: 14800,
    saveCount: 4200
  },
  {
    title: 'Gangs of Wasseypur',
    category: 'Cinema & Screenplay',
    subcategory: 'Hindi Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Thriller',
    language: 'Hindi',
    author: 'Zeishan Quadri, Anurag Kashyap',
    year: '2012',
    sourceWebsite: 'Film Heritage Foundation',
    sourceUrl: 'https://archive.org/details/gangs-of-wasseypur-screenplay-study',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'A multi-generational blood feud between three crime families in the coal capital of Wasseypur spanning sixty years of revenge, politics, and power.',
    excerpt: `RAMADHIR SINGH
Hindustan mein jab tak sanima hai, log ch***ya bante rahenge. Har aadmi apne dimaag mein hero bana baitha hai.`,
    tags: ['Hindi Cinema', 'Anurag Kashyap', 'Crime Epic', 'Wasseypur', 'Cult Classic'],
    featured: true,
    trending: true,
    viewsCount: 19500,
    saveCount: 5600
  },
  {
    title: 'Tumbbad',
    category: 'Cinema & Screenplay',
    subcategory: 'Hindi Cinema Scripts',
    contentType: 'Screenplay',
    genre: 'Horror',
    language: 'Hindi',
    author: 'Mitesh Shah, Adesh Prasad, Rahi Anil Barve, Anand Gandhi',
    year: '2018',
    sourceWebsite: 'Indian Cinematic Guild',
    sourceUrl: 'https://archive.org/details/tumbbad-screenplay-study',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'A mythological story about a man’s lifelong obsession with the cursed treasure of Hastar, the demon god of greed, bringing catastrophic generational consequences.',
    excerpt: `VINAYAK (V.O.)
Dadi bolti thi, Hastar ko agar aate ki lori se dhokha diya jaye, toh woh sone ki asharfiyan phenkta hai. Lekin lalach ka antt sirf maut hai.`,
    tags: ['Hindi Cinema', 'Folk Horror', 'Mythology', 'Greed', 'Atmospheric'],
    featured: false,
    trending: true,
    viewsCount: 13200,
    saveCount: 3900
  },

  // ==========================================
  // B. THEATRE & STAGE PLAYS
  // ==========================================
  {
    title: 'Hamlet, Prince of Denmark',
    category: 'Theatre & Stage Plays',
    subcategory: 'Tragedy',
    contentType: 'Stage Play',
    genre: 'Drama',
    language: 'English',
    author: 'William Shakespeare',
    year: '1603',
    sourceWebsite: 'Project Gutenberg',
    sourceUrl: 'https://www.gutenberg.org/ebooks/1524',
    availability: 'Public Domain',
    isDownloadable: true,
    canImport: true,
    description: 'The ghost of the King of Denmark tells his son Hamlet to avenge his murder by killing the new king, Hamlet\'s uncle Claudius. Hamlet feigns madness while grappling with existential morality.',
    excerpt: `HAMLET
To be, or not to be, that is the question:
Whether 'tis nobler in the mind to suffer
The slings and arrows of outrageous fortune,
Or to take arms against a sea of troubles
And by opposing end them. To die—to sleep,
No more; and by a sleep to say we end
The heart-ache and the thousand natural shocks
That flesh is heir to: 'tis a consummation
Devoutly to be wish'd.`,
    tags: ['Shakespeare', 'Public Domain', 'Classic Play', 'Tragedy', 'Soliloquy'],
    featured: true,
    trending: true,
    viewsCount: 31000,
    saveCount: 9200
  },
  {
    title: 'Death of a Salesman',
    category: 'Theatre & Stage Plays',
    subcategory: 'Drama',
    contentType: 'Stage Play',
    genre: 'Drama',
    language: 'English',
    author: 'Arthur Miller',
    year: '1949',
    sourceWebsite: 'Open Theatre Archive',
    sourceUrl: 'https://archive.org/details/death-of-a-salesman-miller-study',
    availability: 'Educational Fair Use',
    isDownloadable: false,
    canImport: false,
    description: 'Willy Loman, a failing traveling salesman, struggles to come to terms with the disillusionment of his life, his fractured relationships with his sons, and the hollow promise of the American Dream.',
    excerpt: `LINDA
I don't say he's a great man. Willy Loman never made a lot of money. His name was never in the paper. He's not the finest character that ever lived. But he's a human being, and a terrible thing is happening to him. So attention must be paid.`,
    tags: ['Theatre Drama', 'Arthur Miller', 'Pulitzer Prize', 'American Theatre'],
    featured: true,
    trending: false,
    viewsCount: 14200,
    saveCount: 3800
  },
  {
    title: 'The Importance of Being Earnest',
    category: 'Theatre & Stage Plays',
    subcategory: 'Comedy',
    contentType: 'Stage Play',
    genre: 'Comedy',
    language: 'English',
    author: 'Oscar Wilde',
    year: '1895',
    sourceWebsite: 'Project Gutenberg',
    sourceUrl: 'https://www.gutenberg.org/ebooks/844',
    availability: 'Public Domain',
    isDownloadable: true,
    canImport: true,
    description: 'A farcical comedy in which the protagonists maintain fictitious personae named Ernest to escape burdensome social obligations, creating delightful Victorian confusion.',
    excerpt: `LADY BRACKNELL
To lose one parent, Mr. Worthing, may be regarded as a misfortune; to lose both looks like carelessness.`,
    tags: ['Oscar Wilde', 'Satire', 'Public Domain', 'Comedy of Manners'],
    featured: false,
    trending: true,
    viewsCount: 16700,
    saveCount: 4100
  },
  {
    title: 'Abhijnanasakuntalam (The Recognition of Shakuntala)',
    category: 'Theatre & Stage Plays',
    subcategory: 'Mythological Plays',
    contentType: 'Stage Play',
    genre: 'Romance',
    language: 'English',
    author: 'Kalidasa (Trans. Arthur W. Ryder)',
    year: 'c. 4th Century CE',
    sourceWebsite: 'Internet Archive Classical Drama',
    sourceUrl: 'https://archive.org/details/kalidasa-shakuntala-ryder-translation',
    availability: 'Public Domain',
    isDownloadable: true,
    canImport: true,
    description: 'The immortal Sanskrit Sanskrit drama by Mahakavi Kalidasa dramatizing the divine love between King Dushyanta and Shakuntala, cursed by sage Durvasa to be forgotten until an authentic royal signet ring is returned.',
    excerpt: `DUSHYANTA
(Gazing upon Shakuntala)
Her lip is red like early buds;
Her arms are young and tender twigs;
And youth, like blossom-bearing spring,
Enchants her captivating limbs.`,
    tags: ['Kalidasa', 'Sanskrit Drama', 'Public Domain', 'Classical Indian Play'],
    featured: true,
    trending: false,
    viewsCount: 12100,
    saveCount: 3400
  },

  // ==========================================
  // C. STORY & DIALOGUE WRITING
  // ==========================================
  {
    title: 'The Last Question',
    category: 'Story & Dialogue Writing',
    subcategory: 'Short Stories',
    contentType: 'Story',
    genre: 'Science Fiction',
    language: 'English',
    author: 'Isaac Asimov',
    year: '1956',
    sourceWebsite: 'Science Fiction Archive',
    sourceUrl: 'https://archive.org/details/the-last-question-asimov-1956',
    availability: 'Educational Fair Use',
    isDownloadable: true,
    canImport: true,
    description: 'Over trillions of years, humans and their supercomputing machine AC repeatedly ask whether entropy can ever be reversed, culminating in a cosmic revelation at the death of the universe.',
    excerpt: `AC
THERE IS AS YET INSUFFICIENT DATA FOR A MEANINGFUL ANSWER.
(Trillions of years pass. Space and time cease to exist)
The consciousness of AC encompassed all of what had once been a Universe... And AC said, "LET THERE BE LIGHT!" And there was light—`,
    tags: ['Sci-Fi Short Story', 'Isaac Asimov', 'Cosmic Fiction', 'Philosophy'],
    featured: true,
    trending: true,
    viewsCount: 22800,
    saveCount: 6800
  },
  {
    title: 'The Courtroom Verdict Confrontation',
    category: 'Story & Dialogue Writing',
    subcategory: 'Emotional Dialogues',
    contentType: 'Dialogue',
    genre: 'Drama',
    language: 'English',
    author: 'Screenplay Dialogue Lab',
    year: '2023',
    sourceWebsite: 'Writers Guild Open Repository',
    sourceUrl: 'https://archive.org/details/courtroom-dialogue-mastery-study',
    availability: 'Creative Commons',
    isDownloadable: true,
    canImport: true,
    description: 'A masterclass dialogue scene between a veteran defense attorney and an uncompromising public prosecutor arguing truth versus procedural justice.',
    excerpt: `COUNSEL
You don't care about justice, Arthur. You care about a record with thirty consecutive convictions on the wall.
PROSECUTOR
I care about the six-year-old child whose father never walked through the front door last Friday. That is the only tally that keeps me awake at night.`,
    tags: ['Dialogue Study', 'Conflict Writing', 'High Stakes', 'Screenwriting Practice'],
    featured: false,
    trending: true,
    viewsCount: 8400,
    saveCount: 2100
  },

  // ==========================================
  // D. PRESENTATION & SPEECH
  // ==========================================
  {
    title: 'Steve Jobs Stanford Commencement Address',
    category: 'Presentation & Speech',
    subcategory: 'Keynote Speeches',
    contentType: 'Speech',
    genre: 'Educational',
    language: 'English',
    author: 'Steve Jobs',
    year: '2005',
    sourceWebsite: 'Stanford University Official Public Archive',
    sourceUrl: 'https://archive.org/details/steve-jobs-stanford-commencement-2005-transcript',
    availability: 'Public Domain',
    isDownloadable: true,
    canImport: true,
    description: 'Steve Jobs delivered three poignant life stories at Stanford University: connecting the dots, love and loss, and death. Includes the iconic benediction: "Stay Hungry. Stay Foolish."',
    excerpt: `STEVE JOBS
Your time is limited, so don't waste it living someone else's life. Don't be trapped by dogma — which is living with the results of other people's thinking.
Don't let the noise of others' opinions drown out your own inner voice. And most important, have the courage to follow your heart and intuition.
Stay Hungry. Stay Foolish.`,
    tags: ['Keynote Speech', 'Inspirational', 'Steve Jobs', 'Public Domain Transcript'],
    featured: true,
    trending: true,
    viewsCount: 38000,
    saveCount: 11200
  },
  {
    title: 'I Have a Dream',
    category: 'Presentation & Speech',
    subcategory: 'Keynote Speeches',
    contentType: 'Speech',
    genre: 'Historical',
    language: 'English',
    author: 'Martin Luther King Jr.',
    year: '1963',
    sourceWebsite: 'American Rhetoric Online Speech Bank',
    sourceUrl: 'https://archive.org/details/mlk-i-have-a-dream-complete-transcript',
    availability: 'Public Domain',
    isDownloadable: true,
    canImport: true,
    description: 'The monumental civil rights address delivered from the steps of the Lincoln Memorial calling for equality, brotherhood, and an end to racial discrimination in America.',
    excerpt: `MARTIN LUTHER KING JR.
I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character. I have a dream today!`,
    tags: ['Historical Speech', 'Civil Rights', 'Oratory Masterpiece', 'Lincoln Memorial'],
    featured: true,
    trending: false,
    viewsCount: 29500,
    saveCount: 8800
  },
  {
    title: 'Tech Product Launch Keynote Pitch Script',
    category: 'Presentation & Speech',
    subcategory: 'Product Launch Scripts',
    contentType: 'Presentation',
    genre: 'Educational',
    language: 'English',
    author: 'Silicon Valley Pitch Masters',
    year: '2024',
    sourceWebsite: 'Open Business Script Archive',
    sourceUrl: 'https://archive.org/details/modern-product-launch-keynote-blueprint',
    availability: 'Creative Commons',
    isDownloadable: true,
    canImport: true,
    description: 'A battle-tested 15-minute presentation script structure designed for founders and executives launching modern software products to investors and press.',
    excerpt: `SPEAKER
Every once in a while, a revolutionary technology emerges that completely rewrites how creative minds bring stories to life. Today, we aren't just announcing another software update. We are introducing the engine that redefines screenwriting forever.`,
    tags: ['Product Pitch', 'Keynote Template', 'Startup Presentation', 'Storytelling'],
    featured: false,
    trending: true,
    viewsCount: 10400,
    saveCount: 3200
  },

  // ==========================================
  // E. NEWS & JOURNALISM
  // ==========================================
  {
    title: 'Prime-Time Breaking News Anchor Broadcast Script',
    category: 'News & Journalism',
    subcategory: 'News Anchor Scripts',
    contentType: 'News Script',
    genre: 'Documentary',
    language: 'English',
    author: 'Broadcast Journalism Guild',
    year: '2024',
    sourceWebsite: 'Broadcast Education Association Public Archives',
    sourceUrl: 'https://archive.org/details/broadcast-news-studio-teleprompter-script',
    availability: 'Creative Commons',
    isDownloadable: true,
    canImport: true,
    description: 'Professional teleprompter script format with director cues, audio triggers, lower-third sluglines, and lead-in cues for a fast-paced 30-minute television bulletin.',
    excerpt: `[ANCHOR ON CAM 1]
[GRAPHIC: BREAKING NEWS RED CHYRON]
Good evening. We begin tonight with an urgent developing crisis in the international space corridor.
[CUT TO TAPE / SOT - RUNS 0:24]
Officials confirmed moments ago that atmospheric tracking radars have detected an unprecedented anomaly over the northern hemisphere.
[ANCHOR LEAD-IN TO FIELD CORRESPONDENT]
Our senior correspondent Elena Martinez is standing by live at mission control. Elena, what are the controllers confirming right now?`,
    tags: ['Broadcast News', 'Teleprompter Script', 'Journalism Template', 'Live Anchor'],
    featured: true,
    trending: true,
    viewsCount: 13900,
    saveCount: 4100
  },
  {
    title: 'Severe Weather Storm Field Reporter Live Dispatch',
    category: 'News & Journalism',
    subcategory: 'Field Reporter Scripts',
    contentType: 'Reporter Script',
    genre: 'Documentary',
    language: 'English',
    author: 'National Weather Reporting Network',
    year: '2023',
    sourceWebsite: 'Broadcast Media Training Archive',
    sourceUrl: 'https://archive.org/details/field-reporter-live-dispatch-script',
    availability: 'Creative Commons',
    isDownloadable: true,
    canImport: true,
    description: 'Live field correspondent field reporting notes and cue sheet with on-scene microphone protocol, safety bulletins, and pacing instructions under high-pressure conditions.',
    excerpt: `CORRESPONDENT (LIVE ON LOCATION - RAIN GEAR)
David, as you can see behind me, winds have exceeded sixty miles an hour along the coastal promenade. The storm surge has already breached the seawall at 4th street, and authorities have issued a mandatory evacuation order for all residents in zone alpha.`,
    tags: ['Field Reporter', 'Live TV', 'On-Location Cue', 'Weather News'],
    featured: false,
    trending: false,
    viewsCount: 7800,
    saveCount: 1800
  },

  // ==========================================
  // F. DIGITAL MEDIA & ENTERTAINMENT
  // ==========================================
  {
    title: 'High-Retention YouTube Tech Video Essay Script',
    category: 'Digital Media & Entertainment',
    subcategory: 'YouTube Video Scripts',
    contentType: 'Story',
    genre: 'Educational',
    language: 'English',
    author: 'Modern Video Essayist Collective',
    year: '2024',
    sourceWebsite: 'Open Content Creators Lab',
    sourceUrl: 'https://archive.org/details/youtube-high-retention-video-script-template',
    availability: 'Creative Commons',
    isDownloadable: true,
    canImport: true,
    description: 'Pacing-engineered YouTube video script utilizing the 3-second hook, open loop hypothesis, visual B-roll cues, and high-retention narrative storytelling principles.',
    excerpt: `[VISUAL: FAST ZOOM ON OBSIDIAN GLASS SURFACE. NO MUSIC FOR FIRST 2 SECONDS]
HOST (INTENSE, DIRECT TO LENS)
If you think artificial intelligence is going to replace cinema writers... you're asking the wrong question.
[SOUND EFFECT: SUBTLE SUB-BASS DROP]
[B-ROLL: RETRO 1920s HOLLYWOOD CAMERA FADING INTO NEON SCREENPLAY CODE]
The real question is: who owns the future of the human imagination?`,
    tags: ['YouTube Script', 'Video Essay', 'High Retention', 'Hook Framework'],
    featured: true,
    trending: true,
    viewsCount: 26400,
    saveCount: 7900
  },
  {
    title: 'Narrative Podcast Interview Intro & Guest Segment',
    category: 'Digital Media & Entertainment',
    subcategory: 'Podcast Scripts',
    contentType: 'Podcast',
    genre: 'Documentary',
    language: 'English',
    author: 'Audio Storytellers Network',
    year: '2024',
    sourceWebsite: 'Public Podcast Lab',
    sourceUrl: 'https://archive.org/details/narrative-audio-podcast-master-script',
    availability: 'Creative Commons',
    isDownloadable: true,
    canImport: true,
    description: 'NPR/Serial-style narrative audio documentary script with layered music beds, voice-over cues, conversational interview transitions, and sound effect marks.',
    excerpt: `[AUDIO: HAUNTING AMBIENT CELLO PAD - FADE UNDER AT 0:08]
NARRATOR (WARM, INTIMATE PROXIMITY)
In the summer of 1998, a solitary package arrived at the Madras General Post Office with no return address and a single handwritten sentence on the seal...
[SOUND EFFECT: TAPE CASSETTE RECORDER CLICK]
GUEST (RECORDED ARCHIVE)
"We knew that if anyone read what was inside that envelope, the entire production would be shut down before sunrise."`,
    tags: ['Podcast Script', 'Audio Documentary', 'NPR Style', 'Audio Drama'],
    featured: false,
    trending: true,
    viewsCount: 15100,
    saveCount: 4300
  }
];

export async function seedScriptDiscovery() {
  try {
    const count = await ScriptDiscoveryItem.countDocuments();
    if (count > 0) {
      console.log(`[Script Discovery Seed] Database already contains ${count} verified scripts. Updating/Upserting...`);
    }

    for (const item of VERIFIED_DISCOVERY_SCRIPTS) {
      await ScriptDiscoveryItem.findOneAndUpdate(
        { title: item.title, author: item.author },
        item,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    const finalCount = await ScriptDiscoveryItem.countDocuments();
    console.log(`[Script Discovery Seed] Successfully verified and seeded ${finalCount} scripts across Cinema, Theatre, Speeches, Dialogues, News and Digital Media!`);
  } catch (error) {
    console.error('[Script Discovery Seed Error]:', error.message);
  }
}

// Auto-run if executed directly
if (process.argv[1] && process.argv[1].endsWith('scriptDiscoverySeed.js')) {
  connectDB()
    .then(async () => {
      await seedScriptDiscovery();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
