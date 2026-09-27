import { db } from '@/configs/db';
import { events } from '@/configs/schema';
import jwt from 'jsonwebtoken';

const PRESET_IDEAS = [
  {
    name: "Beatbox Battle Arena",
    category: "Cultural",
    participationType: "Solo",
    minParticipants: 1,
    maxParticipants: 1,
    availableSeats: 50,
    description: "Showcase rhythm, mic control, and vocal percussion skills in head-to-head 60-second knockout beatbox battles.",
    history: "Inception introduced at Arena Blaze 2024 to empower urban street vocalists and acoustic performers.",
    rules: [
      "No instruments or backing tracks permitted.",
      "Each round consists of two 60-second freestyle performances.",
      "Profanity or offensive gestures result in instant disqualification.",
      "Judges evaluate pitch control, technical difficulty, rhythm, and stage presence."
    ]
  },
  {
    name: "Robo-Sumo Clash",
    category: "Sports",
    participationType: "Group",
    minParticipants: 2,
    maxParticipants: 4,
    availableSeats: 32,
    description: "Custom autonomous or remote-controlled robots compete to push opposing bots outside a circular ring Dojo.",
    history: "Pioneered in engineering hubs, bringing hardware innovation and tactical combat robotics to the festival.",
    rules: [
      "Robots must fit within a 30cm x 30cm dimension footprint at start.",
      "Maximum allowed weight is 3.0 kg per bot.",
      "No flamethrowers, liquid sprays, or EMP weapons.",
      "Best of 3 rounds wins the match."
    ]
  },
  {
    name: "Speed Canvas Graffiti",
    category: "Art",
    participationType: "Solo",
    minParticipants: 1,
    maxParticipants: 1,
    availableSeats: 40,
    description: "A 45-minute live street art painting challenge on blank MDF boards based on a surprise secret theme.",
    history: "Created to celebrate underground visual culture and rapid artistic expression.",
    rules: [
      "All spray cans and acrylic materials provided on site.",
      "Theme revealed 5 minutes prior to timer start.",
      "Artwork must be completed within 45 minutes.",
      "Judging based on originality, color harmony, and theme relevance."
    ]
  },
  {
    name: "Slam Poetry Championship",
    category: "Literary",
    participationType: "Solo",
    minParticipants: 1,
    maxParticipants: 1,
    availableSeats: 60,
    description: "Expressive spoken word poetry performed with passion, storytelling, and stage charisma.",
    history: "A signature literary tradition honoring youth voices and social commentary.",
    rules: [
      "Poem must be original work of the performer.",
      "Time limit: 3 minutes maximum per poem.",
      "No props or musical accompaniment allowed.",
      "Performances scored on message depth, delivery, and emotional impact."
    ]
  },
  {
    name: "Tactical Valorant Showdown",
    category: "Video Games",
    participationType: "Group",
    minParticipants: 5,
    maxParticipants: 5,
    availableSeats: 16,
    description: "5v5 competitive tactical FPS tournament fought on LAN servers in Single Elimination brackets.",
    history: "High-octane esports showdown attracting elite collegiate gaming rosters.",
    rules: [
      "Standard competitive 5v5 ruleset.",
      "Map veto system prior to each series match.",
      "Cheating or software manipulation results in permanent ban.",
      "Teams must bring their own peripherals (mouse, headset, keyboard)."
    ]
  },
  {
    name: "Fusion Dance Blitz",
    category: "Cultural",
    participationType: "Group",
    minParticipants: 4,
    maxParticipants: 12,
    availableSeats: 25,
    description: "Energetic multi-genre group dance performance blending classical, hip-hop, and contemporary dance forms.",
    history: "Crowd favorite mainstage spectacle celebrating unity through movement.",
    rules: [
      "Performance duration: 4 to 6 minutes.",
      "Props allowed; must be cleared within 30 seconds post-performance.",
      "Costumes must adhere to festival decorum guidelines.",
      "Scored on synchronization, choreography, energy, and musicality."
    ]
  }
];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    if (!decoded.isAdmin) return res.status(403).json({ message: 'Admin access required' });

    // Fetch existing event names to prevent generating duplicate events
    const existingEvents = await db.select({ name: events.name }).from(events);
    const existingNames = existingEvents.map(e => e.name.toLowerCase().trim());

    const apiKey = process.env.NEXT_PUBLIC_AI_KEY || '';

    const prompt = `You are an AI festival event designer for "Arena Blaze" youth festival.
Generate a NEW, creative, and highly engaging event concept that is NOT already in this list of existing events:
Existing Events: ${JSON.stringify(existingNames)}

Return ONLY a raw JSON object (no markdown, no code blocks) with the following structure:
{
  "name": "Unique Event Title (3-5 words)",
  "category": "One of: Cultural, Sports, Art, Literary, Video Games",
  "participationType": "One of: Solo, Group, Both",
  "minParticipants": 1,
  "maxParticipants": 5,
  "availableSeats": 50,
  "description": "Engaging description of the event, objective, and style in 2-3 sentences.",
  "history": "Brief background or origin story of this event concept.",
  "rules": [
    "Clear concise rule 1",
    "Clear concise rule 2",
    "Clear concise rule 3",
    "Clear concise rule 4"
  ]
}`;

    const candidateModels = [
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-flash',
      'gemini-pro'
    ];

    let generatedEvent = null;

    for (const model of candidateModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const geminiRes = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 800,
            },
          }),
        });

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.name && !existingNames.includes(parsed.name.toLowerCase().trim())) {
              generatedEvent = parsed;
              break;
            }
          }
        }
      } catch (err) {
        console.warn(`Gemini AI generator error with model ${model}:`, err);
      }
    }

    // Fallback to pre-built unique preset idea if Gemini API returns duplicate or unreachable
    if (!generatedEvent) {
      const unusedPresets = PRESET_IDEAS.filter(
        p => !existingNames.includes(p.name.toLowerCase().trim())
      );

      if (unusedPresets.length > 0) {
        generatedEvent = unusedPresets[Math.floor(Math.random() * unusedPresets.length)];
      } else {
        const uniqueId = Math.floor(100 + Math.random() * 900);
        generatedEvent = {
          name: `Cyber Quest ${uniqueId}`,
          category: "Video Games",
          participationType: "Both",
          minParticipants: 1,
          maxParticipants: 4,
          availableSeats: 50,
          description: "High-speed virtual obstacle navigation and puzzle solving challenge designed to test reflexes and strategic coordination.",
          history: "Designed as an futuristic digital sprint challenge for festival tech enthusiasts.",
          rules: [
            "Participants must complete all 3 virtual checkpoint stages.",
            "Maximum time limit per attempt is 15 minutes.",
            "Scoring is evaluated on completion speed and minimal penalties."
          ]
        };
      }
    }

    return res.status(200).json({
      success: true,
      event: generatedEvent
    });
  } catch (error) {
    console.error('AI Event Generator API error:', error);
    return res.status(500).json({ message: 'Server error generating event', detail: error.message });
  }
}
