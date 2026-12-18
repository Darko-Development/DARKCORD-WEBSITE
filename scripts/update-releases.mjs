import { writeFile } from 'node:fs/promises';

const OWNER = 'Darko-Development';
const REPOSITORIES = ['DARKCORD', 'DARKCORD-PHOENIX', 'DARKCORD-MOBILE'];
const token = process.env.GITHUB_TOKEN;

if (!token) {
  throw new Error('GITHUB_TOKEN is required to generate the release snapshot.');
}

async function githubJson(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28'
    }
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} for ${path}`);
  }
  return response.json();
}

function releaseSnapshot(release) {
  return {
    tag_name: release.tag_name,
    name: release.name,
    html_url: release.html_url,
    published_at: release.published_at,
    created_at: release.created_at,
    prerelease: Boolean(release.prerelease),
    assets: Array.isArray(release.assets)
      ? release.assets.map(asset => ({
          name: asset.name,
          browser_download_url: asset.browser_download_url
        }))
      : []
  };
}

async function repositorySnapshot(repository) {
  const base = `/repos/${OWNER}/${repository}`;
  const releases = await githubJson(`${base}/releases?per_page=1`);
  const release = Array.isArray(releases) ? releases.find(item => !item.draft) : null;
  if (release) {
    return { source: 'release', release: releaseSnapshot(release) };
  }

  const tags = await githubJson(`${base}/tags?per_page=1`);
  if (Array.isArray(tags) && tags.length) {
    return { source: 'tag', tag: { name: tags[0].name } };
  }

  return { source: 'empty' };
}

const snapshots = await Promise.all(REPOSITORIES.map(repositorySnapshot));
const repositories = Object.fromEntries(REPOSITORIES.map((repository, index) => [repository, snapshots[index]]));
const output = {
  generated_at: new Date().toISOString(),
  repositories
};

await writeFile('releases-v2.json', `${JSON.stringify(output, null, 2)}\n`);
