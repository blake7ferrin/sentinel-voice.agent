export function buildToolSpecs({ serverUrl }) {
  if (!serverUrl) {
    throw new Error('Missing serverUrl for tools. Set VAPI_SERVER_URL or VAPI_TOOL_SERVER_URL.');
  }

  return [
    {
      type: 'function',
      function: {
        name: 'book_appointment',
        description: 'Book an HVAC service appointment or check availability.',
        parameters: {
          type: 'object',
          properties: {
            serviceType: { type: 'string', description: 'repair, maintenance, installation, emergency' },
            preferredDate: { type: 'string', description: 'Preferred date (e.g. 2025-02-01 or "tomorrow")' },
            preferredTimeWindow: { type: 'string', description: 'morning, afternoon, 2-4 PM' },
            address: { type: 'string', description: 'Full service address' },
            customerName: { type: 'string', description: "Caller's name" },
            customerPhone: { type: 'string', description: "Caller's phone (E.164 preferred)" },
          },
          required: ['serviceType', 'address', 'customerName', 'customerPhone'],
        },
      },
      server: { url: serverUrl },
    },
    {
      type: 'function',
      function: {
        name: 'check_availability',
        description: 'Check availability or book an HVAC service appointment.',
        parameters: {
          type: 'object',
          properties: {
            serviceType: { type: 'string', description: 'repair, maintenance, installation, emergency' },
            preferredDate: { type: 'string', description: 'Preferred date (e.g. 2025-02-01 or "tomorrow")' },
            preferredTimeWindow: { type: 'string', description: 'morning, afternoon, 2-4 PM' },
            address: { type: 'string', description: 'Full service address' },
            customerName: { type: 'string', description: "Caller's name" },
            customerPhone: { type: 'string', description: "Caller's phone (E.164 preferred)" },
          },
          required: ['serviceType', 'address', 'customerName', 'customerPhone'],
        },
      },
      server: { url: serverUrl },
    },
    {
      type: 'function',
      function: {
        name: 'submit_lead',
        description: 'Submit a lead or quote request.',
        parameters: {
          type: 'object',
          properties: {
            name: { type: 'string', description: "Caller's name" },
            phone: { type: 'string', description: "Caller's phone" },
            email: { type: 'string', description: "Caller's email" },
            serviceInterest: { type: 'string', description: 'new AC, furnace repair' },
            address: { type: 'string', description: 'Service address' },
            notes: { type: 'string', description: 'Additional notes' },
          },
          required: ['name', 'phone'],
        },
      },
      server: { url: serverUrl },
    },
    {
      type: 'function',
      function: {
        name: 'request_quote',
        description: 'Request a quote or estimate without booking yet.',
        parameters: {
          type: 'object',
          properties: {
            name: { type: 'string', description: "Caller's name" },
            phone: { type: 'string', description: "Caller's phone" },
            email: { type: 'string', description: "Caller's email" },
            serviceInterest: { type: 'string', description: 'new AC, furnace repair' },
            address: { type: 'string', description: 'Service address' },
            notes: { type: 'string', description: 'Additional notes' },
          },
          required: ['name', 'phone'],
        },
      },
      server: { url: serverUrl },
    },
    {
      type: 'function',
      function: {
        name: 'get_service_info',
        description: 'Return service area, hours, payment options, or FAQ info.',
        parameters: {
          type: 'object',
          properties: {
            topic: { type: 'string', description: 'serviceArea, hours, payment' },
          },
          required: [],
        },
      },
      server: { url: serverUrl },
    },
  ];
}
