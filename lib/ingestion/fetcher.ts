import axios from 'axios';
import * as cheerio from 'cheerio';
import { DocumentSource } from './types';

export async function fetchDocumentContent(source: DocumentSource): Promise<string> {
  try {
    console.log(`Fetching: ${source.url}`);

    const response = await axios.get(source.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NextJsDocBot/1.0)',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Remove navigation, headers, footers
    $('nav').remove();
    $('header').remove();
    $('footer').remove();
    $('.sidebar').remove();

    // Extract main content
    const articleContent = $('article').text() || $('main').text() || $('body').text();

    // Clean up whitespace
    const cleanedContent = articleContent
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, '\n\n')
      .trim();

    console.log(`Fetched ${cleanedContent.length} characters from ${source.title}`);
    return cleanedContent;

  } catch (error) {
    console.error(`Error fetching ${source.url}:`, error);
    throw new Error(`Failed to fetch ${source.title}: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function fetchAllDocuments(sources: DocumentSource[]): Promise<Map<DocumentSource, string>> {
  const results = new Map<DocumentSource, string>();

  for (const source of sources) {
    try {
      const content = await fetchDocumentContent(source);
      results.set(source, content);

      // Rate limiting: 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      console.error(`Skipping ${source.title} due to error`);
    }
  }

  return results;
}
