import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LearnerExperience from '../src/components/LearnerExperience.js';

test('learner stage navigation exposes six steps in a named ordered list', () => {
  const markup = renderToStaticMarkup(
    React.createElement(LearnerExperience)
  );

  const navigation = markup.match(/<ol[^>]*aria-label="Étapes du parcours"[^>]*>([\s\S]*?)<\/ol>/);
  assert.ok(navigation, 'stage navigation must be a named ordered list');
  assert.equal((navigation[1].match(/<li\b/g) ?? []).length, 6);
  assert.match(navigation[1], /<li[^>]*aria-current="step"[^>]*>01 LEARN<\/li>/);
});
