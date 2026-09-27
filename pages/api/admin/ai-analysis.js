import { db } from '@/configs/db';
import { eventRegistrations, payments, users, aiAnalysisHistory } from '@/configs/schema';
import jwt from 'jsonwebtoken';
import { desc } from 'drizzle-orm';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

function verifyAdmin(req) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) throw new Error('No token provided');
  const decoded = jwt.verify(token, JWT_SECRET);
  if (!decoded.isAdmin) throw new Error('Admin access required');
  return decoded;
}

async function getDataSnapshot() {
  const [allRegistrations, allPayments, allUsers] = await Promise.all([
    db.select().from(eventRegistrations).orderBy(desc(eventRegistrations.createdAt)),
    db.select().from(payments).orderBy(desc(payments.createdAt)),
    db.select().from(users).orderBy(desc(users.createdAt)),
  ]);

  const totalRevenue = allPayments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const statusCounts = allRegistrations.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});
  const eventNameCounts = allRegistrations.reduce((acc, r) => {
    const name = r.eventName || 'Unknown';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const eventTypeCounts = allRegistrations.reduce((acc, r) => {
    const type = r.eventType || 'Unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  const paymentMethodCounts = allPayments.reduce((acc, p) => {
    const method = p.method || 'Unknown';
    acc[method] = (acc[method] || 0) + 1;
    return acc;
  }, {});

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentRegistrations = allRegistrations.filter(r =>
    r.createdAt && new Date(r.createdAt) >= sevenDaysAgo
  ).length;

  return {
    totalRegistrations: allRegistrations.length,
    totalUsers: allUsers.length,
    totalRevenue,
    totalPayments: allPayments.length,
    statusBreakdown: statusCounts,
    eventTypeBreakdown: eventTypeCounts,
    topEvents: Object.entries(eventNameCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count })),
    paymentMethods: paymentMethodCounts,
    recentRegistrations7Days: recentRegistrations,
    pendingApprovals: statusCounts['Pending'] || 0,
    scheduledEvents: statusCounts['Scheduled'] || 0,
    reportedEvents: statusCounts['Reported'] || 0,
    approvedWinners: (statusCounts['1st Winner'] || 0) + (statusCounts['2nd Winner'] || 0) + (statusCounts['3rd Winner'] || 0),
    analysisTimestamp: new Date().toISOString(),
  };
}

function buildFallbackAnalysis(analyticsData) {
  const total = analyticsData.totalRegistrations;
  const revenue = analyticsData.totalRevenue;
  const pending = analyticsData.pendingApprovals;
  const scheduled = analyticsData.scheduledEvents;
  const reported = analyticsData.reportedEvents;
  const winners = analyticsData.approvedWinners;
  const recent = analyticsData.recentRegistrations7Days;

  // Dynamic score calculation
  let score = 50;
  if (total > 0) score += Math.min(20, total * 2);
  if (revenue > 0) score += 10;
  if (scheduled > 0) score += 5;
  if (reported > 0) score += 5;
  if (winners > 0) score += 5;
  if (pending === 0 && total > 0) score += 5;
  score = Math.min(95, Math.max(40, Math.round(score)));

  const scoreLabel = score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : score >= 50 ? 'Fair' : 'Needs Attention';

  const insights = [
    {
      icon: '🏟️',
      title: 'Platform Activity',
      detail: total > 0
        ? `${total} total athlete registration${total !== 1 ? 's' : ''} processed. ${recent} new in the last 7 days.`
        : 'No registrations yet. Promote events to start receiving entries.',
      type: total > 0 ? 'positive' : 'warning'
    },
    {
      icon: '💰',
      title: 'Revenue Status',
      detail: revenue > 0
        ? `Total collected revenue stands at ₹${revenue.toLocaleString('en-IN')} across ${analyticsData.totalPayments} payment${analyticsData.totalPayments !== 1 ? 's' : ''}.`
        : 'No revenue recorded yet. Activate paid events to start collections.',
      type: revenue > 0 ? 'positive' : 'neutral'
    },
    {
      icon: '⏳',
      title: 'Pending Queue',
      detail: pending > 0
        ? `${pending} registration${pending !== 1 ? 's' : ''} awaiting admin review. Schedule these promptly to issue venue passes.`
        : 'All registrations are processed. No pending approvals.',
      type: pending > 5 ? 'critical' : pending > 0 ? 'warning' : 'positive'
    },
    {
      icon: '📅',
      title: 'Event Operations',
      detail: `${scheduled} event${scheduled !== 1 ? 's' : ''} actively scheduled. ${reported} participant${reported !== 1 ? 's' : ''} checked in. ${winners} winner${winners !== 1 ? 's' : ''} declared.`,
      type: scheduled > 0 ? 'positive' : 'neutral'
    }
  ];

  const predictions = [
    {
      title: 'Registration Momentum',
      detail: recent > 0
        ? `${recent} new registrations in the past 7 days suggests strong and growing platform engagement.`
        : 'Registration activity has been low recently. Consider running promotions or enabling more events.',
      confidence: recent > 5 ? 'High' : recent > 0 ? 'Medium' : 'Low'
    },
    {
      title: 'Event Completion Forecast',
      detail: scheduled > 0
        ? `${scheduled} scheduled event${scheduled !== 1 ? 's' : ''} ready for execution. Ensure venue coordinators are briefed.`
        : 'No events scheduled yet. Use the Registration panel to assign schedule slots.',
      confidence: scheduled > 0 ? 'High' : 'Medium'
    },
    {
      title: 'Financial Outlook',
      detail: revenue > 0
        ? `Revenue is flowing consistently. Expect further growth as more events are scheduled and executed.`
        : 'Enable paid event categories to generate revenue streams from participant registrations.',
      confidence: 'Medium'
    }
  ];

  return {
    headline: total > 0
      ? `Arena Blaze active with ${total} registrations and ₹${revenue.toLocaleString('en-IN')} revenue`
      : 'Arena Blaze platform ready — awaiting first registrations',
    overallScore: score,
    scoreLabel,
    keyInsights: insights,
    predictions,
    topRecommendation: pending > 0
      ? `Action Required: Review and schedule ${pending} pending registration${pending !== 1 ? 's' : ''} to issue venue passes on time.`
      : total > 0
        ? 'All registrations processed. Focus on scheduling upcoming events and coordinating venues.'
        : 'Activate events and share registration links with participants to kickstart the festival.',
  };
}

async function callGeminiAI(prompt, apiKey) {
  const models = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-1.0-pro',
  ];

  for (const model of models) {
    try {
      console.log(`[AI Analysis] Trying model: ${model}`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1200,
          },
        }),
      });

      const responseText = await response.text();
      console.log(`[AI Analysis] Model ${model} status: ${response.status}`);

      if (!response.ok) {
        console.warn(`[AI Analysis] Model ${model} failed (${response.status}):`, responseText.slice(0, 300));
        continue;
      }

      const data = JSON.parse(responseText);
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      console.log(`[AI Analysis] Model ${model} raw output (first 200 chars):`, rawText.slice(0, 200));

      // Extract JSON from response
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.headline && parsed.overallScore) {
            console.log(`[AI Analysis] Successfully parsed AI response from ${model}`);
            return parsed;
          }
        } catch (parseErr) {
          console.warn(`[AI Analysis] JSON parse failed for ${model}:`, parseErr.message);
        }
      }
    } catch (fetchErr) {
      console.warn(`[AI Analysis] Fetch error for model ${model}:`, fetchErr.message);
    }
  }

  console.log('[AI Analysis] All Gemini models failed, using fallback analysis');
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  // Verify admin auth
  try {
    verifyAdmin(req);
  } catch (authErr) {
    console.error('[AI Analysis] Auth error:', authErr.message);
    return res.status(401).json({ success: false, message: authErr.message });
  }

  // ── GET: Return latest + history from DB ──────────────────────────────────
  if (req.method === 'GET') {
    try {
      const records = await db
        .select()
        .from(aiAnalysisHistory)
        .orderBy(desc(aiAnalysisHistory.createdAt))
        .limit(20);

      const formatted = records.map(item => ({
        id: item.id,
        headline: item.headline,
        overallScore: item.overallScore,
        scoreLabel: item.scoreLabel,
        generatedAt: item.createdAt,
        ...(item.analysisJson || {}),
      }));

      return res.status(200).json({
        success: true,
        latestAnalysis: formatted.length > 0 ? formatted[0] : null,
        history: formatted,
      });
    } catch (dbErr) {
      console.error('[AI Analysis] GET DB error:', dbErr.message);
      return res.status(500).json({ success: false, message: 'Database error', detail: dbErr.message });
    }
  }

  // ── POST: Generate new analysis and save to DB ────────────────────────────
  try {
    // 1. Gather real platform data
    const analyticsData = await getDataSnapshot();
    console.log('[AI Analysis] Data snapshot gathered. Total registrations:', analyticsData.totalRegistrations);

    // 2. Build prompt
    const prompt = `You are an AI analytics engine for "Arena Blaze" – a youth sports festival platform. Analyze the following real platform data and provide a concise, insightful analysis with actionable predictions.

PLATFORM DATA SNAPSHOT (as of ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST):
- Total Registrations: ${analyticsData.totalRegistrations}
- Total Athletes/Users: ${analyticsData.totalUsers}
- Total Revenue: ₹${analyticsData.totalRevenue.toLocaleString('en-IN')}
- Total Payments Processed: ${analyticsData.totalPayments}
- New Registrations (Last 7 Days): ${analyticsData.recentRegistrations7Days}
- Pending Approvals: ${analyticsData.pendingApprovals}
- Scheduled Events: ${analyticsData.scheduledEvents}
- Reported (Checked-In): ${analyticsData.reportedEvents}
- Winners Declared: ${analyticsData.approvedWinners}
- Top Events: ${JSON.stringify(analyticsData.topEvents)}
- Registration Status Breakdown: ${JSON.stringify(analyticsData.statusBreakdown)}
- Event Type Distribution: ${JSON.stringify(analyticsData.eventTypeBreakdown)}

Provide your analysis in this EXACT JSON format (pure raw JSON only, no markdown, no code fences):
{
  "headline": "One-line platform health summary (max 12 words)",
  "overallScore": 78,
  "scoreLabel": "Good",
  "keyInsights": [
    {"icon": "🚀", "title": "High Engagement", "detail": "Strong participation across events.", "type": "positive"},
    {"icon": "⚡", "title": "Pending Verification", "detail": "Several registrations await admin review.", "type": "warning"},
    {"icon": "📈", "title": "Revenue Growth", "detail": "Consistent payment activity detected.", "type": "positive"},
    {"icon": "🎯", "title": "Popular Categories", "detail": "Solo and Group events showing high demand.", "type": "neutral"}
  ],
  "predictions": [
    {"title": "Weekend Surge", "detail": "Registrations expected to increase over the weekend.", "confidence": "High"},
    {"title": "Capacity Alert", "detail": "Popular events may reach max slots soon.", "confidence": "Medium"},
    {"title": "Check-in Efficiency", "detail": "Reported status rates indicate smooth logistics.", "confidence": "High"}
  ],
  "topRecommendation": "Review pending registrations to ensure smooth scheduling."
}`;

    // 3. Try Gemini AI (non-blocking — fallback if fails)
    const apiKey = process.env.NEXT_PUBLIC_AI_KEY || '';
    let analysis = null;

    if (apiKey && apiKey.length > 10) {
      analysis = await callGeminiAI(prompt, apiKey);
    } else {
      console.warn('[AI Analysis] No API key found, using fallback analysis');
    }

    // 4. Always use fallback if Gemini didn't work
    if (!analysis) {
      analysis = buildFallbackAnalysis(analyticsData);
    }

    analysis.generatedAt = new Date().toISOString();

    // 5. Save to database
    let insertedId = null;
    try {
      const [inserted] = await db
        .insert(aiAnalysisHistory)
        .values({
          headline: analysis.headline || 'Platform Analysis',
          overallScore: Number(analysis.overallScore) || 70,
          scoreLabel: analysis.scoreLabel || 'Good',
          analysisJson: analysis,
          dataSnapshotJson: analyticsData,
        })
        .returning();
      insertedId = inserted?.id;
      console.log('[AI Analysis] Saved to DB with id:', insertedId);
    } catch (dbInsertErr) {
      console.error('[AI Analysis] DB insert error:', dbInsertErr.message);
      // Don't fail the request — just return the analysis without saving
    }

    // 6. Fetch updated history
    let historyFormatted = [];
    try {
      const records = await db
        .select()
        .from(aiAnalysisHistory)
        .orderBy(desc(aiAnalysisHistory.createdAt))
        .limit(20);

      historyFormatted = records.map(item => ({
        id: item.id,
        headline: item.headline,
        overallScore: item.overallScore,
        scoreLabel: item.scoreLabel,
        generatedAt: item.createdAt,
        ...(item.analysisJson || {}),
      }));
    } catch (histErr) {
      console.error('[AI Analysis] History fetch error:', histErr.message);
    }

    return res.status(200).json({
      success: true,
      analysis: { id: insertedId, ...analysis },
      history: historyFormatted,
      dataSnapshot: analyticsData,
    });

  } catch (err) {
    console.error('[AI Analysis] POST handler error:', err.message, err.stack);
    return res.status(500).json({
      success: false,
      message: err.message || 'Server error',
    });
  }
}
