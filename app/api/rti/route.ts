import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { SEED_DEMO_REQUESTS, RtiRequestItem } from '@/data/mockData';
import { calculateResponseDueDate, isResponseOverdue, generateFirstAppealDraft } from '@/lib/firstAppeal';

import { classifyRtiQuestion } from '@/lib/classification';

// In-memory store for fallback mode when MongoDB is not connected
const inMemoryStore: Map<string, RtiRequestItem> = new Map();
SEED_DEMO_REQUESTS.forEach(req => inMemoryStore.set(req._id || 'req_demo_01', req));

let counter = 125;

function generateApplicationNumber(): string {
  const paddedNum = String(counter++).padStart(6, '0');
  return `RTI-DEMO-2026-${paddedNum}`;
}

// Evaluates 30-day response overdue status for an application
function evaluate30DayOverdueStatus(req: RtiRequestItem): RtiRequestItem {
  if (req.responseReceivedAt || req.status === 'RESPONSE_RECEIVED' || req.status === 'FIRST_APPEAL_SUBMITTED') {
    return req;
  }

  const subAt = req.submittedAt || req.createdAt;
  const overdue = isResponseOverdue(subAt, req.responseReceivedAt);

  if (overdue && req.status !== 'RESPONSE_OVERDUE' && req.status !== 'FIRST_APPEAL_SUBMITTED') {
    req.status = 'RESPONSE_OVERDUE';
    if (req.firstAppealEnabled && (!req.firstAppeal || req.firstAppeal.status === 'NOT_REQUIRED')) {
      const appealDraft = generateFirstAppealDraft(req);
      req.firstAppeal = {
        status: 'PREPARED',
        preparedAt: new Date().toISOString(),
        draft: appealDraft,
        grounds: 'No response was recorded within the statutory 30-day period under Section 19(1) of RTI Act 2005.'
      };

      // Add timeline entries if not present
      const hasOverdueEntry = (req.timeline || []).some(t => t.event.includes('30 days'));
      if (!hasOverdueEntry) {
        req.timeline = [
          ...(req.timeline || []),
          {
            event: 'Response not received within 30 days',
            timestamp: req.responseDueDate || calculateResponseDueDate(subAt),
            description: 'The 30-day statutory response period expired with no response recorded.'
          },
          {
            event: 'First Appeal Prepared',
            timestamp: new Date().toISOString(),
            description: 'First Appeal prepared automatically based on citizen preference.'
          }
        ];
      }
    }
  }

  return req;
}

export async function GET() {
  const db = await getDb();
  if (db) {
    try {
      const dbRequests = await db.collection('rti_requests').find({}).sort({ createdAt: -1 }).toArray();
      if (dbRequests && dbRequests.length > 0) {
        const processed = dbRequests.map(r => evaluate30DayOverdueStatus(r as unknown as RtiRequestItem));
        return NextResponse.json({ requests: processed });
      }
    } catch (err) {
      console.warn('DB fetch failed, fallback to in-memory store:', err);
    }
  }

  const requests = Array.from(inMemoryStore.values())
    .map(evaluate30DayOverdueStatus)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      originalRequest,
      improvedRequest,
      questions,
      department,
      authority,
      authorityRecord,
      payment,
      originalLanguage,
      preferredLanguage,
      originalInput,
      rtiLanguage,
      translatedQuestions,
      firstAppealEnabled
    } = body;

    // Validate required inputs
    if (!originalRequest || !originalRequest.trim()) {
      return NextResponse.json({ error: 'Original request content is required' }, { status: 400 });
    }
    if (!department || !department.trim()) {
      return NextResponse.json({ error: 'Target Ministry or Department is required' }, { status: 400 });
    }

    // Idempotency check
    const recentDuplicate = Array.from(inMemoryStore.values()).find(r =>
      r.originalRequest === originalRequest &&
      r.department === department &&
      (Date.now() - new Date(r.createdAt).getTime()) < 5000
    );
    if (recentDuplicate) {
      return NextResponse.json({ success: true, request: recentDuplicate, duplicate: true });
    }

    const applicationNumber = generateApplicationNumber();
    const nowIso = new Date().toISOString();
    const dueDateIso = calculateResponseDueDate(nowIso);
    const paidAt = payment?.status === 'SUCCESS' ? nowIso : null;

    const classInfo = classifyRtiQuestion(originalRequest);

    const newRti: RtiRequestItem = {
      _id: `req_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      userId: 'user_demo_01',
      title: title || originalRequest?.slice(0, 60) || 'RTI Application',
      originalRequest,
      improvedRequest: improvedRequest || originalRequest,
      questions: questions && questions.length > 0 ? questions : [originalRequest],
      originalLanguage: originalLanguage || 'English',
      preferredLanguage: preferredLanguage || 'English',
      originalInput: originalInput || originalRequest,
      rtiLanguage: rtiLanguage || 'English',
      translatedQuestions: translatedQuestions || undefined,
      department: department || 'Ministry of Home Affairs',
      authority: authority || `Public Information Officer, ${department}`,
      authorityRecord: authorityRecord || {
        name: department,
        type: 'Ministry',
        aiSuggested: false,
        citizenConfirmed: true
      },
      status: 'Under Processing',
      applicationNumber,
      referenceNumber: applicationNumber,
      questionClassification: classInfo.classification,
      specialAppealEligible: classInfo.isSpecialAppealEligible,
      specialAppealWindowDays: classInfo.appealWindowDays,
      matchedResponseId: classInfo.matchedItem?.response_id,
      payment: payment || {
        status: 'SUCCESS',
        amount: 10,
        method: 'UPI',
        transactionId: `DEMO-TXN-2026-${String(Math.floor(Math.random() * 900000) + 100000)}`
      },
      submittedAt: nowIso,
      responseDueDate: dueDateIso,
      responseReceivedAt: null,
      firstAppealEnabled: firstAppealEnabled !== false,
      firstAppeal: {
        status: 'NOT_REQUIRED'
      },
      timeline: [
        {
          event: 'Application Submitted',
          timestamp: nowIso,
          description: 'Your RTI application was recorded in the Central RTI portal system.'
        },
        ...(paidAt ? [{
          event: 'Payment Confirmed',
          timestamp: paidAt,
          description: `Central RTI application fee of ₹10 was confirmed. Transaction: ${payment?.transactionId || 'DEMO-TXN'}`
        }] : []),
        {
          event: 'Sent to Public Authority',
          timestamp: nowIso,
          description: `Your application has been forwarded to the designated Central Public Information Officer (CPIO) at ${department}.`
        },
        {
          event: 'Under Processing',
          timestamp: nowIso,
          description: 'The Central Public Authority is currently processing your request under the RTI Act, 2005.'
        }
      ],
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso
    };

    const db = await getDb();
    if (db) {
      try {
        await db.collection('rti_requests').insertOne(newRti as unknown as Document);
      } catch (err) {
        console.warn('DB save failed, using in-memory store:', err);
      }
    }

    inMemoryStore.set(newRti._id!, newRti);

    return NextResponse.json({ success: true, request: newRti });
  } catch (error) {
    console.error('RTI save error:', error);
    return NextResponse.json({ error: 'Failed to create RTI request' }, { status: 500 });
  }
}
