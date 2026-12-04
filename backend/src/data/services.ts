export const bookableServices = [
  {
    id: 'consultation',
    title: 'Consultation',
    description: 'Speak with our team about your oil, gas or energy project needs.',
  },
  {
    id: 'site-assessment',
    title: 'Site Assessment',
    description: 'On-site or remote assessment of facilities, logistics or supply requirements.',
  },
  {
    id: 'pipeline-storage',
    title: 'Onshore Pipeline & Storage Facilities',
    description: 'Development and support for onshore pipeline and storage facilities.',
  },
  {
    id: 'facility-maintenance',
    title: 'Facility Maintenance',
    description: 'Maintenance planning, execution and supervision to quality plans.',
  },
  {
    id: 'manpower-training',
    title: 'Specialized Manpower & Training',
    description: 'Specialized manpower provisions and industry training programmes.',
  },
  {
    id: 'asset-buyback',
    title: 'Asset Buy-Back & Materials Recovery',
    description: 'Asset buy-back and recovery of obsolete or disused materials.',
  },
  {
    id: 'downstream-midstream',
    title: 'Downstream & Midstream Supply',
    description: 'Diesel (AGO) and PMS supply for businesses and consumers.',
  },
  {
    id: 'lpg-retail',
    title: 'LPG Retail & Distribution',
    description: 'LPG retail outlets and final consumer supply.',
  },
] as const

export type BookableServiceId = (typeof bookableServices)[number]['id']

export function isBookableServiceId(value: string): value is BookableServiceId {
  return bookableServices.some((service) => service.id === value)
}
