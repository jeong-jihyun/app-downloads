// GitHub 릴리스를 읽어 downloads.json을 만든다.
// 릴리스 태그 규칙: <앱 id>-v<버전>  (예: crypto-paper-trader-v1.2.0)
// 앱 id는 apps.json에 있는 id. 규칙에 맞지 않는 태그는 '기타'로 모은다.
import fs from 'node:fs';

const repo = process.env.GITHUB_REPOSITORY || 'jeong-jihyun/app-downloads';
const token = process.env.GITHUB_TOKEN;
const { apps } = JSON.parse(fs.readFileSync('apps.json', 'utf8'));

async function gh(path) {
  const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return res.json();
}

/** 파일 이름으로 종류 판단 */
export function kindOf(name) {
  const n = name.toLowerCase();
  if (n.endsWith('.apk') || n.endsWith('.aab')) return 'android';
  if (n.endsWith('.ipa')) return 'ios';
  if (n.endsWith('.exe') || n.endsWith('.msi') || n.endsWith('.msix')) return 'windows';
  if (n.endsWith('.dmg') || n.endsWith('.pkg')) return 'mac';
  if (n.endsWith('.appimage') || n.endsWith('.deb') || n.endsWith('.rpm')) return 'linux';
  if (n.endsWith('.crx') || (n.endsWith('.zip') && /(chrome|extension|확장)/.test(n))) return 'chrome';
  if (n.endsWith('.zip')) return 'zip';
  return 'file';
}

const releases = [];
for (let page = 1; page <= 10; page++) {
  const batch = await gh(`/releases?per_page=100&page=${page}`);
  releases.push(...batch);
  if (batch.length < 100) break;
}

const byId = new Map(apps.map((a) => [a.id, { ...a, releases: [] }]));
const others = { id: '_other', name: '기타', releases: [] };
// 가장 긴 id부터 맞춰 본다 (예: 'ai'가 'ai-contract-...'를 먼저 잡지 않도록)
const ids = [...byId.keys()].sort((a, b) => b.length - a.length);

for (const r of releases) {
  if (r.draft) continue;
  const tag = r.tag_name;
  // 포트폴리오 관리자에서 등록한 릴리스는 본문에 <!-- portfolio:slug --> 가 있다
  const marked = (r.body || '').match(/<!--\s*portfolio:([a-z0-9-]+)\s*-->/)?.[1];
  if (marked && !byId.has(marked)) {
    byId.set(marked, { id: marked, name: (r.name || marked).replace(/\s+v[0-9][^\s]*$/, ''), portfolioSlug: marked, releases: [] });
    ids.push(marked);
    ids.sort((a, b) => b.length - a.length);
  }
  const id = marked || ids.find((i) => tag === i || tag.startsWith(`${i}-v`) || tag.startsWith(`${i}@`));
  const version = id ? tag.slice(id.length).replace(/^[-@]v?/, '') || r.name || tag : tag;
  const entry = {
    tag,
    version,
    title: r.name || tag,
    notes: (r.body || '').replace(/<!--[\s\S]*?-->/g, '').trim().slice(0, 2000),
    prerelease: r.prerelease,
    publishedAt: r.published_at,
    url: r.html_url,
    files: r.assets.map((a) => ({
      name: a.name,
      kind: kindOf(a.name),
      size: a.size,
      url: a.browser_download_url,
      downloads: a.download_count,
      updatedAt: a.updated_at,
    })),
  };
  if (!entry.files.length) continue;
  (id ? byId.get(id) : others).releases.push(entry);
}

const list = [...byId.values(), others]
  .filter((a) => a.releases.length)
  .map((a) => ({ ...a, releases: a.releases.sort((x, y) => (y.publishedAt || '').localeCompare(x.publishedAt || '')) }));

const out = { repo, updatedAt: new Date().toISOString(), apps: list };
fs.writeFileSync('downloads.json', JSON.stringify(out, null, 2) + '\n');
console.log(`앱 ${list.length}개, 릴리스 ${list.reduce((n, a) => n + a.releases.length, 0)}개`);
