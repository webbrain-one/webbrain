import { isResponsesModel, listKeyScopedCatalogModels } from './key-scoped-models.js';

export { isResponsesModel, listKeyScopedCatalogModels };

export async function listXinduModels(config, options = {}) {
  return listKeyScopedCatalogModels('xindu', config, options);
}
