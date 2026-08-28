import { NextResponse } from 'next/server';

// Demo payment simulation — no real money ever processed
// Generates a fake transaction ID and simulates network delay

function generateDemoTransactionId(): string {
  const num = String(Math.floor(Math.random() * 900000) + 100000);
  return `DEMO-TXN-2026-${num}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function POST(request: Request) {
  try {
    const { method, amount, upiId, cardNumber, bank } = await request.json();

    // Validate method
    const validMethods = ['UPI', 'CARD', 'NET_BANKING'];
    if (!validMethods.includes(method)) {
      return NextResponse.json({ error: 'Invalid payment method' }, { status: 400 });
    }

    // Simulate network processing delay (800ms–1400ms)
    await sleep(800 + Math.floor(Math.random() * 600));

    // For demo: allow forced failure via query param for testing
    const url = new URL(request.url);
    const forceFail = url.searchParams.get('fail') === 'true';

    if (forceFail) {
      return NextResponse.json(
        {
          success: false,
          error: 'Payment could not be completed. No amount has been charged.'
        },
        { status: 402 }
      );
    }

    const transactionId = generateDemoTransactionId();

    return NextResponse.json({
      success: true,
      transactionId,
      amount: amount || 10,
      method,
      // Echo back sanitised (never store real card/UPI details)
      paymentRef: method === 'UPI'
        ? `UPI:${(upiId || 'demo@upi').slice(0, 10)}…`
        : method === 'CARD'
        ? `CARD:****${String(cardNumber || '').replace(/\s/g, '').slice(-4) || '1111'}`
        : `BANK:${bank || 'Demo Bank'}`,
      timestamp: new Date().toISOString(),
      message: 'Demo payment successful. No real money was charged.'
    });
  } catch (error) {
    console.error('Demo payment error:', error);
    return NextResponse.json(
      { success: false, error: 'Payment processing failed. Please try again.' },
      { status: 500 }
    );
  }
}
