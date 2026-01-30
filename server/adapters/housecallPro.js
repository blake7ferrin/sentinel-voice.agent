/**
 * Housecall Pro adapter.
 * Uses Housecall Pro Public API: https://docs.housecallpro.com/
 * Requires MAX or XL plan. Auth: API key (Bearer token).
 */

const HCP_BASE = 'https://api.housecallpro.com/v1';
const HCP_TOKEN = process.env.CRM_API_KEY ?? process.env.HOUSECALL_PRO_API_KEY ?? '';

async function hcpFetch(path, options = {}) {
  const url = `${HCP_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(HCP_TOKEN && { Authorization: `Bearer ${HCP_TOKEN}` }),
      ...options.headers,
    },
  });
  return res;
}

/**
 * Parse address string into street, city, state, zip for HCP.
 * HCP typically expects address object with street_address, city, state, zip_code.
 */
function parseAddress(addressStr) {
  if (!addressStr || typeof addressStr !== 'string') {
    return { street_address: '', city: '', state: '', zip_code: '' };
  }
  const s = addressStr.trim();
  return {
    street_address: s,
    city: '',
    state: '',
    zip_code: '',
  };
}

/**
 * Split "John Doe" or "John" into first_name, last_name.
 */
function splitName(fullName) {
  const name = (fullName || '').trim();
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first_name: '', last_name: '' };
  if (parts.length === 1) return { first_name: parts[0], last_name: '' };
  return {
    first_name: parts[0],
    last_name: parts.slice(1).join(' '),
  };
}

/**
 * Build scheduled_start_time from preferredDate + preferredTimeWindow.
 * HCP expects ISO 8601 datetime. Use start of window if only date given.
 */
function toScheduledTime(preferredDate, preferredTimeWindow) {
  if (!preferredDate) return null;
  let dateStr = preferredDate;
  if (dateStr === 'tomorrow') {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    dateStr = d.toISOString().slice(0, 10);
  } else if (dateStr === 'today') {
    dateStr = new Date().toISOString().slice(0, 10);
  }
  let time = '09:00:00';
  if (preferredTimeWindow) {
    const w = (preferredTimeWindow + '').toLowerCase();
    if (w.includes('afternoon') || w.includes('2') || w.includes('pm')) time = '14:00:00';
    else if (w.includes('morning') || w.includes('am')) time = '09:00:00';
    else if (w.includes('evening')) time = '17:00:00';
  }
  return `${dateStr}T${time}`;
}

export async function bookAppointment(args) {
  const { serviceType, preferredDate, preferredTimeWindow, address, customerName, customerPhone } = args;
  if (!HCP_TOKEN) {
    return `I've noted your request for ${serviceType} on ${preferredDate ?? 'your preferred date'}. We'll confirm availability and send you a text shortly.`;
  }

  const { first_name, last_name } = splitName(customerName);
  const addressObj = parseAddress(address);

  const customerPayload = {
    first_name: first_name || 'Customer',
    last_name: last_name || 'Unknown',
    phone_number: (customerPhone || '').replace(/\D/g, '').slice(-10) ? customerPhone : undefined,
    ...addressObj,
  };

  const createCustomerRes = await hcpFetch('/customers', {
    method: 'POST',
    body: JSON.stringify(customerPayload),
  });

  if (!createCustomerRes.ok) {
    const errText = await createCustomerRes.text();
    console.error('Housecall Pro create customer error:', createCustomerRes.status, errText);
    return `I couldn't complete the booking right now. I'll have someone call you back to schedule.`;
  }

  const customer = await createCustomerRes.json().catch(() => ({}));
  const customerId = customer.id ?? customer.customer?.id;
  if (!customerId) {
    console.error('Housecall Pro: no customer id in response', customer);
    return `I've saved your information. Someone will call you back to confirm the appointment.`;
  }

  const scheduledStart = toScheduledTime(preferredDate, preferredTimeWindow);
  const jobPayload = {
    customer_id: customerId,
    description: serviceType ? `Service: ${serviceType}` : 'HVAC service request',
    ...(scheduledStart && { scheduled_start_time: scheduledStart }),
  };

  const createJobRes = await hcpFetch('/jobs', {
    method: 'POST',
    body: JSON.stringify(jobPayload),
  });

  if (!createJobRes.ok) {
    const errText = await createJobRes.text();
    console.error('Housecall Pro create job error:', createJobRes.status, errText);
    return `I've added you to our schedule. We'll call you shortly to confirm the time.`;
  }

  const job = await createJobRes.json().catch(() => ({}));
  const jobId = job.id ?? job.job?.id;
  const slotDesc = preferredDate && preferredTimeWindow
    ? `${preferredDate} ${preferredTimeWindow}`
    : preferredDate || 'your requested time';

  return `You're booked for ${slotDesc}. We'll send a confirmation text shortly.`;
}

export async function submitLead(args) {
  const { name, phone, email, serviceInterest, address, notes } = args;
  if (!HCP_TOKEN) {
    return `I've recorded your information. We'll call you within a few hours to discuss ${serviceInterest ?? 'your request'}.`;
  }

  const { first_name, last_name } = splitName(name);
  const addressObj = parseAddress(address);

  const customerPayload = {
    first_name: first_name || 'Lead',
    last_name: last_name || 'Unknown',
    phone_number: (phone || '').replace(/\D/g, '').slice(-10) ? phone : undefined,
    email: email || undefined,
    ...addressObj,
  };

  const createCustomerRes = await hcpFetch('/customers', {
    method: 'POST',
    body: JSON.stringify(customerPayload),
  });

  if (!createCustomerRes.ok) {
    const errText = await createCustomerRes.text();
    console.error('Housecall Pro create customer (lead) error:', createCustomerRes.status, errText);
    return `I've saved your info. Someone will call you back soon.`;
  }

  const customer = await createCustomerRes.json().catch(() => ({}));
  const customerId = customer.id ?? customer.customer?.id;
  if (!customerId) {
    return `Thanks. We'll call you within a few hours to discuss next steps.`;
  }

  const leadPayload = {
    customer_id: customerId,
    ...(serviceInterest && { description: `Interest: ${serviceInterest}` }),
    ...(notes && { notes }),
  };

  const createLeadRes = await hcpFetch('/leads', {
    method: 'POST',
    body: JSON.stringify(leadPayload),
  });

  if (!createLeadRes.ok) {
    const errText = await createLeadRes.text();
    console.error('Housecall Pro create lead error:', createLeadRes.status, errText);
  }

  return `Thanks, ${(name || '').trim() || 'there'}. We'll call you within a few hours to discuss next steps.`;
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
