// Firefox's native data-collection consent covers the text and attribution
// included in an opted-in research generation.
export const RESEARCH_DATA_COLLECTION = [
  'personallyIdentifyingInfo',
  'authenticationInfo',
  'personalCommunications',
  'websiteContent',
  'technicalAndInteraction',
];

// Call directly from the existing Help Improve switch's user gesture.
export async function requestVisualDataConsent() {
  try {
    return await browser.permissions.request({ data_collection: ['websiteContent', 'technicalAndInteraction'] });
  } catch {
    return false;
  }
}
