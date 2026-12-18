import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { humanKnowledgeDomains } from '../src/data/humanKnowledgeTaxonomy.js';
import { planIntegratedIntelligenceRoutes } from '../src/engines/integratedIntelligenceEngine.js';

test('routes a cross-domain problem to every relevant academy without merging pathways', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['quantitative-intelligence', 'finance-economics']
  });
  assert.equal(result.status, 'routed');
  const ids = result.routes.map((route) => route.academyId);
  for (const id of ['mathematiques', 'maths-anglais', 'economie']) {
    assert.ok(ids.includes(id), `expected route to ${id}`);
  }
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(result.routes.every((route) => route.domainIds.length > 0 && route.fieldIds.length > 0));
});

test('supports targeted field routing and does not select unrelated academies', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['natural-sciences'],
    requiredFields: ['biology']
  });
  assert.equal(result.status, 'routed');
  assert.ok(result.routes.some((route) => route.academyId === 'svt'));
  assert.ok(result.routes.some((route) => route.academyId === 'physique-chimie') === false);
  assert.ok(result.routes.every((route) => route.fieldIds.includes('biology')));
});

test('rejects unknown domains and fields instead of silently inventing routes', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['imaginary-domain'],
    requiredFields: ['imaginary-field']
  });
  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.includes('unknown_domain:imaginary-domain'));
  assert.ok(result.errors.includes('unknown_field:imaginary-field'));
  assert.deepEqual(result.routes, []);
});

test('validates routing against all 16 academy identities and the canonical Human Mastery taxonomy', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: humanKnowledgeDomains.map((domain) => domain.id)
  });
  assert.equal(result.status, 'routed');
  assert.equal(result.coverage.availableAcademies, 16);
  assert.equal(result.coverage.routedAcademies, academies.length);
  assert.equal(result.coverage.canonicalDomains, humanKnowledgeDomains.length);
  assert.ok(result.routes.some((route) => route.academyId === 'voltaire'));
  assert.ok(result.routes.some((route) => route.academyId === 'arts-plastiques'));
});


test('uses injected academy-domain links instead of the global registry', () => {
  const customAcademies = [{ id: 'custom-academy' }];
  const customDomains = [{
    id: 'custom-domain',
    name: 'Custom domain',
    fields: [{ id: 'custom-field', name: 'Custom field', subfields: ['Custom subfield'] }],
    sectors: ['Education'],
    pathway: [{ id: 'custom-step', title: 'Foundations', prerequisites: [] }],
    qualification: 'educational_pathway_only'
  }];
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['custom-domain'],
    requiredFields: ['custom-field'],
    academyList: customAcademies,
    domains: customDomains,
    academyDomainLinks: [{
      academyId: 'custom-academy',
      domainId: 'custom-domain',
      fieldIds: ['custom-field']
    }]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.routes, [{
    academyId: 'custom-academy',
    domainIds: ['custom-domain'],
    fieldIds: ['custom-field'],
    subfieldIds: ['Custom subfield']
  }]);
});


test('routes by stable field and subfield identifiers and reports selected subfields', () => {
  const customAcademies = [{ id: 'custom-academy' }];
  const customDomains = [{
    id: 'custom-domain',
    name: 'Custom domain',
    fields: [{
      id: 'custom-field',
      name: 'Custom field',
      subfields: [{ id: 'custom-subfield', name: 'Custom subfield' }]
    }],
    sectors: ['Education'],
    pathway: [{ id: 'custom-step', title: 'Foundations', prerequisites: [] }],
    qualification: 'educational_pathway_only'
  }];
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['custom-domain'],
    requiredFields: ['custom-field'],
    requiredSubfields: ['custom-subfield'],
    academyList: customAcademies,
    domains: customDomains,
    academyDomainLinks: [{
      academyId: 'custom-academy',
      domainId: 'custom-domain',
      fieldIds: ['custom-field']
    }]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.routes[0].subfieldIds, ['custom-subfield']);
});

test('rejects unknown subfield identifiers', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['natural-sciences'],
    requiredSubfields: ['not-a-real-subfield']
  });

  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.includes('unknown_subfield:not-a-real-subfield'));
});


test('rejects malformed injected academy links without throwing', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['custom-domain'],
    academyList: [{ id: 'custom-academy' }],
    domains: [{
      id: 'custom-domain',
      fields: [{ id: 'custom-field', subfields: [] }]
    }],
    academyDomainLinks: [null]
  });

  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.some((error) => error.includes('invalid_academy_domain_mapping')));
  assert.deepEqual(result.routes, []);
});

test('rejects malformed academy and taxonomy collections with a structured result', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['natural-sciences'],
    academyList: {},
    domains: null
  });

  assert.equal(result.status, 'invalid_request');
  assert.deepEqual(result.routes, []);
  assert.ok(result.errors.includes('academies_must_be_array'));
  assert.ok(result.errors.includes('domains_must_be_array'));
});


test('rejects domains whose fields collection is malformed', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['broken-domain'],
    academyList: [{ id: 'custom-academy' }],
    domains: [{ id: 'broken-domain', fields: { not: 'an array' } }],
    academyDomainLinks: []
  });

  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.includes('invalid_domain_fields:broken-domain'));
  assert.deepEqual(result.routes, []);
});

test('rejects academy records without stable identifiers', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['custom-domain'],
    academyList: [{ name: 'Missing identifier' }],
    domains: [{ id: 'custom-domain', fields: [{ id: 'custom-field', subfields: [] }] }],
    academyDomainLinks: []
  });

  assert.equal(result.status, 'invalid_request');
  assert.ok(result.errors.includes('invalid_academy_entry:0'));
  assert.deepEqual(result.routes, []);
});


test('subfield targeting narrows routed fields to the exact field containing the requested subfield', () => {
  const academyList = [{ id: 'custom-academy' }];
  const domains = [{
    id: 'custom-domain',
    name: 'Custom domain',
    fields: [
      { id: 'field-algebra', name: 'Algebra', subfields: [{ id: 'subfield-linear', name: 'Linear algebra' }] },
      { id: 'field-geometry', name: 'Geometry', subfields: [{ id: 'subfield-euclidean', name: 'Euclidean geometry' }] }
    ],
    sectors: ['Education'],
    pathway: [{ id: 'step-foundations', title: 'Foundations', prerequisites: [] }],
    qualification: 'educational_pathway_only'
  }];
  const academyDomainLinks = [{
    academyId: 'custom-academy',
    domainId: 'custom-domain',
    fieldIds: ['field-algebra', 'field-geometry']
  }];

  const bySubfield = planIntegratedIntelligenceRoutes({
    requiredDomains: ['custom-domain'],
    requiredSubfields: ['subfield-linear'],
    academyList,
    domains,
    academyDomainLinks
  });
  assert.equal(bySubfield.status, 'routed');
  assert.deepEqual(bySubfield.routes[0].fieldIds, ['field-algebra']);
  assert.deepEqual(bySubfield.routes[0].subfieldIds, ['subfield-linear']);

  const combined = planIntegratedIntelligenceRoutes({
    requiredDomains: ['custom-domain'],
    requiredFields: ['field-geometry'],
    requiredSubfields: ['subfield-linear'],
    academyList,
    domains,
    academyDomainLinks
  });
  assert.equal(combined.status, 'no_matching_routes');
  assert.deepEqual(combined.routes, []);
});


test('reports partial subfield coverage instead of claiming a complete route', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-a', 'domain-b'],
    requiredSubfields: ['subfield-a', 'subfield-b'],
    academyList: [{ id: 'academy-a' }],
    domains: [
      {
        id: 'domain-a',
        name: 'Domain A',
        fields: [{ id: 'field-a', name: 'Field A', subfields: [{ id: 'subfield-a', name: 'Subfield A' }] }],
        sectors: ['Education'],
        pathway: [{ id: 'step-a', title: 'A', prerequisites: [] }],
        qualification: 'educational_pathway_only'
      },
      {
        id: 'domain-b',
        name: 'Domain B',
        fields: [{ id: 'field-b', name: 'Field B', subfields: [{ id: 'subfield-b', name: 'Subfield B' }] }],
        sectors: ['Education'],
        pathway: [{ id: 'step-b', title: 'B', prerequisites: [] }],
        qualification: 'educational_pathway_only'
      }
    ],
    academyDomainLinks: [{
      academyId: 'academy-a',
      domainId: 'domain-a',
      fieldIds: ['field-a']
    }]
  });

  assert.equal(result.status, 'partially_routed');
  assert.deepEqual(result.coverage.routedSubfieldIds, ['subfield-a']);
  assert.deepEqual(result.coverage.unroutedSubfieldIds, ['subfield-b']);
  assert.deepEqual(result.routes[0].subfieldIds, ['subfield-a']);
});


test('routes a field by its domain-qualified identity when field IDs repeat across domains', () => {
  const academyList = [{ id: 'custom-academy' }];
  const domains = [
    {
      id: 'domain-a',
      name: 'Domain A',
      fields: [{ id: 'shared-field', name: 'Field A', subfields: [] }],
      sectors: ['Education'],
      pathway: [{ id: 'step-a', title: 'A', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    },
    {
      id: 'domain-b',
      name: 'Domain B',
      fields: [{ id: 'shared-field', name: 'Field B', subfields: [] }],
      sectors: ['Education'],
      pathway: [{ id: 'step-b', title: 'B', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    }
  ];
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-b'],
    requiredFieldRefs: [{ domainId: 'domain-b', fieldId: 'shared-field' }],
    academyList,
    domains,
    academyDomainLinks: [
      { academyId: 'custom-academy', domainId: 'domain-a', fieldIds: ['shared-field'] },
      { academyId: 'custom-academy', domainId: 'domain-b', fieldIds: ['shared-field'] }
    ]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.routes, [{
    academyId: 'custom-academy',
    domainIds: ['domain-b'],
    fieldIds: ['shared-field'],
    subfieldIds: []
  }]);
  assert.deepEqual(result.coverage.routedFieldRefs, [
    { domainId: 'domain-b', fieldId: 'shared-field' }
  ]);
});


test('combines legacy field IDs and domain-qualified field refs as additive targets', () => {
  const academyList = [{ id: 'custom-academy' }];
  const domains = [
    {
      id: 'domain-a',
      name: 'Domain A',
      fields: [{ id: 'legacy-field', name: 'Legacy field', subfields: [] }],
      sectors: ['Education'],
      pathway: [{ id: 'step-a', title: 'A', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    },
    {
      id: 'domain-b',
      name: 'Domain B',
      fields: [{ id: 'qualified-field', name: 'Qualified field', subfields: [] }],
      sectors: ['Education'],
      pathway: [{ id: 'step-b', title: 'B', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    }
  ];
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-a', 'domain-b'],
    requiredFields: ['legacy-field'],
    requiredFieldRefs: [{ domainId: 'domain-b', fieldId: 'qualified-field' }],
    academyList,
    domains,
    academyDomainLinks: [
      { academyId: 'custom-academy', domainId: 'domain-a', fieldIds: ['legacy-field'] },
      { academyId: 'custom-academy', domainId: 'domain-b', fieldIds: ['qualified-field'] }
    ]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.routes[0].domainIds, ['domain-a', 'domain-b']);
  assert.deepEqual(result.routes[0].fieldIds, ['legacy-field', 'qualified-field']);
  assert.deepEqual(result.coverage.routedFieldRefs, [
    { domainId: 'domain-b', fieldId: 'qualified-field' }
  ]);
});


test('marks legacy field selection as partially routed when a duplicate field ID is missing in one requested domain', () => {
  const academyList = [{ id: 'academy-a' }, { id: 'academy-b' }];
  const domains = [
    {
      id: 'domain-a', name: 'Domain A',
      fields: [{ id: 'shared-field', name: 'Field A', subfields: [] }],
      sectors: ['Education'], pathway: [{ id: 'step-a', title: 'A', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    },
    {
      id: 'domain-b', name: 'Domain B',
      fields: [{ id: 'shared-field', name: 'Field B', subfields: [] }],
      sectors: ['Education'], pathway: [{ id: 'step-b', title: 'B', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    }
  ];
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-a', 'domain-b'],
    requiredFields: ['shared-field'],
    academyList, domains,
    academyDomainLinks: [
      { academyId: 'academy-a', domainId: 'domain-a', fieldIds: ['shared-field'] },
      { academyId: 'academy-b', domainId: 'domain-a', fieldIds: ['shared-field'] }
    ]
  });

  assert.equal(result.status, 'partially_routed');
  assert.deepEqual(result.coverage.routedFieldIds, ['shared-field']);
  assert.deepEqual(result.coverage.unroutedFieldIds, ['shared-field']);
  assert.deepEqual(result.coverage.unroutedDomainIds, ['domain-b']);
});


test('covers every domain-qualified occurrence of a legacy field ID when all matching domains are routed', () => {
  const academyList = [{ id: 'academy-a' }, { id: 'academy-b' }];
  const domains = [
    {
      id: 'domain-a', name: 'Domain A',
      fields: [{ id: 'shared-field', name: 'Field A', subfields: [] }],
      sectors: ['Education'], pathway: [{ id: 'step-a', title: 'A', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    },
    {
      id: 'domain-b', name: 'Domain B',
      fields: [{ id: 'shared-field', name: 'Field B', subfields: [] }],
      sectors: ['Education'], pathway: [{ id: 'step-b', title: 'B', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    }
  ];
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-a', 'domain-b'],
    requiredFields: ['shared-field'],
    academyList, domains,
    academyDomainLinks: [
      { academyId: 'academy-a', domainId: 'domain-a', fieldIds: ['shared-field'] },
      { academyId: 'academy-b', domainId: 'domain-b', fieldIds: ['shared-field'] }
    ]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.coverage.requestedLegacyFieldRefs, [
    { domainId: 'domain-a', fieldId: 'shared-field' },
    { domainId: 'domain-b', fieldId: 'shared-field' }
  ]);
  assert.deepEqual(result.coverage.unroutedLegacyFieldRefs, []);
});


test('returns a shared coordination context when multiple academies contribute to one field', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-shared'],
    requiredFieldRefs: [{ domainId: 'domain-shared', fieldId: 'field-shared' }],
    academyList: [{ id: 'academy-one' }, { id: 'academy-two' }],
    domains: [{
      id: 'domain-shared',
      name: 'Shared domain',
      fields: [{ id: 'field-shared', name: 'Shared field', subfields: [] }],
      sectors: ['Education'],
      pathway: [{ id: 'step-shared', title: 'Shared', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    }],
    academyDomainLinks: [
      { academyId: 'academy-one', domainId: 'domain-shared', fieldIds: ['field-shared'] },
      { academyId: 'academy-two', domainId: 'domain-shared', fieldIds: ['field-shared'] }
    ]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.coordination.academyExpertise, [
    { academyId: 'academy-one', domainIds: ['domain-shared'], fieldRefs: [{ domainId: 'domain-shared', fieldId: 'field-shared' }] },
    { academyId: 'academy-two', domainIds: ['domain-shared'], fieldRefs: [{ domainId: 'domain-shared', fieldId: 'field-shared' }] }
  ]);
  assert.deepEqual(result.coordination.sharedFieldRefs, [
    { domainId: 'domain-shared', fieldId: 'field-shared', academyIds: ['academy-one', 'academy-two'] }
  ]);
  assert.deepEqual(result.coordination.uncoveredFieldRefs, []);
});


test('distinguishes distinct academy contributions from shared field expertise', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-combined'],
    requiredFieldRefs: [
      { domainId: 'domain-combined', fieldId: 'field-analysis' },
      { domainId: 'domain-combined', fieldId: 'field-application' }
    ],
    academyList: [{ id: 'academy-analysis' }, { id: 'academy-application' }],
    domains: [{
      id: 'domain-combined',
      name: 'Combined domain',
      fields: [
        { id: 'field-analysis', name: 'Analysis', subfields: [] },
        { id: 'field-application', name: 'Application', subfields: [] }
      ],
      sectors: ['Education'],
      pathway: [{ id: 'step-combined', title: 'Combined', prerequisites: [] }],
      qualification: 'educational_pathway_only'
    }],
    academyDomainLinks: [
      { academyId: 'academy-analysis', domainId: 'domain-combined', fieldIds: ['field-analysis'] },
      { academyId: 'academy-application', domainId: 'domain-combined', fieldIds: ['field-application'] }
    ]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.coordination.sharedFieldRefs, []);
  assert.deepEqual(result.coordination.distinctFieldContributions, [
    { academyId: 'academy-analysis', fieldRefs: [{ domainId: 'domain-combined', fieldId: 'field-analysis' }] },
    { academyId: 'academy-application', fieldRefs: [{ domainId: 'domain-combined', fieldId: 'field-application' }] }
  ]);
});


test('keeps academy field expertise tied to the exact domain-field link', () => {
  const result = planIntegratedIntelligenceRoutes({
    requiredDomains: ['domain-a', 'domain-b'],
    requiredFieldRefs: [
      { domainId: 'domain-a', fieldId: 'field-alpha' },
      { domainId: 'domain-a', fieldId: 'field-beta' },
      { domainId: 'domain-b', fieldId: 'field-alpha' },
      { domainId: 'domain-b', fieldId: 'field-beta' }
    ],
    academyList: [{ id: 'academy-one' }, { id: 'academy-two' }],
    domains: [
      {
        id: 'domain-a',
        name: 'Domain A',
        fields: [
          { id: 'field-alpha', name: 'Alpha A', subfields: [] },
          { id: 'field-beta', name: 'Beta A', subfields: [] }
        ],
        sectors: ['Education'],
        pathway: [{ id: 'step-a', title: 'A', prerequisites: [] }],
        qualification: 'educational_pathway_only'
      },
      {
        id: 'domain-b',
        name: 'Domain B',
        fields: [
          { id: 'field-alpha', name: 'Alpha B', subfields: [] },
          { id: 'field-beta', name: 'Beta B', subfields: [] }
        ],
        sectors: ['Education'],
        pathway: [{ id: 'step-b', title: 'B', prerequisites: [] }],
        qualification: 'educational_pathway_only'
      }
    ],
    academyDomainLinks: [
      { academyId: 'academy-one', domainId: 'domain-a', fieldIds: ['field-alpha'] },
      { academyId: 'academy-one', domainId: 'domain-b', fieldIds: ['field-beta'] },
      { academyId: 'academy-two', domainId: 'domain-a', fieldIds: ['field-beta'] },
      { academyId: 'academy-two', domainId: 'domain-b', fieldIds: ['field-alpha'] }
    ]
  });

  assert.equal(result.status, 'routed');
  assert.deepEqual(result.coordination.academyExpertise, [
    {
      academyId: 'academy-one',
      domainIds: ['domain-a', 'domain-b'],
      fieldRefs: [
        { domainId: 'domain-a', fieldId: 'field-alpha' },
        { domainId: 'domain-b', fieldId: 'field-beta' }
      ]
    },
    {
      academyId: 'academy-two',
      domainIds: ['domain-a', 'domain-b'],
      fieldRefs: [
        { domainId: 'domain-a', fieldId: 'field-beta' },
        { domainId: 'domain-b', fieldId: 'field-alpha' }
      ]
    }
  ]);
  assert.deepEqual(result.coordination.sharedFieldRefs, []);
  assert.deepEqual(result.coordination.distinctFieldContributions, [
    {
      academyId: 'academy-one',
      fieldRefs: [
        { domainId: 'domain-a', fieldId: 'field-alpha' },
        { domainId: 'domain-b', fieldId: 'field-beta' }
      ]
    },
    {
      academyId: 'academy-two',
      fieldRefs: [
        { domainId: 'domain-a', fieldId: 'field-beta' },
        { domainId: 'domain-b', fieldId: 'field-alpha' }
      ]
    }
  ]);
});
