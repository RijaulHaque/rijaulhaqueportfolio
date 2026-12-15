// Vercel Serverless Function for permanent, global journal stats (views, likes, dislikes, shares).
// Uses Upstash Redis / Vercel KV REST API via environment variables:
//   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
//   (or Vercel KV aliases: KV_REST_API_URL + KV_REST_API_TOKEN)

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

async function redisPipeline(config, commands) {
  const res = await fetch(`${config.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Redis pipeline failed (${res.status}): ${text}`);
  }
  return res.json();
}

function parseHashResult(arr) {
  const stats = { views: 0, likes: 0, dislikes: 0, shares: 0 };
  if (!Array.isArray(arr)) return stats;
  for (let i = 0; i < arr.length; i += 2) {
    const field = arr[i];
    const val = Number(arr[i + 1]) || 0;
    if (field in stats) {
      stats[field] = Math.max(0, val);
    }
  }
  return stats;
}

export default async function handler(req, res) {
  const config = getRedisConfig();

  if (!config) {
    return res.status(200).json({
      persistent: false,
      stats: {},
      message: 'Redis not configured. Add Upstash Redis in Vercel Storage to enable global stats.',
    });
  }

  try {
    if (req.method === 'GET') {
      const idsParam = req.query?.ids || '';
      const ids = String(idsParam)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (ids.length === 0) {
        return res.status(200).json({ persistent: true, stats: {} });
      }

      const commands = ids.map((id) => ['HGETALL', `journal:entry:${id}`]);
      const results = await redisPipeline(config, commands);

      const stats = {};
      ids.forEach((id, idx) => {
        stats[id] = parseHashResult(results[idx]?.result);
      });

      return res.status(200).json({ persistent: true, stats });
    }

    if (req.method === 'POST') {
      const { entryId, action, prevVote } = req.body || {};
      if (!entryId || !action) {
        return res.status(400).json({ message: 'Missing entryId or action' });
      }

      const key = `journal:entry:${entryId}`;
      const commands = [];

      if (action === 'view') {
        commands.push(['HINCRBY', key, 'views', 1]);
      } else if (action === 'share') {
        commands.push(['HINCRBY', key, 'shares', 1]);
      } else if (action === 'vote') {
        // nextVote can be 'like', 'dislike', or null (when un-voting)
        const { nextVote } = req.body;
        if (prevVote === 'like' && nextVote !== 'like') {
          commands.push(['HINCRBY', key, 'likes', -1]);
        }
        if (prevVote === 'dislike' && nextVote !== 'dislike') {
          commands.push(['HINCRBY', key, 'dislikes', -1]);
        }
        if (nextVote === 'like' && prevVote !== 'like') {
          commands.push(['HINCRBY', key, 'likes', 1]);
        }
        if (nextVote === 'dislike' && prevVote !== 'dislike') {
          commands.push(['HINCRBY', key, 'dislikes', 1]);
        }
      } else {
        return res.status(400).json({ message: 'Invalid action' });
      }

      commands.push(['HGETALL', key]);
      const results = await redisPipeline(config, commands);
      const rawHash = results[results.length - 1]?.result;
      const stats = parseHashResult(rawHash);

      return res.status(200).json({ persistent: true, stats });
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Journal stats error:', error);
    return res.status(500).json({ message: 'Failed to process journal stats', error: error.message });
  }
}
