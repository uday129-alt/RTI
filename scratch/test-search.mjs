import { searchPublicSources } from '../lib/search.js';
import { SEED_PUBLIC_SOURCES } from '../data/mockData.js';

const queries = [
  "How much was spent under PM-KISAN scheme?",
  "How much was spent on repairing roads in my village?",
  "What was allocated to Indian Railways in 2025?",
  "How much money was spent on cybercrime in India during 2025?"
];

async function run() {
  for (const q of queries) {
    console.log(`\n==================================================`);
    console.log(`QUERY: "${q}"`);
    console.log(`==================================================`);
    
    // Direct match test
    const res = await searchPublicSources(q);
    res.sources.forEach((s, idx) => {
      console.log(`[${idx + 1}] ${s.sourceName} (${s.department}) - Score: ${s.score}`);
      console.log(`    URL: ${s.officialUrl}`);
      console.log(`    Reason: ${s.matchReason}`);
    });
  }
}

run().catch(console.error);
