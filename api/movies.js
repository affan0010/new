const BASE = 'https://api.themoviedb.org/3';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

  const key = process.env.TMDB_API_KEY;
  if (!key) return res.status(503).json({ error: 'TMDB_API_KEY is not configured. Add it in Vercel Environment Variables.' });

  const action = String(req.query.action || 'trending');
  const allowed = new Set(['trending', 'popular', 'top-rated', 'search', 'details']);
  if (!allowed.has(action)) return res.status(400).json({ error: 'Unsupported movie action.' });

  let endpoint;
  if (action === 'trending') endpoint = '/trending/movie/week';
  else if (action === 'popular') endpoint = '/movie/popular';
  else if (action === 'top-rated') endpoint = '/movie/top_rated';
  else if (action === 'search') {
    const q = String(req.query.q || '').trim();
    if (!q || q.length > 100) return res.status(400).json({ error: 'Enter a search query under 100 characters.' });
    endpoint = '/search/movie?query=' + encodeURIComponent(q);
  } else {
    const id = String(req.query.id || '');
    if (!/^\d+$/.test(id)) return res.status(400).json({ error: 'A valid movie ID is required.' });
    endpoint = '/movie/' + id + '?append_to_response=videos,credits';
  }

  try {
    const separator = endpoint.includes('?') ? '&' : '?';
    const response = await fetch(BASE + endpoint + separator + 'api_key=' + encodeURIComponent(key));
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.status_message || 'TMDB request failed.' });
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: 'Could not reach TMDB. Please try again.' });
  }
};
