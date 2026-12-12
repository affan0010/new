const API = 'https://archive.org';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
  const action = String(req.query.action || 'search');

  try {
    if (action === 'search') {
      const q = String(req.query.q || 'public domain classic films').trim().slice(0, 90);
      const params = new URLSearchParams();
      params.set('q', 'mediatype:movies AND title:(' + q.replace(/[()+\[\]{}"]/g, ' ') + ')');
      ['identifier', 'title', 'description', 'year', 'creator', 'licenseurl', 'rights'].forEach(field => params.append('fl[]', field));
      params.set('rows', '12');
      params.set('output', 'json');
      const response = await fetch(API + '/advancedsearch.php?' + params.toString());
      if (!response.ok) return res.status(502).json({ error: 'Archive search is temporarily unavailable.' });
      const data = await response.json();
      const results = (data.response?.docs || []).map(item => ({
        ...item,
        archiveUrl: 'https://archive.org/details/' + encodeURIComponent(item.identifier)
      }));
      return res.status(200).json({ total: data.response?.numFound || 0, results });
    }

    if (action === 'details') {
      const identifier = String(req.query.id || '');
      if (!/^[a-zA-Z0-9._-]+$/.test(identifier)) return res.status(400).json({ error: 'Invalid archive identifier.' });
      const response = await fetch(API + '/metadata/' + encodeURIComponent(identifier));
      if (!response.ok) return res.status(404).json({ error: 'Archive item not found.' });
      const data = await response.json();
      if (!data.metadata) return res.status(404).json({ error: 'Archive item not found.' });
      const files = (data.files || []).filter(file => /\.(mp4|webm|ogv)$/i.test(file.name || '')).map(file => ({
        name: file.name,
        format: file.format || '',
        size: file.size || null,
        url: API + '/download/' + encodeURIComponent(identifier) + '/' + file.name.split('/').map(encodeURIComponent).join('/')
      }));
      return res.status(200).json({
        identifier,
        title: data.metadata.title || identifier,
        description: data.metadata.description || '',
        year: data.metadata.year || data.metadata.date || '',
        creator: data.metadata.creator || '',
        licenseurl: data.metadata.licenseurl || '',
        rights: data.metadata.rights || '',
        archiveUrl: 'https://archive.org/details/' + encodeURIComponent(identifier),
        videoFiles: files
      });
    }
    return res.status(400).json({ error: 'Unsupported archive action.' });
  } catch {
    return res.status(502).json({ error: 'Internet Archive is temporarily unavailable.' });
  }
};
