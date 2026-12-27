import { listAdapters, listAdapterWorkflowProfiles } from './adapters.js';
import { OTP_EMAIL_SKILL_ID } from './otp-email-tool.js';
import { buildSkillToolDefinitions } from './skills.js';
import { getToolsForMode } from './tools.js';

// Inventory for a new run. Never return a page, grant, provider name, skill
// body, custom skill identifier or tool definition over the bridge.
export async function browserCapabilities(agent, { api, tabRecording }) {
  const [settings, tabs, skipPrompts] = await Promise.all([
    api.storage.local.get(['scheduledTasksEnabled', 'useSiteAdapters', 'tracingEnabled']),
    api.tabs.query({ active: true, lastFocusedWindow: true }).catch(() => []),
    agent._ensureGateSetting({ force: true }),
  ]);
  const current = agent.conversationModes.get(tabs[0]?.id);
  const adapters = settings.useSiteAdapters !== false;
  const platforms = {};
  if (adapters) {
    for (const { name } of listAdapters()) platforms[name] = [];
    for (const { name, jobs } of listAdapterWorkflowProfiles()) platforms[name] = jobs;
  }

  let provider;
  try { provider = agent.providerManager.getActive(); } catch { /* unconfigured */ }
  const tier = provider ? agent._resolvePromptTier(provider) : null;
  const modes = !provider ? [] : tier === 'compact' ? ['ask', 'act'] : ['ask', 'act', 'dev'];
  const tools = {};
  const skills = {};
  const vision = provider && agent._visionToolOptions(null, 'act');
  for (const mode of modes) {
    const eligible = agent._eligibleSkills(mode, tier);
    skills[mode] = {
      built_in: eligible.filter(skill => skill.sourceType === 'built-in').map(skill => skill.id),
      custom_count: eligible.filter(skill => skill.sourceType !== 'built-in').length,
    };
    // Include loadable skills, including tools restricted to a known adapter.
    const sites = new Set(['']);
    for (const skill of eligible) {
      for (const tool of skill.tools) {
        for (const site of tool.siteAdapters || []) {
          if (Object.hasOwn(platforms, site)) sites.add(site);
        }
      }
    }
    const skillTools = [...sites].flatMap(siteAdapter =>
      buildSkillToolDefinitions(eligible, { mode, tier, siteAdapter }));
    const definitions = getToolsForMode(mode, {
      tier, skillTools, skillLoaderTool: agent._skillLoaderDefinition(mode, tier),
      otpEmailSkillActive: eligible.some(skill => skill.id === OTP_EMAIL_SKILL_ID),
      browserBatchEnabled: agent.browserBatchEnabled,
      strictSecretMode: agent.strictSecretMode,
      imageGenConfigured: agent.imageGenConfigured,
      researchEscalationEnabled: agent.researchEscalationEnabled,
      webMcpAvailable: agent.webMcpEnabled === true,
      vision: mode === 'act' && vision,
    });
    tools[mode] = definitions.map(tool => tool.function.name)
      .filter(name => settings.scheduledTasksEnabled !== false || !['schedule_task', 'schedule_resume'].includes(name));
  }
  const names = new Set(Object.values(tools).flat());
  return {
    modes, current_mode: modes.includes(current) ? current : null, tools, skills, platforms,
    features: {
      vision: !!vision, pdf_reading: names.has('read_pdf'),
      youtube_transcript: names.has('read_youtube_transcript'),
      video_download: names.has('download_public_media') && agent.canOfferVideoDownloadOptions(null),
      scheduled_tasks: names.has('schedule_task'), workflow_recording: settings.tracingEnabled === true,
      tab_recording: tabRecording, site_adapters: adapters, web_mcp: names.has('list_webmcp_tools'),
      image_generation: names.has('generate_image'), browser_batch: names.has('browser_batch'),
      research_escalation: names.has('delegate_research'),
    },
    permissions: { prompt_for_actions: !skipPrompts, strict_secret_mode: !!agent.strictSecretMode },
  };
}
