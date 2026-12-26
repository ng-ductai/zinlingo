import React from 'react';
import { Button, Logo } from './index';
import './theme.css';
export default { title: 'Zinlingo/Controls', component: Button };
export const Primary = { args: { primary: true, children: 'Bắt đầu học' } };
export const Secondary = { args: { children: 'Lật thẻ' } };
export const Saving = { args: { children: 'Đang lưu…', disabled: true } };
export const Brand = { render: () => <Logo /> };
