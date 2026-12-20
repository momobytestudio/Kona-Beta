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

  // Hybrid commands share one object across both collections. Set identity
  // prevents double-counting, while prefix aliases remain visible as triggers.
  const commandCount = new Set([...prefixValues, ...slashValues].filter(Boolean)).size;
  const prefixTriggerCount = Number.isInteger(prefixCommands?.size)
    ? prefixCommands.size
    : prefixValues.length;

  return {
    commandCount,
    prefixTriggerCount,
    helpModuleCount: Object.keys(helpRegistry || {}).length,
  };
}

module.exports = { getCommandStats };
