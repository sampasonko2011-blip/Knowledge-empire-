import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LearnerExperience from '../src/components/LearnerExperience.js';

test('learner stage navigation exposes six steps in a named ordered list', () => {
  const markup = renderToStaticMarkup(
    React.createElement(LearnerExperience)
  );

  assert.match(markup, /<ol[^>]*aria-label="Étapes du parcours"/);
  assert.equal((markup.match(/<li\b/g) ?? []).length, 6);
  assert.match(markup, /<li[^>]*aria-current="step"[^>]*>01 LEARN<\/li>/);
});
