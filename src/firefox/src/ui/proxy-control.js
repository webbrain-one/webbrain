import { proxyPermissions } from '../network/proxy-permissions.js';

export const proxyApi = browser;
export function requestProxyAccess(selection) {
  return browser.permissions.request(proxyPermissions(selection));
}
