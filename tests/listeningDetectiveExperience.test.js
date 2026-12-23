import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ListeningDetectiveExperience from '../src/components/ListeningDetectiveExperience.jsx';

test('Listening Detective renders an accessible interactive practice mission, not a blueprint card', () => {
  const html = renderToStaticMarkup(React.createElement(ListeningDetectiveExperience, { onClose() {} }));

  assert.match(html, /Listening Detective/);
  assert.match(html, /late-train/);
  assert.match(html, /Écouter l.indice/);
  assert.match(html, /role="group"/);
  assert.match(html, /type="button"/);
  assert.doesNotMatch(html, /correctChoiceId|evidenceExplanation/);
});

test('Listening Detective clearly labels the experience as guided practice without mastery evidence', () => {
  const html = renderToStaticMarkup(React.createElement(ListeningDetectiveExperience, { onClose() {} }));

  assert.match(html, /Entraînement guidé/);
  assert.match(html, /Aucune preuve de maîtrise/);
});
