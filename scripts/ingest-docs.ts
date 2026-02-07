#!/usr/bin/env tsx

import path from 'path';
import { DocumentSource } from '../lib/ingestion/types';
import { fetchAllDocuments } from '../lib/ingestion/fetcher';
import { chunkAllDocuments } from '../lib/ingestion/chunker';
import { saveChunksToJson } from '../lib/ingestion/storage';

const DOCUMENT_SOURCES: DocumentSource[] = [
  {
    title: 'Installation',
    url: 'https://nextjs.org/docs/getting-started/installation',
  },
  {
    title: 'Routing Fundamentals',
    url: 'https://nextjs.org/docs/app/building-your-application/routing',
  },
  {
    title: 'Server Components',
    url: 'https://nextjs.org/docs/app/building-your-application/rendering/server-components',
  },
  {
    title: 'Client Components',
    url: 'https://nextjs.org/docs/app/building-your-application/rendering/client-components',
  },
  {
    title: 'Data Fetching',
    url: 'https://nextjs.org/docs/app/building-your-application/data-fetching',
  },
  {
    title: 'Caching',
    url: 'https://nextjs.org/docs/app/building-your-application/caching',
  },
  {
    title: 'Route Handlers',
    url: 'https://nextjs.org/docs/app/building-your-application/routing/route-handlers',
  },
  {
    title: 'Metadata',
    url: 'https://nextjs.org/docs/app/building-your-application/optimizing/metadata',
  },
];

async function main() {
  console.log('Starting Next.js Documentation Ingestion\n');
  console.log(`Fetching ${DOCUMENT_SOURCES.length} documents...\n`);

  try {
    // Step 1: Fetch all documents
    console.log('Step 1: Fetching documents...');
    const documents = await fetchAllDocuments(DOCUMENT_SOURCES);
    console.log(`Successfully fetched ${documents.size} documents\n`);

    // Step 2: Chunk documents
    console.log('Step 2: Chunking documents...');
    const chunks = await chunkAllDocuments(documents);
    console.log(`Created ${chunks.length} total chunks\n`);

    // Step 3: Save to JSON
    console.log('Step 3: Saving chunks...');
    const outputPath = path.join(process.cwd(), 'data', 'chunks.json');
    await saveChunksToJson(chunks, outputPath);

    console.log('\nIngestion complete!');
    console.log('\nNext steps:');
    console.log('1. Inspect chunks: open data/chunks.json');
    console.log('2. Verify chunk quality and boundaries');
    console.log('3. Proceed to Phase 2: Embedding generation');

  } catch (error) {
    console.error('\nIngestion failed:', error);
    process.exit(1);
  }
}

main();
