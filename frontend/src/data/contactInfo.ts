export interface ContactPhone {
  display: string;
  tel: string;
  raw: string;
}

export interface ContactEmail {
  label: string;
  address: string;
}

export interface ContactDepartment {
  id: 'operations' | 'hr';
  title: string;
  subtitle: string;
  phones: readonly ContactPhone[];
  emails: readonly ContactEmail[];
}

export const OPERATIONS_DEPARTMENT: ContactDepartment = {
  id: 'operations',
  title: 'Operations Department',
  subtitle: 'Admissions, Tech & Client Support',
  phones: [
    { display: '+91 6309338075', tel: '+916309338075', raw: '6309338075' },
    { display: '+91 9177702762', tel: '+919177702762', raw: '9177702762' },
    { display: '+91 9959015407', tel: '+919959015407', raw: '9959015407' },
    { display: '+91 9177702401', tel: '+919177702401', raw: '9177702401' },
    { display: '+91 8523082115', tel: '+918523082115', raw: '8523082115' },
  ],
  emails: [
    { label: 'Email Desk', address: 'operations@adyapan.com' },
  ],
};

export const HR_TEAM: ContactDepartment = {
  id: 'hr',
  title: 'HR Team',
  subtitle: 'Careers, Hiring & HR Support',
  phones: [
    { display: '+91 7416700129', tel: '+917416700129', raw: '7416700129' },
  ],
  emails: [
    { label: 'HR Info', address: 'info_hr@adyapan.com' },
    { label: 'HR Desk', address: 'hr@adyapan.com' },
  ],
};

export const CONTACT_DEPARTMENTS: readonly ContactDepartment[] = [
  OPERATIONS_DEPARTMENT,
  HR_TEAM,
];
