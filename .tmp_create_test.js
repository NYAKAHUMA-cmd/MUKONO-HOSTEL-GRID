async function run() {
  const payload = {
    name: 'Test Hostel Created Via Super Admin',
    price_min: 120000,
    price_max: 180000,
    self_contained: true,
    distance_from_campus_minutes: 10,
    room_status: 'available',
    verified: true,
    safety: { fence: true, cctv: true, guard: true, gate_curfew: true, curfew_time: '10:00 PM' },
    img: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=800&q=80',
    imgAlt: 'Test hostel image',
    walkDistance: '10 min walk from UCU campus',
    priceLabel: 'UGX 120,000',
    priceRange: '– 180,000 / month',
    roomType: 'Self-contained',
    statusLabel: 'Rooms Available',
    mainImage: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&q=80',
    photoGallery: [],
    houseRules: 'No visitors after 10pm. Keep shared spaces clean.',
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=0.3476,32.9053',
    gpsPin: '0.3476,32.9053',
    phone: '+256700000000',
    whatsapp: '256700000000',
    subscription_status: 'trial',
    trial_start_date: '2026-08-07',
    subscription_expiry_date: '2026-09-06',
    pipeline_status: 'prospective',
  };

  const createRes = await fetch('http://localhost:4028/api/hostels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const createJson = await createRes.json();
  console.log('CREATE_STATUS', createRes.status);
  console.log('CREATE_BODY', JSON.stringify(createJson));

  const apiRes = await fetch('http://localhost:4028/api/hostels/all');
  const apiJson = await apiRes.json();
  const found = Array.isArray(apiJson) && apiJson.some((item) => item.name === payload.name);
  console.log('FOUND_IN_API_LIST', found);

  const homeRes = await fetch('http://localhost:4028/home');
  const homeHtml = await homeRes.text();
  console.log('HOME_STATUS', homeRes.status);
  console.log('FOUND_ON_HOME', homeHtml.includes(payload.name));
}

run().catch((error) => {
  console.error('ERROR', error);
  process.exit(1);
});
