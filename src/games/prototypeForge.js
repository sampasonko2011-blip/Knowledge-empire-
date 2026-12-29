const mission = Object.freeze({
  id: 'portable-lamp-brief',
  title: 'Portable Field Lamp',
  brief: 'Design a portable study lamp for a student who needs dependable light during travel.',
  requirements: [
    { id: 'portable', label: 'Portable power', description: 'The lamp must operate without a wall outlet.' },
    { id: 'runtime', label: 'Useful runtime', description: 'The energy source must support a practical session.' },
    { id: 'durability', label: 'Durable housing', description: 'The housing must protect the virtual assembly during ordinary transport.' },
    { id: 'efficiency', label: 'Efficient light', description: 'The light source should provide useful illumination with modest energy demand.' },
    { id: 'control', label: 'Safe control', description: 'The design must include a clear on/off control.' }
  ]
});

const parts = Object.freeze({
  battery: [
    { id: 'compact-cell', label: 'Rechargeable compact cell', properties: { portable: true, runtime: 3, weight: 2 }, feedback: 'Portable power with balanced runtime and mass.' },
    { id: 'basic-cell', label: 'Basic rechargeable cell', properties: { portable: true, runtime: 1, weight: 1 }, feedback: 'Portable, but runtime is limited.' },
    { id: 'mains-adapter', label: 'Mains-only adapter', properties: { portable: false, runtime: 3, weight: 1 }, feedback: 'Good continuous supply, but it fails the portability brief.' },
    { id: 'high-density-cell', label: 'High-density cell', properties: { portable: true, runtime: 4, weight: 2 }, feedback: 'Extended runtime in a compact high-density power unit.' }
  ],
  housing: [
    { id: 'reinforced-polymer', label: 'Reinforced polymer shell', properties: { durability: 3, weight: 2 }, feedback: 'Balanced protection and mass.' },
    { id: 'light-shell', label: 'Lightweight shell', properties: { durability: 1, weight: 1 }, feedback: 'Light to carry, but less protective.' },
    { id: 'metal-case', label: 'Heavy metal case', properties: { durability: 3, weight: 4 }, feedback: 'Durable, but adds unnecessary mass.' },
    { id: 'carbon-composite-shell', label: 'Carbon composite shell', properties: { durability: 3, weight: 1 }, feedback: 'Strong protection with very low mass.' }
  ],
  light: [
    { id: 'efficient-led', label: 'Efficient LED', properties: { efficiency: 3, brightness: 2 }, feedback: 'Useful illumination with modest energy demand.' },
    { id: 'bright-led', label: 'High-output LED', properties: { efficiency: 1, brightness: 3 }, feedback: 'Bright output, but higher energy demand.' },
    { id: 'low-output-led', label: 'Low-output LED', properties: { efficiency: 3, brightness: 1 }, feedback: 'Efficient, but may not provide enough light.' },
    { id: 'balanced-led', label: 'Balanced-output LED', properties: { efficiency: 3, brightness: 3 }, feedback: 'High visibility with carefully balanced energy demand.' }
  ],
  switch: [
    { id: 'sealed-switch', label: 'Protected on/off switch', properties: { control: true }, feedback: 'Clear and protected control.' },
    { id: 'open-switch', label: 'Exposed contact control', properties: { control: false }, feedback: 'The control is not adequately protected.' }
  ]
});

export function getLampMission() {
  return { ...mission, requirements: mission.requirements.map(item => ({ ...item })) };
}

export function getLampParts() {
  return Object.fromEntries(Object.entries(parts).map(([group, items]) => [group, items.map(item => ({
    id: item.id, label: item.label, feedback: item.feedback
  }))]));
}

export function evaluateLampPrototype(selection) {
  if (!selection || typeof selection !== 'object' || Array.isArray(selection)) {
    return { status: 'invalid_design', score: 0, passedCount: 0, requirements: [], feedback: ['Choose one component from every category.'] };
  }
  const keys = Object.keys(parts);
  if (keys.some(key => typeof selection[key] !== 'string' || !parts[key].some(item => item.id === selection[key])) ||
      Object.keys(selection).some(key => !keys.includes(key))) {
    return { status: 'invalid_design', score: 0, passedCount: 0, requirements: [], feedback: ['The assembly contains missing or unknown components.'] };
  }
  const selected = Object.fromEntries(keys.map(key => [key, parts[key].find(item => item.id === selection[key])]));
  const properties = Object.assign({}, ...Object.values(selected).map(item => item.properties));
  const checks = [
    { id: 'portable', passed: properties.portable === true, explanation: properties.portable ? 'The design has an independent power source.' : 'Replace the mains-only source with a rechargeable option.' },
    { id: 'runtime', passed: properties.runtime >= 2, explanation: properties.runtime >= 2 ? 'The selected source supports the target session.' : 'Choose a source with more useful runtime.' },
    { id: 'durability', passed: properties.durability >= 2, explanation: properties.durability >= 2 ? 'The housing meets the protection target.' : 'Choose a more protective housing.' },
    { id: 'efficiency', passed: properties.efficiency >= 2 && properties.brightness >= 2, explanation: properties.efficiency >= 2 && properties.brightness >= 2 ? 'The light balances useful output and energy demand.' : 'Balance illumination against energy use.' },
    { id: 'control', passed: properties.control === true, explanation: properties.control ? 'The assembly includes a protected on/off control.' : 'Choose a protected on/off control.' }
  ].map(check => ({ ...check, label: mission.requirements.find(item => item.id === check.id).label }));
  const passedCount = checks.filter(item => item.passed).length;
  const score = Math.round(passedCount / checks.length * 100);
  const feedback = keys.map(key => selected[key].feedback);
  return {
    status: 'evaluated',
    score,
    passedCount,
    requirements: checks,
    feedback,
    outcome: passedCount === checks.length ? 'meets_brief' : 'revision_needed',
    nextStep: passedCount === checks.length
      ? 'Record why each component satisfies its requirement, then test the design against a new brief.'
      : 'Revise the components connected to failed requirements and run the test bench again.'
  };
}
