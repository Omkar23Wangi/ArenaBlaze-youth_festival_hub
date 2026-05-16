// Event Configuration - Stores event details and requirements
export const eventsList = [
  {
    id: 'dance',
    name: 'Dance',
    category: 'Cultural',
    participationType: 'Both', // Solo or Group
    maxParticipants: 10,
    minParticipants: 1,
    description: 'Dance is a performing art form consisting of sequences of movement, either improvised or purposefully selected.',
    history: 'Dance has been an integral part of human culture since prehistoric times. It has evolved through various civilizations, from ancient rituals to modern performances.',
    rules: [
      'Time limit: 5-10 minutes',
      'No offensive content',
      'Props are allowed',
      'Music should be submitted beforehand'
    ],
    image: '/bharat.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'kabaddi',
    name: 'Kabaddi',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 10, // 7 players + 3 substitutes
    minParticipants: 1,
    description: 'Kabaddi is a contact team sport that originated in ancient India.',
    history: 'Kabaddi has been played in India for over 4000 years. It gained international recognition after being included in Asian Games.',
    rules: [
      '7 players on court, 3 substitutes',
      'Two halves of 20 minutes each',
      'Players must chant "Kabaddi" continuously',
      'Physical contact is allowed'
    ],
    image: '/kabbadi.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'weight', 'height', 'rollNumber', 'department']
  },
  {
    id: 'kho-kho',
    name: 'Kho-Kho',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 12, // 9 players + 3 substitutes
    minParticipants: 1,
    description: 'Kho-Kho is a traditional Indian sport that is a form of tag.',
    history: 'Kho-Kho is one of the oldest outdoor sports in India, dating back to ancient times. It was played in different forms in Maharashtra.',
    rules: [
      '9 players on field, 3 substitutes',
      'Two innings of 9 minutes each',
      'Chasing and defending teams',
      'Players must touch to activate next player'
    ],
    image: '/kho.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'weight', 'height', 'rollNumber', 'department']
  },
  {
    id: 'mime',
    name: 'Mime',
    category: 'Cultural',
    participationType: 'Both',
    maxParticipants: 8,
    minParticipants: 1,
    description: 'Mime is a theatrical performance using bodily movements without words.',
    history: 'Mime has ancient origins in Greek and Roman theater. Modern mime was popularized by French artists in the 20th century.',
    rules: [
      'Time limit: 5-8 minutes',
      'No spoken words',
      'Theme-based performance',
      'Appropriate costumes allowed'
    ],
    image: '/mime.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'singing',
    name: 'Singing',
    category: 'Cultural',
    participationType: 'Both',
    maxParticipants: 8,
    minParticipants: 1,
    description: 'Singing is the act of producing musical sounds with the voice.',
    history: 'Singing has been a part of human expression since ancient times, evolving through classical, folk, and modern genres.',
    rules: [
      'Time limit: 4-6 minutes',
      'Solo performance only',
      'Any genre allowed',
      'Karaoke or live music allowed'
    ],
    image: '/sing.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'athletics',
    name: 'Athletics',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 4,
    minParticipants: 1,
    description: 'Athletics is a collection of sporting events that involve running, jumping, and throwing.',
    history: 'Athletics has roots in ancient Olympic Games and has been a part of modern Olympics since 1896.',
    rules: [
      'Individual events',
      'Standard track and field rules apply',
      'Proper sports attire required',
      'Age category classification'
    ],
    image: '/ath.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'weight', 'height', 'rollNumber', 'department', 'gender']
  },
  {
    id: 'chess',
    name: 'Chess',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'Chess is a strategic board game played between two players.',
    history: 'Chess originated in India around the 6th century and has evolved into a globally recognized sport.',
    rules: [
      'Individual competition',
      'Standard FIDE rules',
      'Time control: Rapid format',
      'Tournament knockout system'
    ],
    image: '/chess.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'debate',
    name: 'Debate',
    category: 'Literary',
    participationType: 'Both',
    maxParticipants: 3,
    minParticipants: 1,
    description: 'Debate is a formal discussion on a particular topic where opposing arguments are put forward.',
    history: 'Debate has ancient roots in Greek philosophy and has been a cornerstone of education and democracy.',
    rules: [
      'Time limit per speaker: 5 minutes',
      'Teams of 1-3 members',
      'Topic revealed 30 minutes before',
      'Judged on content and delivery'
    ],
    image: '/debate.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'rangoli',
    name: 'Rangoli',
    category: 'Art',
    participationType: 'Both',
    maxParticipants: 4,
    minParticipants: 1,
    description: 'Rangoli is an art form where patterns are created on the floor using colored materials.',
    history: 'Rangoli is an ancient Indian art form, traditionally made during festivals and special occasions.',
    rules: [
      'Time limit: 2 hours',
      'Space provided: 4x4 feet',
      'Materials provided',
      'Theme-based competition'
    ],
    image: '/rangoli.jpg', // No image available, will show emoji fallback
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'drama',
    name: 'Drama',
    category: 'Cultural',
    participationType: 'Both',
    maxParticipants: 15,
    minParticipants: 1,
    description: 'Drama is the portrayal of fictional or non-fictional events through performance.',
    history: 'Drama has been a part of human culture since ancient civilizations, evolving through Greek, Roman, and modern theater.',
    rules: [
      'Time limit: 15-20 minutes',
      'Minimum 5, maximum 15 participants',
      'Props and costumes allowed',
      'Original or adapted scripts'
    ],
    image: '/got.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'cricket',
    name: 'Cricket',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 15, // 11 players + 4 substitutes
    minParticipants: 1,
    description: 'Cricket is a bat-and-ball game played between two teams of eleven players.',
    history: 'Cricket originated in southeast England and became the national sport of England in the 18th century.',
    rules: [
      'Standard T20 format rules apply',
      'Matches played with leather ball',
      'Umpire decisions are final',
      'Players must be in proper whites/team kit'
    ],
    image: '/cricket.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'football',
    name: 'Football',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 16, // 11 players + 5 substitutes
    minParticipants: 1,
    description: 'Football is a team sport played with a spherical ball between two teams of 11 players.',
    history: 'Modern football originated in Britain in the 19th century and has become the world\'s most popular sport.',
    rules: [
      'Standard FIFA rules apply',
      'Two halves of 45 minutes',
      'Sin-bin rule for minor offenses',
      'Teams must have matching jerseys'
    ],
    image: '/football.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'volleyball',
    name: 'Volleyball',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 12, // 6 players + 6 substitutes
    minParticipants: 1,
    description: 'Volleyball is a team sport in which two teams of six players are separated by a net.',
    history: 'Volleyball was invented in 1895 by William G. Morgan as an indoor sport for businessmen.',
    rules: [
      '6 players per side',
      'Maximum 3 touches per side',
      'Matches played in sets (Best of 3 or 5)',
      'Rotation rules strictly followed'
    ],
    image: '/volleyball.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'swimming',
    name: 'Swimming',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 4,
    minParticipants: 1,
    description: 'Swimming is an individual or team racing sport that requires the use of one\'s entire body.',
    history: 'Swimming has been recorded since prehistoric times and became a competitive sport in the early 19th century.',
    rules: [
      'Standard strokes: Freestyle, Breaststroke, Backstroke, Butterfly',
      'Starting block protocols',
      'No jewelry or loose accessories',
      'FINA regulations apply'
    ],
    image: '/swim.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'pubg',
    name: 'PUBG (Battlegrounds)',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 4,
    minParticipants: 1,
    description: 'PlayerUnknown\'s Battlegrounds is an online multiplayer battle royale game.',
    history: 'PUBG popularized the battle royale genre and has become a major e-sports title worldwide.',
    rules: [
      'Squad of 4 players',
      'Classic Erangel/Miramar maps',
      'No use of hacks or third-party tools',
      'Stable internet connection required'
    ],
    image: '/pubg.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'coc',
    name: 'Clash of Clans',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 5,
    minParticipants: 1,
    description: 'Clash of Clans is a mobile strategy video game where players build communities and attack others.',
    history: 'Developed by Supercell, COC has one of the most dedicated e-sports communities in mobile gaming.',
    rules: [
      '5v5 Friendly War format',
      'Fixed number of attacks per player',
      'Base layouts must be submitted',
      'Fair play policy strictly enforced'
    ],
    image: '/coc.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'cod',
    name: 'Call of Duty Mobile',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 5,
    minParticipants: 1,
    description: 'Call of Duty is a first-person shooter video game franchise with intense multiplayer modes.',
    history: 'The mobile version of COD brought the high-octane FPS experience to a global mobile audience.',
    rules: [
      '5v5 Search & Destroy or Hardpoint',
      'Restricted weapons and perks list',
      'Official tournament maps only',
      'Mic communication allowed'
    ],
    image: '/cod.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'basketball',
    name: 'Basketball',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 12, // 5 players + 7 substitutes
    minParticipants: 1,
    description: 'Basketball is a team sport in which two teams, most commonly of five players each, opposing one another on a rectangular court.',
    history: 'Basketball was invented in 1891 by Dr. James Naismith in Springfield, Massachusetts.',
    rules: [
      '5 players on court',
      'Four quarters of 10 minutes',
      '24-second shot clock',
      'Standard FIBA/NBA rules apply'
    ],
    image: '/basketball.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'table-tennis',
    name: 'Table Tennis',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 2,
    minParticipants: 1,
    description: 'Table tennis, also known as ping-pong, is a sport in which two or four players hit a lightweight ball back and forth.',
    history: 'Table tennis originated in Victorian England, where it was played among the upper-class as an after-dinner parlor game.',
    rules: [
      'Best of 5 or 7 games',
      'Games up to 11 points',
      'Service rules strictly monitored',
      'Standard ITTF equipment rules'
    ],
    image: '/tt.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'valorant',
    name: 'Valorant',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 5,
    minParticipants: 1,
    description: 'Valorant is a free-to-play first-person tactical hero shooter developed by Riot Games.',
    history: 'Valorant has quickly become one of the most popular tactical shooters in the global e-sports scene.',
    rules: [
      '5v5 Unrated or Competitive format',
      'Restricted use of certain agents may apply',
      'Standard defusal mode rules',
      'Zero tolerance for toxicity'
    ],
    image: '/valorant.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'freefire',
    name: 'Free Fire',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 4,
    minParticipants: 1,
    description: 'Garena Free Fire is an online multiplayer battle royale game, known for its fast-paced mobile matches.',
    history: 'Free Fire is one of the most downloaded mobile games, with a massive competitive player base in Asia.',
    image: '/freefire.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'badminton',
    name: 'Badminton',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 2,
    minParticipants: 1,
    description: 'Badminton is a racquet sport played using racquets to hit a shuttlecock across a net.',
    history: 'Badminton developed from the ancient game of battledore and shuttlecock and became an Olympic sport in 1992.',
    rules: [
      'Sets are played to 21 points',
      'Standard BWF rules apply',
      'Players must bring their own racquets',
      'Proper indoor court shoes required'
    ],
    image: '/badminton.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'carrom',
    name: 'Carrom',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 2,
    minParticipants: 1,
    description: 'Carrom is a tabletop game of Indian origin in which players flick discs to knock them into corners.',
    history: 'Carrom is believed to have originated in the Indian subcontinent and is widely popular throughout South Asia.',
    rules: [
      'Standard AICF rules apply',
      'Best of 3 sets',
      'White: 2 points, Black: 1 point, Queen: 3 points',
      'No use of powder other than provided'
    ],
    image: '/carrom.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'weightlifting',
    name: 'Weightlifting',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'Olympic weightlifting is a sport in which athletes attempt a maximum-weight single lift of a barbell.',
    history: 'Weightlifting has been a part of the Olympic Games since the first modern games in 1896.',
    rules: [
      'Snatch and Clean & Jerk movements',
      'Three attempts per lift type',
      'Bodyweight category classification',
      'IWF approved platforms and equipment'
    ],
    image: '/weight.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'weight', 'rollNumber', 'department']
  },
  {
    id: 'wrestling',
    name: 'Wrestling',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'Wrestling is a combat sport involving grappling-type techniques such as clinch fighting, throws, and takedowns.',
    history: 'Wrestling is one of the oldest forms of combat, with depictions in cave drawings dating back 15,000 years.',
    rules: [
      'Standard mat duration: 3 minutes x 2 periods',
      'Point system for takedowns and escapes',
      'Strict weight category enforcement',
      'Safety equipment (singlets, headgear) required'
    ],
    image: '/wrestling.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'weight', 'rollNumber', 'department']
  },
  {
    id: 'javelin',
    name: 'Javelin Throw',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'The javelin throw is a track and field event where the javelin, a spear about 2.5 m in length, is thrown.',
    history: 'Javelin throwing was a part of the ancient Greek pentathlon and has been in the Olympics since 1908.',
    rules: [
      'Three qualifying throws',
      'Measured from landing point to foul line',
      'Proper throwing technique (over-the-shoulder)',
      'Landing must be tip-first'
    ],
    image: '/javelin.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'shotput',
    name: 'Shot Put',
    category: 'Sports',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'The shot put is a track and field event involving "putting" a heavy spherical ball from the shoulder.',
    history: 'Shot put has evolved from ancient stone-throwing competitions in the Scottish Highlands.',
    rules: [
      'Putting movement only (no throwing)',
      'Stay within the 7-foot diameter circle',
      'Distance measured to the point of landing',
      'Weight of shot: Standard IAAF weights'
    ],
    image: '/shotput.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'weight', 'rollNumber', 'department']
  },
  {
    id: 'mlbb',
    name: 'Mobile Legends (MLBB)',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 5,
    minParticipants: 1,
    description: 'Mobile Legends: Bang Bang is a mobile multiplayer online battle arena (MOBA) game.',
    history: 'MLBB is one of the most played mobile MOBAs globally, particularly in Southeast Asia and South Asia.',
    rules: [
      '5v5 Custom Draft Pick mode',
      'No use of cheat software or plug-ins',
      'Maximum 10 minutes delay allowed for connection',
      'Team captain must submit match screenshots'
    ],
    image: '/mlbb.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'brawlstars',
    name: 'Brawl Stars',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 3,
    minParticipants: 1,
    description: 'Brawl Stars is a fast-paced 3v3 multiplayer and battle royale game made for mobile.',
    history: 'Brawl Stars, developed by Supercell, has a vibrant competitive scene with diverse game modes.',
    rules: [
      '3v3 mode (Bounty/Brawl Ball/Gem Grab)',
      'Best of 3 series format',
      'Level 11 brawlers only (if applicable)',
      'Specific maps rotated per round'
    ],
    image: '/brawl.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'asphalt',
    name: 'Asphalt 9: Legends',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'Asphalt 9 is an arcade racing game that features a top roster of real hypercars from big brands.',
    history: 'The Asphalt series is legendary in mobile racing, offering console-quality graphics on handheld devices.',
    rules: [
      'Time Attack or head-to-head racing',
      'Standard car class restrictions',
      'No use of hacks or nitro glitches',
      'Official track list provided'
    ],
    image: '/asphalt.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'pokemonunite',
    name: 'Pokemon UNITE',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 5,
    minParticipants: 1,
    description: 'Pokemon UNITE is a free-to-play, strategic team battle game developed by TiMi Studio Group.',
    history: 'Pokemon UNITE brought the beloved Pokemon franchise into the MOBA genre.',
    rules: [
      '5v5 standard Remoat Stadium matches',
      'Level 30 items for all players',
      'No offensive trainer names',
      'Score matching protocols'
    ],
    image: '/unite.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'fifamobile',
    name: 'FIFA Mobile (EA Sports FC)',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'FIFA Mobile is a football simulation video game where you build your dream team.',
    history: 'EA Sports\' mobile football series is the most popular sports game on mobile platforms.',
    rules: [
      'Head-to-head (H2H) mode only',
      'Maximum team OVR limit may apply',
      'Stable ping requirement (under 150ms)',
      'Fair play system enforced'
    ],
    image: '/fifa.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'clashroyale',
    name: 'Clash Royale',
    category: 'Video Games',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'Clash Royale is a real-time strategy video game that combines elements from card games, tower defense, and MOBA.',
    history: 'Clash Royale was a spin-off of Clash of Clans and became a massive hit in mobile e-sports.',
    rules: [
      '1v1 friendly battle mode',
      'Tournament standard card levels',
      'Best of 3 match format',
      'No deck scouting between games'
    ],
    image: '/royale.jpeg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'painting',
    name: 'Fine Art (Painting)',
    category: 'Art',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'Fine art competition where participants express their creativity through painting on canvas.',
    history: 'Art competitions have been a staple of youth festivals, celebrating the visual expression of students.',
    rules: [
      'Time limit: 2 hours',
      'Topic provided on the spot',
      'Participants must bring their own materials (except paper/canvas)',
      'No use of digital aids'
    ],
    image: '/art.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'photography',
    name: 'Photography',
    category: 'Art',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'A competition for capturing the best moments based on a given theme.',
    history: 'Photography has emerged as a modern art form in youth festivals, focusing on perspective and storytelling.',
    rules: [
      'Theme announced at the start',
      'Editing limited to basic color correction',
      'Must be shot within the campus during the event',
      'Submit raw files along with final exports'
    ],
    image: '/photo.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'quiz',
    name: 'General Quiz',
    category: 'Literary',
    participationType: 'Both',
    maxParticipants: 3,
    minParticipants: 1,
    description: 'A test of knowledge across various subjects including history, science, and current affairs.',
    history: 'Quizzing is the ultimate mental sport for students, fostering a spirit of curiosity and quick thinking.',
    rules: [
      'Preliminary written round followed by stage finals',
      'Correct answer: 10 points, No negative marking (in finals)',
      'Buzzer round protocols apply',
      'Quizmaster\'s decision is final'
    ],
    image: '/quiz.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'poetry',
    name: 'Poetry Slam',
    category: 'Literary',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'A competition where poets perform their original work in front of an audience.',
    history: 'Spoken word poetry has seen a massive resurgence, providing a powerful platform for student voices.',
    rules: [
      'Time limit: 3-5 minutes',
      'Poem must be original work',
      'No props or musical instruments allowed',
      'Judged on content, performance, and expression'
    ],
    image: '/poetry.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'fashionshow',
    name: 'Fashion Show',
    category: 'Cultural',
    participationType: 'Both',
    maxParticipants: 20,
    minParticipants: 1,
    description: 'A themed walk showcasing costumes, style, and stage presence.',
    history: 'Fashion shows are the grand finale of most cultural festivals, highlighting design and confidence.',
    rules: [
      'Time limit: 8-10 minutes (including setup)',
      'Themes should be culturally appropriate',
      'Music must be submitted in advance on USB',
      'Judging based on walk, costume, and theme adherence'
    ],
    image: '/fashion.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  },
  {
    id: 'comedy',
    name: 'Stand-up Comedy',
    category: 'Cultural',
    participationType: 'Both',
    maxParticipants: 1,
    minParticipants: 1,
    description: 'A performance where a comedian performs a original routine for the audience.',
    history: 'Stand-up has become a modern favorite in college fests, bringing laughter and social commentary.',
    rules: [
      'Time limit: 5 minutes',
      'Material must be original and non-offensive',
      'Language: English, Hindi, or Regional',
      'No heckling allowed'
    ],
    image: '/comedy.jpg',
    requiredFields: ['name', 'age', 'phoneNumber', 'rollNumber', 'department']
  }
];

export const getEventById = (id) => {
  return eventsList.find(event => event.id === id);
};

export const getEventsByType = (type) => {
  // For now, all events are available for both district and state levels
  return eventsList;
};
