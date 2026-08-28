import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { SEED_DEMO_REQUESTS, RtiRequestItem } from '@/data/mockData';

let appealCounter = 128;

function generateAppealNumber(): string {
  const num = String(appealCounter++).padStart(6, '0');
  return `FA-DEMO-2026-${num}`;
}

export async function POST(request: Request) {
  try {
    const { id, updatedDraft, grounds } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Application ID is required' }, { status: 400 });
    }

    const appealNumber = generateAppealNumber();
    const nowIso = new Date().toISOString();

    const db = await getDb();
    let updatedApp: RtiRequestItem | null = null;

    if (db) {
      try {
        const result = await db.collection('rti_requests').findOneAndUpdate(
          {
            $or: [
              { applicationNumber: id },
              { referenceNumber: id },
              { _id: id }
            ]
          },
          {
            $set: {
              status: 'FIRST_APPEAL_SUBMITTED',
              'firstAppeal.status': 'SUBMITTED',
              'firstAppeal.submittedAt': nowIso,
              'firstAppeal.appealNumber': appealNumber,
              'firstAppeal.draft': updatedDraft || undefined,
              'firstAppeal.grounds': grounds || undefined,
              updatedAt: nowIso
            },
            $push: {
              timeline: {
                event: 'First Appeal Submitted',
                timestamp: nowIso,
                description: `Demo First Appeal (${appealNumber}) was submitted under Section 19(1) of RTI Act 2005.`
              }
            } as any
          },
          { returnDocument: 'after' }
        );

        if (result && result.value) {
          updatedApp = result.value as unknown as RtiRequestItem;
        }
      } catch (err) {
        console.warn('DB update for First Appeal failed, using fallback:', err);
      }
    }

    // In-memory fallback if DB not updated
    if (!updatedApp) {
      const found = SEED_DEMO_REQUESTS.find(
        r => r.applicationNumber === id || r.referenceNumber === id || r._id === id
      );

      if (found) {
        found.status = 'FIRST_APPEAL_SUBMITTED';
        found.firstAppeal = {
          ...found.firstAppeal,
          status: 'SUBMITTED',
          submittedAt: nowIso,
          appealNumber,
          draft: updatedDraft || found.firstAppeal?.draft,
          grounds: grounds || found.firstAppeal?.grounds
        };
        found.timeline = [
          ...(found.timeline || []),
          {
            event: 'First Appeal Submitted',
            timestamp: nowIso,
            description: `Demo First Appeal (${appealNumber}) was submitted under Section 19(1) of RTI Act 2005.`
          }
        ];
        found.updatedAt = nowIso;
        updatedApp = found;
      }
    }

    if (!updatedApp) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      appealNumber,
      message: 'Demo First Appeal submitted successfully. No real legal submission occurred.',
      request: updatedApp
    });
  } catch (error) {
    console.error('First Appeal API error:', error);
    return NextResponse.json({ error: 'Failed to submit First Appeal' }, { status: 500 });
  }
}
