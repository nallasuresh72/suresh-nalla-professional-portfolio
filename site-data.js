// Loads the central editable profile data. Keep this compatibility filename for existing pages.
window.siteDataReady = fetch('/site-data.json', { cache: 'no-store' })
  .then(response => { if (!response.ok) throw new Error('Unable to load profile data'); return response.json(); })
  .then(data => { window.siteData = data; return data; });
