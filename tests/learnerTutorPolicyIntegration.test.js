import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LearnerExperience from '../src/components/LearnerExperience.js';

test('withholds factual lesson copy until the learner-facing policy gate authorizes it', () => {
  const html = renderToStaticMarkup(React.createElement(LearnerExperience));

  assert.doesNotMatch(html, /Le dénominateur indique en combien de parts égales/);
  assert.doesNotMatch(html, /Le tout est partagé en 5 parts égales/);
  assert.match(html, /Explication factuelle masquée tant qu'une source vérifiée n'est pas disponible/i);
  assert.match(html, /Commencer la pratique/);
});

test('keeps the learner practice prompt available while factual explanation is withheld', () => {
  const html = renderToStaticMarkup(React.createElement(LearnerExperience));

  assert.match(html, /Dans la fraction 3\/5, que nous indique le dénominateur 5/);
  assert.match(html, /Soumettre ma réponse/);
});
