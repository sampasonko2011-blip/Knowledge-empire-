import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LearnerExperience from '../src/components/LearnerExperience.js';

test('renders the fractions objective, practice entry and honest evidence disclosure', () => {
  const html = renderToStaticMarkup(React.createElement(LearnerExperience, { onClose() {} }));
  assert.match(html, /Comprendre les fractions/);
  assert.match(html, /dénominateur/i);
  assert.match(html, /Commencer la pratique/);
  assert.match(html, /session temporaire/i);
  assert.match(html, /ne prouve pas une maîtrise durable/i);
});

test('exposes native labelled controls and a semantic learner experience region', () => {
  const html = renderToStaticMarkup(React.createElement(LearnerExperience, { onClose() {} }));
  assert.match(html, /aria-labelledby="learner-experience-title"/);
  assert.match(html, /<button[^>]*>Fermer<\/button>/);
  assert.match(html, /<h2[^>]*id="learner-experience-title"/);
  assert.match(html, /Objectif/);
});
