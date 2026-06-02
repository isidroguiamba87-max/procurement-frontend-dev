const baseUrl = process.env.API_BASE_URL || 'http://localhost:3001';

const checks = [
  {
    name: 'health',
    path: '/health',
    validate: (data) => data && data.status === 'OK'
  },
  {
    name: 'purchase orders',
    path: '/procurement/orders',
    validate: Array.isArray
  },
  {
    name: 'order details',
    path: '/procurement/orders/1',
    validate: (data) => data && Array.isArray(data.items) && Array.isArray(data.quotations)
  },
  {
    name: 'quotations',
    path: '/procurement/orders/1/quotations',
    validate: Array.isArray
  },
  {
    name: 'warehouse items',
    path: '/warehouse/items',
    validate: Array.isArray
  },
  {
    name: 'warehouse item details',
    path: '/warehouse/items/1',
    validate: (data) => data && Array.isArray(data.transactions) && Array.isArray(data.alerts)
  },
  {
    name: 'warehouse alerts',
    path: '/warehouse/alerts',
    validate: Array.isArray
  }
];

async function runCheck(check) {
  const response = await fetch(`${baseUrl}${check.path}`);

  if (!response.ok) {
    throw new Error(`${check.name} returned HTTP ${response.status}`);
  }

  const data = await response.json();
  if (!check.validate(data)) {
    throw new Error(`${check.name} returned an unexpected payload`);
  }

  console.log(`[ok] ${check.name}`);
}

async function main() {
  console.log(`Running smoke tests against ${baseUrl}`);

  for (const check of checks) {
    await runCheck(check);
  }

  console.log('Smoke tests passed.');
}

main().catch((error) => {
  console.error(`[fail] ${error.message}`);
  process.exitCode = 1;
});
