import { PERMISSION_GATE_SESSION_OFF_KEY } from './agent/permission-gate.js';
import { visionProviderKind } from './providers/vision-capabilities.js';
import { baseModelNameSniffedVision, isOpenRouterLingVisionModel } from './providers/provider-compatibility.js';
import { DEFAULT_MODE, THEME_MODES } from './ui/theme.js';
import { providerIconFile } from './ui/provider-icons.js';

const BLUR_LEVELS = ['off', 'light', 'medium'];
const PREFERENCES = ['verboseMode', 'profileEnabled', 'inPageOverlayBlur', 'themeMode', 'askBeforeConsequentialActions'];
const invalid = () => ({ ok: false, error: 'Invalid settings change.' });

// Match the panel's provider picker. Each configured copy has its own runtime
// ID even when several entries use the same underlying model or provider.
// The logo belongs to the provider definition a copy was made from, the same
// rule providerDefinitionId() uses in Settings.
function providerBrandId(id, config) {
  return String(config?.sourceProviderId || config?.duplicateOf || id || '');
}

function modelOptions(providers) {
  const models = [
    { id: 'webbrain_cloud', label: 'Compass Light', model: '', icon: providerIconFile('webbrain_cloud') },
    { id: 'webbrain_cloud_max', label: 'Compass', model: '', icon: providerIconFile('webbrain_cloud_max') },
  ];
  for (const [id, config] of Object.entries(providers)) {
    if (id === 'webbrain_cloud' || id === 'webbrain_cloud_max' || config?.configured !== true) continue;
    const label = typeof config.label === 'string' ? config.label.trim() : '';
    const model = typeof config.model === 'string' ? config.model.trim() : '';
    models.push({ id, label: label || id, model, icon: providerIconFile(providerBrandId(id, config)) });
  }
  return models;
}

// Mirror toggledVisionProviderConfig in the side panel. An explicit switch
// changes only the provider's vision override, preserving credentials and
// automatic detection metadata in the manager.
function visionState(active, config) {
  const id = config.sourceProviderId || active;
  if (id === 'ollama' || visionProviderKind(id, config)) {
    const enabled = config.visionMode === 'on'
      || (config.visionMode === 'auto' && config.visionDetection?.supportsVision === true);
    return { enabled, useMode: true };
  }
  const router = [id, config.providerName].some(name => String(name || '').trim().toLowerCase() === 'openrouter');
  if (router || id === 'webbrain_companion') {
    const model = String(config.model || '');
    const enabled = config.visionMode === 'on' || (config.visionMode !== 'off' && (
      config.supportsVision === true || (config.supportsVision == null
        && ((router && isOpenRouterLingVisionModel(model)) || baseModelNameSniffedVision(model.toLowerCase())))
    ));
    return { enabled, useMode: true };
  }
  return { enabled: !!config.supportsVision, useMode: false };
}

async function setVision(call, providerId, useMode, enabled) {
  const config = useMode ? { visionMode: enabled ? 'on' : 'off' } : { supportsVision: enabled };
  await call('update_provider', { providerId, config });
}

export async function toggleVision(call) {
  const { providers, active } = await call('get_providers', { includeSidepanelOnly: true });
  if (!providers?.[active]) return { ok: false, error: 'Choose a provider first.' };
  const { enabled, useMode } = visionState(active, providers[active]);
  await setVision(call, active, useMode, !enabled);
  return { ok: true, content: enabled ? 'Vision off.' : 'Vision on.' };
}

// Only the fields constructed here may cross into the floating chat. Neither
// raw provider records nor settings data nor exception messages leave this module.
export async function overlaySettings({ call, storage, session, runtime, tabs }, change) {
  try {
    const { providers, active } = await call('get_providers', { includeSidepanelOnly: true });
    const models = modelOptions(providers);
    let model = models.some(item => item.id === active) ? active : 'webbrain_cloud';
    if (change !== undefined) {
      const { key, value } = change || {};
      switch (key) {
        case 'model':
          if (!models.some(item => item.id === value) || !providers[value]) return invalid();
          await call('set_active_provider', { providerId: value });
          model = value;
          break;
        case 'vision':
          if (typeof value !== 'boolean' || !providers[model] || model !== active) return invalid();
          await setVision(call, model, visionState(model, providers[model]).useMode, value);
          break;
        case 'verbose':
        case 'profile':
          if (typeof value !== 'boolean') return invalid();
          await storage.set(key === 'verbose' ? { verboseMode: value } : { profileEnabled: value });
          break;
        case 'blur':
          if (!BLUR_LEVELS.includes(value)) return invalid();
          await storage.set({ inPageOverlayBlur: value });
          break;
        case 'theme':
          if (!THEME_MODES.includes(value)) return invalid();
          await storage.set({ themeMode: value });
          break;
        case 'permissionGate':
          if (value !== true) return invalid();
          await storage.set({ askBeforeConsequentialActions: true });
          await session?.remove(PERMISSION_GATE_SESSION_OFF_KEY);
          break;
        case 'open':
          if (value === 'providers') await tabs.create({ url: runtime.getURL('src/ui/settings.html#llm') });
          else if (value === 'settings') await runtime.openOptionsPage();
          else return invalid();
          break;
        default:
          return invalid();
      }
    }
    const [prefs, skipped] = await Promise.all([
      storage.get(PREFERENCES),
      session?.get(PERMISSION_GATE_SESSION_OFF_KEY),
    ]);
    const settings = {
      models, model,
      vision: change?.key === 'vision' ? change.value : visionState(model, providers[model] || {}).enabled,
      verbose: prefs.verboseMode === true,
      profile: prefs.profileEnabled === true,
      blur: BLUR_LEVELS.includes(prefs.inPageOverlayBlur) ? prefs.inPageOverlayBlur : 'medium',
      theme: THEME_MODES.includes(prefs.themeMode) ? prefs.themeMode : DEFAULT_MODE,
      permissionGate: prefs.askBeforeConsequentialActions !== false && skipped?.[PERMISSION_GATE_SESSION_OFF_KEY] !== true,
    };
    return { ok: true, settings };
  } catch {
    return { ok: false, error: 'Could not load or update settings. Check your provider in Settings.' };
  }
}
