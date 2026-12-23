export async function onRequest(context) {
  const path = new URL(context.request.url).pathname;
  // Block internal build tools, maintenance notes, demo notes and source maps
  const blocked = path.startsWith('/tools/') ||
    /(^|\/)(DEMO|README|部署说明|维护清单|内部)/i.test(path) ||
    path.endsWith('.map');
  if (blocked) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex, nofollow' },
    });
  }
  return context.next();
}
