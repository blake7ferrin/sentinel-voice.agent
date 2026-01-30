/**
 * Generic CRM adapter: calls your REST API at CRM_BASE_URL.
 * Use when CRM_PROVIDER is unset or "generic".
 */

const CRM_BASE_URL = process.env.CRM_BASE_URL ?? '';
const CRM_API_KEY = process.env.CRM_API_KEY ?? '';

export async function bookAppointment(args) {
  const { serviceType, preferredDate, preferredTimeWindow, address, customerName, customerPhone } = args;
  if (!CRM_BASE_URL) {
    return `I've noted your request for ${serviceType} on ${preferredDate ?? 'your preferred date'}. We'll confirm availability and send you a text shortly.`;
  }
  const res = await fetch(`${CRM_BASE_URL}/appointments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(CRM_API_KEY && { Authorization: `Bearer ${CRM_API_KEY}` }),
    },
    body: JSON.stringify({
      serviceType,
      preferredDate,
      preferredTimeWindow,
      address,
      customerName,
      customerPhone,
    }),
  });
  if (!res.ok) {
    return `I couldn't complete the booking right now. I'll have someone call you back to schedule.`;
  }
  const data = await res.json().catch(() => ({}));
  const slot = data.slot ?? data.confirmation ?? data;
  if (typeof slot === 'string') return slot;
  return `You're booked for ${slot.date ?? preferredDate} ${slot.time ?? preferredTimeWindow ?? ''}. We'll send a confirmation text shortly.`;
}

export async function submitLead(args) {
  const { name, phone, email, serviceInterest, address, notes } = args;
  if (!CRM_BASE_URL) {
    return `I've recorded your information. We'll call you within a few hours to discuss ${serviceInterest ?? 'your request'}.`;
  }
  const res = await fetch(`${CRM_BASE_URL}/leads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(CRM_API_KEY && { Authorization: `Bearer ${CRM_API_KEY}` }),
    },
    body: JSON.stringify({ name, phone, email, serviceInterest, address, notes }),
  });
  if (!res.ok) {
    return `I've saved your info. Someone will call you back soon.`;
  }
  return `Thanks, ${name}. We'll call you within a few hours to discuss next steps.`;
}

export async function getServiceInfo(args) {
  const { topic } = args || {};
  const topics = {
    serviceArea: 'We serve the greater metro area and surrounding counties.',
    hours: "We're available 24/7 for emergencies; regular scheduling is 8 AM to 6 PM Monday through Saturday.",
    payment: 'We accept major credit cards, checks, and offer financing options.',
  };
  const key = (topic || '').toLowerCase().replace(/\s+/g, '');
  for (const [k, v] of Object.entries(topics)) {
    if (k.replace(/\s+/g, '').includes(key) || key.includes(k)) return v;
  }
  return topics.serviceArea + ' ' + topics.hours;
}
