import React from 'react';
import { toArabicDigits } from './lib/arabic.js';

/** Horizontal RTL stepper. steps: [labels]; current is 1-based. */
export function Stepper({ steps, current = 1 }) {
  return (
    <ol className="rk-stepper">
      {steps.map((label, i) => {
        const n = i + 1;
        const state = n < current ? 'done' : n === current ? 'current' : 'todo';
        return (
          <li key={label} data-state={state} aria-current={n === current ? 'step' : undefined}>
            <span className="rk-step-dot" aria-hidden="true">{n < current ? '✓' : toArabicDigits(n)}</span>
            <span className="rk-step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default Stepper;
