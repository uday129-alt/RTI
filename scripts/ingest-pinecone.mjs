import fs from 'fs';
import path from 'path';
import { Pinecone } from '@pinecone-database/pinecone';

// Parse .env manually if process.env isn't populated
function loadEnv() {
  try {
    const envPath = path.join(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf-8');
      content.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
          const parts = trimmed.split('=');
          const key = parts[0].trim();
          const val = parts.slice(1).join('=').trim();
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      });
    }
  } catch (err) {
    console.warn('Could not read .env file:', err);
  }
}

loadEnv();

const apiKey = process.env.PINECONE_API_KEY || '';
const indexName = process.env.PINECONE_INDEX || 'rti-responses';
const namespaceName = process.env.PINECONE_NAMESPACE || 'default';

console.log('----------------------------------------------------');
console.log('Pinecone Vector Ingestion Script for RTI Responses');
console.log('----------------------------------------------------');
console.log(`Index Name: ${indexName}`);
console.log(`Namespace: ${namespaceName}`);
console.log(`API Key configured: ${apiKey ? 'YES (' + apiKey.slice(0, 8) + '...)' : 'NO'}`);
console.log('----------------------------------------------------');

function getPopularityLevel(peopleAsked) {
  if (peopleAsked <= 1) return 'New Question';
  if (peopleAsked <= 9) return 'Occasionally Asked';
  if (peopleAsked <= 49) return 'Frequently Asked';
  if (peopleAsked <= 199) return 'Highly Asked';
  return 'Most Asked';
}

function parseCsv(content) {
  const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  const parseLine = (line) => {
    const fields = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        fields.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    fields.push(current.trim());
    return fields;
  };

  const records = [];
  for (let i = 1; i < lines.length; i++) {
    const fields = parseLine(lines[i]);
    if (fields.length >= 10) {
      const peopleAskedNum = fields[10] ? parseInt(fields[10], 10) || 124 : 124;
      const popularityLevel = fields[11] || getPopularityLevel(peopleAskedNum);

      records.push({
        response_id: fields[0],
        question: fields[1],
        answer: fields[2],
        department: fields[3],
        government_level: fields[4],
        jurisdiction: fields[5],
        response_date: fields[6],
        category: fields[7],
        document_url: fields[8],
        verified: fields[9].toLowerCase() === 'true',
        people_asked: peopleAskedNum,
        popularity_level: popularityLevel
      });
    }
  }
  return records;
}

// Pseudo-feature vector for fallback or index setup testing
function createFallbackVector(text, dimensions = 384) {
  const vector = new Array(dimensions).fill(0);
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 1);

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    let hash = 0;
    for (let j = 0; j < word.length; j++) {
      hash = (hash << 5) - hash + word.charCodeAt(j);
      hash |= 0;
    }
    const idx = Math.abs(hash) % dimensions;
    vector[idx] += 1.0;
  }

  let norm = 0;
  for (let i = 0; i < dimensions; i++) norm += vector[i] * vector[i];
  norm = Math.sqrt(norm);

  if (norm > 0) {
    for (let i = 0; i < dimensions; i++) vector[i] /= norm;
  }
  return vector;
}

async function runIngestion() {
  const csvPath = path.join(process.cwd(), 'data', 'mock_india_central_rti_responses_100.csv');
  if (!fs.existsSync(csvPath)) {
    console.error(`Error: CSV file not found at ${csvPath}`);
    process.exit(1);
  }

  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const records = parseCsv(csvContent);
  console.log(`Loaded ${records.length} records from mock_india_central_rti_responses_100.csv`);

  if (records.length === 0) {
    console.error('Error: No valid records parsed from CSV.');
    process.exit(1);
  }

  if (!apiKey || apiKey.includes('your_pinecone_api_key')) {
    console.log('\n[NOTICE] PINECONE_API_KEY is not set or contains placeholder.');
    console.log('Skipping remote Pinecone upsert. The application will use local semantic matching mode.');
    console.log('To connect to Pinecone, add your PINECONE_API_KEY in .env and run this script again.');
    process.exit(0);
  }

  try {
    const pc = new Pinecone({ apiKey });

    // Verify or create index if needed
    const indexesObj = await pc.listIndexes();
    const existingIndexNames = (indexesObj.indexes || []).map(idx => idx.name);

    if (!existingIndexNames.includes(indexName)) {
      console.log(`Pinecone index "${indexName}" does not exist. Creating serverless index...`);
      await pc.createIndex({
        name: indexName,
        dimension: 1024,
        metric: 'cosine',
        spec: {
          serverless: {
            cloud: 'aws',
            region: 'us-east-1'
          }
        }
      });
      console.log(`Index "${indexName}" created successfully! Waiting for initialization...`);
      await new Promise(resolve => setTimeout(resolve, 8000));
    } else {
      console.log(`Found existing Pinecone index: "${indexName}"`);
    }

    const index = pc.index(indexName);

    console.log('\nGenerating embeddings for RTI records...');
    const textBatch = records.map(r =>
      `Question: ${r.question} | Answer: ${r.answer} | Department: ${r.department} | Category: ${r.category} | State: ${r.jurisdiction} | People Asked: ${r.people_asked}`
    );

    let vectors = [];

    try {
      const embedRes = await pc.inference.embed({
        model: 'multilingual-e5-large',
        inputs: textBatch,
        parameters: { input_type: 'passage', truncate: 'END' }
      });

      if (embedRes && embedRes.data && embedRes.data.length === records.length) {
        vectors = embedRes.data.map(d => d.values);
        console.log(`Successfully generated ${vectors.length} embeddings using model 'multilingual-e5-large'.`);
      }
    } catch (err) {
      console.warn('Pinecone inference model failed, attempting fallback embeddings:', err.message);
      try {
        const fallbackRes = await pc.inference.embed({
          model: 'bge-small-en-v1.5',
          inputs: textBatch,
          parameters: { input_type: 'passage', truncate: 'END' }
        });
        if (fallbackRes && fallbackRes.data && fallbackRes.data.length === records.length) {
          vectors = fallbackRes.data.map(d => d.values);
          console.log(`Generated ${vectors.length} embeddings using model 'bge-small-en-v1.5'.`);
        }
      } catch (e2) {
        console.warn('Pinecone embedding API unavailable. Generating local embeddings for vectors:', e2.message);
        vectors = textBatch.map(txt => createFallbackVector(txt, 1024));
      }
    }

    if (vectors.length !== records.length) {
      console.error('Vector length mismatch. Ingestion aborted.');
      process.exit(1);
    }

    // Prepare vector upsert batch
    const upsertBatch = records.map((r, i) => ({
      id: r.response_id,
      values: vectors[i],
      metadata: {
        response_id: r.response_id,
        question: r.question,
        answer: r.answer,
        department: r.department,
        government_level: r.government_level,
        state: r.jurisdiction,
        response_date: r.response_date,
        category: r.category,
        document_url: r.document_url,
        verified: r.verified,
        people_asked: r.people_asked,
        popularity_level: r.popularity_level
      }
    }));

    console.log(`Upserting ${upsertBatch.length} vectors to namespace "${namespaceName}"...`);
    
    const chunkSize = 50;
    for (let i = 0; i < upsertBatch.length; i += chunkSize) {
      const chunk = upsertBatch.slice(i, i + chunkSize);
      await index.namespace(namespaceName).upsert(chunk);
      console.log(`  Upserted ${i + chunk.length} / ${upsertBatch.length} vectors.`);
    }

    console.log('----------------------------------------------------');
    console.log(' SUCCESS: Pinecone CSV Data Ingestion Completed!');
    console.log(` Total ${records.length} RTI responses indexed successfully.`);
    console.log('----------------------------------------------------');

  } catch (error) {
    console.error('Ingestion failed with error:', error);
    process.exit(1);
  }
}

runIngestion();
