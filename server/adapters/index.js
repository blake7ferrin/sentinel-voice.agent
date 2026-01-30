/**
 * CRM adapter selector.
 * Set CRM_PROVIDER to "housecall_pro" for Housecall Pro, or "generic" / leave unset for generic REST API.
 */

const provider = (process.env.CRM_PROVIDER ?? 'generic').toLowerCase().trim();

export async function getAdapter() {
  const mod = provider === 'housecall_pro'
    ? await import('./housecallPro.js')
    : await import('./generic.js');
  return {
    bookAppointment: mod.bookAppointment,
    submitLead: mod.submitLead,
    getServiceInfo: mod.getServiceInfo,
  };
}
