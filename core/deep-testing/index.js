'use strict';

const uiChecks = require('./ui-checks');
const deepGuards = require('./deep-guards');
const resilienceGuards = require('./resilience-guards');
const runtimeTrap = require('./runtime-trap');
const mixpanelCapture = require('./mixpanel-capture');
const uiStateA11yCapture = require('./ui-state-a11y-capture');

module.exports = {
  ...uiChecks,
  ...deepGuards,
  ...resilienceGuards,
  ...runtimeTrap,
  ...mixpanelCapture,
  ...uiStateA11yCapture,
};
