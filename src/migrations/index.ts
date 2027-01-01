import * as migration_20261124_105104_initial from './20261124_105104_initial';
import * as migration_20270101_064920_media_storage_columns from './20270101_064920_media_storage_columns';

export const migrations = [
  {
    up: migration_20261124_105104_initial.up,
    down: migration_20261124_105104_initial.down,
    name: '20261124_105104_initial',
  },
  {
    up: migration_20270101_064920_media_storage_columns.up,
    down: migration_20270101_064920_media_storage_columns.down,
    name: '20270101_064920_media_storage_columns'
  },
];
