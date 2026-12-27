import * as migration_20261124_105104_initial from './20261124_105104_initial';
import * as migration_20261227_192413_festivals from './20261227_192413_festivals';

export const migrations = [
  {
    up: migration_20261124_105104_initial.up,
    down: migration_20261124_105104_initial.down,
    name: '20261124_105104_initial',
  },
  {
    up: migration_20261227_192413_festivals.up,
    down: migration_20261227_192413_festivals.down,
    name: '20261227_192413_festivals'
  },
];
