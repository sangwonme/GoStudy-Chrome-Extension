const listEl = document.getElementById('list');
const form = document.getElementById('add-form');
const input = document.getElementById('domain-input');

const DEFAULT_SITES = [
  { domain: 'youtube.com', enabled: true },
  { domain: 'pinterest.com', enabled: true },
  { domain: 'blog.naver.com', enabled: true },
];

async function getSites() {
  const { sites } = await chrome.storage.sync.get('sites');
  if (sites) return sites;
  await chrome.storage.sync.set({ sites: DEFAULT_SITES });
  return DEFAULT_SITES;
}

function render(sites) {
  listEl.innerHTML = '';
  sites.forEach((site, i) => {
    const li = document.createElement('li');

    const switchLabel = document.createElement('label');
    switchLabel.className = 'switch';
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = site.enabled;
    toggle.onchange = () => updateSite(i, { enabled: toggle.checked });
    const track = document.createElement('span');
    track.className = 'track';
    switchLabel.append(toggle, track);

    const label = document.createElement('span');
    label.textContent = site.domain;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove';
    removeBtn.textContent = '×';
    removeBtn.onclick = () => removeSite(i);

    li.append(switchLabel, label, removeBtn);
    listEl.append(li);
  });
}

async function updateSite(index, patch) {
  const sites = await getSites();
  sites[index] = { ...sites[index], ...patch };
  await chrome.storage.sync.set({ sites });
  render(sites);
}

async function removeSite(index) {
  const sites = await getSites();
  sites.splice(index, 1);
  await chrome.storage.sync.set({ sites });
  render(sites);
}

async function setAll(enabled) {
  const sites = (await getSites()).map(s => ({ ...s, enabled }));
  await chrome.storage.sync.set({ sites });
  render(sites);
}

document.getElementById('enable-all').onclick = () => setAll(true);
document.getElementById('disable-all').onclick = () => setAll(false);

form.onsubmit = async (e) => {
  e.preventDefault();
  const domain = input.value.trim().replace(/^https?:\/\//, '').split('/')[0];
  if (!domain) return;
  const sites = await getSites();
  sites.push({ domain, enabled: true });
  await chrome.storage.sync.set({ sites });
  input.value = '';
  render(sites);
};

getSites().then(render);
