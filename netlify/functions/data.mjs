import { getStore } from '@netlify/blobs';

export default async () => {
  const data = await getStore({ name: 'ppdb', consistency: 'strong' }).get('ringkasan', { type: 'json' });
  return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
};
export const config = { path: '/api/data', method: 'GET' };
