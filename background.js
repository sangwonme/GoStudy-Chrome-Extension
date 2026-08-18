async function syncRules() {
  const { sites = [] } = await chrome.storage.sync.get('sites');
  const current = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = current.map(r => r.id);
  const addRules = sites
    .filter(s => s.enabled)
    .map((s, i) => ({
      id: i + 1,
      priority: 1,
      action: { type: 'redirect', redirect: { extensionPath: '/blocked.html' } },
      condition: { urlFilter: `||${s.domain}^`, resourceTypes: ['main_frame'] },
    }));
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}

chrome.runtime.onInstalled.addListener(syncRules);
chrome.storage.onChanged.addListener(syncRules);
