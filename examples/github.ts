import { mcpx } from 'mcpx-framework';

const server = mcpx({
  name: 'github',
  version: '0.1.0',
  description: 'GitHub API tools for issues, PRs, and repos',
});

server.tool({
  name: 'search_repos',
  description: 'Search GitHub repositories',
  parameters: {
    query: { type: 'string', description: 'Search query' },
    per_page: { type: 'number', description: 'Results per page (max 30)' },
  },
  handler: async ({ query, per_page = 10 }) => {
    const res = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=${per_page}`
    );
    const data = await res.json();
    const items = (data as any).items || [];
    return items.map((r: any) => ({
      name: r.full_name,
      stars: r.stargazers_count,
      description: r.description,
      url: r.html_url,
    }));
  },
});

server.tool({
  name: 'get_issue',
  description: 'Get a GitHub issue by repo and number',
  parameters: {
    owner: { type: 'string', description: 'Repository owner' },
    repo: { type: 'string', description: 'Repository name' },
    issue_number: { type: 'number', description: 'Issue number' },
  },
  handler: async ({ owner, repo, issue_number }) => {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${issue_number}`);
    const issue = await res.json() as any;
    return {
      title: issue.title,
      state: issue.state,
      body: issue.body?.slice(0, 500),
      url: issue.html_url,
    };
  },
});

server.start();
