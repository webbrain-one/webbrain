export function proxyPermissions(selection) {
  const permissions = ['proxy'];
  const data_collection = ['browsingActivity', 'websiteContent'];
  if (selection.username) {
    permissions.push('webRequestBlocking');
    data_collection.push('authenticationInfo');
  }
  return { permissions, data_collection };
}
