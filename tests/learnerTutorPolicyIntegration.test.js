import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LearnerExperience from '../src/components/LearnerExperience.js';

test('withholds factual lesson copy until the learner-facing policy gate authorizes it', () => {
  const html = renderToStaticMarkup(React.createElement(LearnerExperience));

  assert.doesNotMatch(html, /Le dénominateur indique en combien de parts égales/);
  assert.doesNotMatch(html, /Le tout est partagé en 5 parts égales/);
  assert.ok(html.includes("Explication factuelle masquée tant qu&#x27;une source vérifiée n&#x27;est pas disponible."));
  assert.match(html, /Commencer la pratique/);
});
