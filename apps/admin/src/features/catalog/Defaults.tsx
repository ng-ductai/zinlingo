import React from 'react';
import { SettingsPanel } from '../../../../../packages/ui/SettingsPanel';
import { useSettings } from '../../../../../packages/settings/useSettings';
export function Defaults() {
  const state = useSettings('platform', true);
  return (
    <details>
      <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700 }}>
        Settings Center · Cấu hình hệ thống
      </summary>
      <SettingsPanel admin state={state} />
    </details>
  );
}
