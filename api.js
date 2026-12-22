// The static site uses an existing server for two data requests only.
// No sign-in cookies, referrer or visitor read endpoints are used here.
const service = 'https://krishna-kalyan.krishna-kaly-6516.chatgpt.site/api/';
export function api(route, options = {}) {
  if (!['comments', 'github'].includes(route)) throw new TypeError('Unsupported request');
  return fetch(new URL(route, service), {
    ...options,
    mode: 'cors',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error'
  });
}
