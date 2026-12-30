import React from 'react';
import { SettingsPanel } from './SettingsPanel';
import { defaults } from '../settings';
export default { title: 'Zinlingo/Settings', component: SettingsPanel };
export const Locked = {
  render: () => (
    <SettingsPanel
      state={{
        data: { effective: defaults, locked: ['ipa'], values: {}, version: 1 },
        save: () => {},
        reload: () => {},
        pending: false,
        error: false,
        saved: false,
      }}
    />
  ),
};
