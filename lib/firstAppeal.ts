import { RtiRequestItem } from '@/data/mockData';

/**
 * Calculates the statutory 30-day response due date from submission date.
 * Handles month boundaries, year boundaries, and leap years.
 */
export function calculateResponseDueDate(submittedAtIso: string): string {
  const date = new Date(submittedAtIso);
  // Add 30 days
  date.setDate(date.getDate() + 30);
  return date.toISOString();
}

/**
 * Checks if an application has exceeded the statutory 30-day response deadline.
 */
export function isResponseOverdue(submittedAtIso: string, responseReceivedAt?: string | null): boolean {
  if (responseReceivedAt) return false;
  const dueDate = new Date(calculateResponseDueDate(submittedAtIso));
  return Date.now() > dueDate.getTime();
}

/**
 * Generates a formal First Appeal document under Section 19(1) of the RTI Act, 2005.
 */
export function generateFirstAppealDraft(app: RtiRequestItem): string {
  const subDate = new Date(app.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const dueDate = new Date(app.responseDueDate || calculateResponseDueDate(app.createdAt)).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const appNo = app.applicationNumber || app.referenceNumber || 'RTI-DEMO-2026-000000';
  const dept = app.department || 'Central Public Authority';
  const officer = app.authority || `First Appellate Authority, ${dept}`;

  const questionsList = (app.questions && app.questions.length > 0 ? app.questions : [app.originalRequest])
    .map((q, i) => `${i + 1}. ${q}`)
    .join('\n');

  return `FIRST APPEAL UNDER SECTION 19(1) OF THE RIGHT TO INFORMATION ACT, 2005

To,
The First Appellate Authority,
${dept}
Government of India

1. Details of Appellant:
   Name: Rajesh Kumar (Demo Citizen)
   Address: 123 Demo Colony, New Delhi

2. Details of Original RTI Application:
   Application Reference Number: ${appNo}
   Date of Submission: ${subDate}
   Statutory 30-Day Response Due Date: ${dueDate}
   Target Public Information Officer (CPIO): ${officer}

3. Grounds for First Appeal:
   NO RESPONSE RECORDED WITHIN THE 30-DAY STATUTORY PERIOD.
   The appellant filed the aforementioned RTI application on ${subDate}. Under Section 7(1) of the RTI Act 2005, the designated Central Public Information Officer (CPIO) was required to provide the requested information within 30 days (by ${dueDate}). No response or decision has been received as of date.

4. Original Information Requested:
${questionsList}

5. Prayer / Relief Sought:
   The appellant humbly prays that the First Appellate Authority direct the CPIO to provide certified copies of all requested information immediately and free of charge as per Section 7(6) of the RTI Act 2005.

Date: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
Place: New Delhi
Signature of Appellant: [Rajesh Kumar - Demo Submission]`;
}
