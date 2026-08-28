import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { SEED_DEMO_REQUESTS, RtiRequestItem } from '@/data/mockData';
import { calculateResponseDueDate, isResponseOverdue, generateFirstAppealDraft } from '@/lib/firstAppeal';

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

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  if (!id) {
    return NextResponse.json({ error: 'Application ID or number required' }, { status: 400 });
  }

  const db = await getDb();
  if (db) {
    try {
      const doc = await db.collection('rti_requests').findOne({
        $or: [
          { applicationNumber: id },
          { referenceNumber: id },
          { _id: id as unknown as import('mongodb').ObjectId }
        ]
      });
      if (doc) {
        const processed = evaluate30DayOverdueStatus(doc as unknown as RtiRequestItem);
        return NextResponse.json({ success: true, request: processed });
      }
    } catch (err) {
      console.warn('DB fetch by ID failed, falling back:', err);
    }
  }

  const found = SEED_DEMO_REQUESTS.find(
    r => r.applicationNumber === id || r.referenceNumber === id || r._id === id
  );

  if (found) {
    const processed = evaluate30DayOverdueStatus(found);
    return NextResponse.json({ success: true, request: processed });
  }

  return NextResponse.json({ error: 'Application not found' }, { status: 404 });
}
