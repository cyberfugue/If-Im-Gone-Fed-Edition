export interface NavItem {
  path: string
  label: string
  shortLabel: string
  icon: string
  group: 'crisis' | 'plan' | 'info' | 'care' | 'admin'
  description: string
}

export const navItems: NavItem[] = [
  // Crisis
  { path: '/', label: 'Home', shortLabel: 'Home', icon: 'Home', group: 'crisis', description: 'Dashboard and overview' },
  { path: '/crisis', label: 'First 24 Hours', shortLabel: '24 Hrs', icon: 'AlertTriangle', group: 'crisis', description: 'Immediate steps in a crisis' },
  { path: '/week', label: 'First 7 Days', shortLabel: '7 Days', icon: 'Calendar', group: 'crisis', description: 'What to do this week' },
  { path: '/timeline', label: '30 & 90 Days', shortLabel: 'Timeline', icon: 'Clock', group: 'plan', description: 'Planning for the weeks ahead' },

  // Core info
  { path: '/money', label: 'Money & Finances', shortLabel: 'Money', icon: 'DollarSign', group: 'info', description: 'Bills, income, and budget' },
  { path: '/accounts', label: 'Account Access', shortLabel: 'Access', icon: 'Key', group: 'info', description: 'Passwords and account recovery' },
  { path: '/documents', label: 'Documents', shortLabel: 'Docs', icon: 'FileText', group: 'info', description: 'Where to find everything' },
  { path: '/employer', label: 'Employer & Benefits', shortLabel: 'Benefits', icon: 'Briefcase', group: 'info', description: 'Federal Reserve benefits and HR' },
  { path: '/property', label: 'House & Property', shortLabel: 'Property', icon: 'Home', group: 'info', description: 'Home, vehicles, and utilities' },

  // People & Care
  { path: '/people', label: 'People Who Help', shortLabel: 'People', icon: 'Users', group: 'care', description: 'Who to call for what' },
  { path: '/letters', label: 'Letters & Legacy', shortLabel: 'Letters', icon: 'Heart', group: 'care', description: 'Personal messages and wishes' },
  { path: '/incapacitated', label: 'If Incapacitated', shortLabel: 'Incap.', icon: 'Activity', group: 'care', description: 'If alive but unable to act' },
  { path: '/wishes', label: 'End of Life Wishes', shortLabel: 'Wishes', icon: 'Feather', group: 'care', description: 'Final arrangements and wishes' },

  // Admin
  { path: '/settings', label: 'Settings', shortLabel: 'Settings', icon: 'Settings', group: 'admin', description: 'App preferences' },
  { path: '/paul', label: 'Paul Mode', shortLabel: 'Maintain', icon: 'Tool', group: 'admin', description: 'Maintenance and admin' },
]

export const mobileBottomNav = ['/', '/crisis', '/money', '/people', '/settings']
