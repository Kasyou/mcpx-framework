import { mcpx } from 'mcpx-framework';

const server = mcpx({
  name: 'web-fetch',
  version: '0.1.0',
  description: 'Fetch URLs and return content — useful for giving Claude web access',
});

server.tool({
  name: 'fetch_url',
  description: 'Fetch content from a URL',
  parameters: {
    url: { type: 'string', description: 'URL to fetch' },
  },
  handler: async ({ url }) => {
    const res = await fetch(url);
    const contentType = res.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const json = await res.json();
      return JSON.stringify(json, null, 2);
    }

    const html = await res.text();

    // Basic HTML → text (strip tags, normalize whitespace)
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 8000);

    return {
      content: [{ type: 'text', text }],
    };
  },
});

server.tool({
  name: 'fetch_headers',
  description: 'Check HTTP headers for a URL (HEAD request)',
  parameters: {
    url: { type: 'string', description: 'URL to check' },
  },
  handler: async ({ url }) => {
    const res = await fetch(url, { method: 'HEAD' });
    const headers: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headers[key] = value;
    });
    return {
      status: res.status,
      statusText: res.statusText,
      headers,
    };
  },
});

server.start();
