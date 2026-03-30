#!/usr/bin/env tsx

import * as readline from 'readline';
import { VectorStore, RetrievalResponse } from '../lib/vector-store';

function displayResults(response: RetrievalResponse): void {
  console.log('\n' + '='.repeat(80));
  console.log(`Query: "${response.query}"`);
  console.log(`Searched: ${response.totalSearched} embeddings`);
  console.log(`Processing time: ${response.processingTime}ms`);
  console.log('='.repeat(80));

  response.results.forEach((result, index) => {
    console.log(`\n[${index + 1}] Similarity: ${result.similarity.toFixed(4)}`);
    console.log(`Source: ${result.metadata.source}`);
    console.log(`URL: ${result.metadata.url}`);
    console.log(`\nText preview (first 200 chars):`);
    console.log(
      result.text.substring(0, 200) +
        (result.text.length > 200 ? '...' : '')
    );
    console.log('-'.repeat(80));
  });
}

async function runSingleQuery(
  vectorStore: VectorStore,
  query: string
): Promise<void> {
  try {
    const response = await vectorStore.retrieveRelevantChunks(query, 5);
    displayResults(response);
  } catch (error) {
    console.error(
      '\nError:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    process.exit(1);
  }
}

async function runInteractiveMode(vectorStore: VectorStore): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('\n🔍 Interactive Retrieval Test');
  console.log(
    'Type your query and press Enter. Type "exit" or "quit" to stop.\n'
  );

  const askQuestion = (): void => {
    rl.question('Query> ', async (query) => {
      const trimmedQuery = query.trim();

      if (trimmedQuery === 'exit' || trimmedQuery === 'quit') {
        console.log('\nGoodbye!');
        rl.close();
        return;
      }

      if (!trimmedQuery) {
        askQuestion();
        return;
      }

      try {
        const response = await vectorStore.retrieveRelevantChunks(
          trimmedQuery,
          3
        );
        displayResults(response);
      } catch (error) {
        console.error(
          '\nError:',
          error instanceof Error ? error.message : 'Unknown error'
        );
      }

      console.log('\n');
      askQuestion();
    });
  };

  askQuestion();
}

async function main() {
  console.log('🚀 Vector Store Retrieval Test\n');

  try {
    const vectorStore = new VectorStore();

    const query = process.argv.slice(2).join(' ').trim();

    if (query) {
      await runSingleQuery(vectorStore, query);
    } else {
      await runInteractiveMode(vectorStore);
    }
  } catch (error) {
    console.error(
      '\nFatal error:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    process.exit(1);
  }
}

main();
