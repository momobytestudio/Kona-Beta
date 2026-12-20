'use strict';

function getCommandStats(client, helpRegistry = {}) {
  const prefixCommands = client?.prefixCommands;
  const slashCommands = client?.commands;

  const prefixValues = prefixCommands && typeof prefixCommands.values === 'function'
    ? [...prefixCommands.values()]
    : [];
  const slashValues = slashCommands && typeof slashCommands.values === 'function'
    ? [...slashCommands.values()]
    : [];

  // Prefix aliases are separate usable command names. Hybrid slash commands
  // share their object with the prefix collection, so only slash-only modules
  // add another entry point to the overall command count.
  const prefixObjects = new Set(prefixValues.filter(Boolean));
  const uniqueCommands = new Set([...prefixValues, ...slashValues].filter(Boolean));
  const prefixTriggerCount = Number.isInteger(prefixCommands?.size)
    ? prefixCommands.size
    : prefixValues.length;
  const slashOnlyTriggerCount = slashValues.filter(command => command && !prefixObjects.has(command)).length;

  return {
    commandCount: prefixTriggerCount + slashOnlyTriggerCount,
    uniqueCommandCount: uniqueCommands.size,
    prefixTriggerCount,
    helpModuleCount: Object.keys(helpRegistry || {}).length,
  };
}

module.exports = { getCommandStats };
