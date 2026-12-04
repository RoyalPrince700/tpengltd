const bookableServices = [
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
  {
    id: 'nipex-registration',
    title: 'NIPEX Registration',
    description: 'Support with NIPEX registration and vendor compliance requirements.',
  },
  {
    id: 'iso-certification',
    title: 'ISO Certification',
    description: 'Guidance and support toward relevant ISO certification.',
  },
  {
    id: 'ispon-membership',
    title: 'ISPON Membership',
    description: 'Assistance with ISPON membership application and documentation.',
  },
  {
    id: 'ncec-certificate',
    title: 'NCEC Certificate',
    description: 'Support for obtaining an NCEC certificate.',
  },
  {
    id: 'nistf',
    title: 'NISTF',
    description: 'NISTF-related registration and compliance support.',
  },
  {
    id: 'itf',
    title: 'ITF',
    description: 'Industrial Training Fund (ITF) compliance and documentation support.',
  },
  {
    id: 'tcc',
    title: 'TCC',
    description: 'Tax Clearance Certificate (TCC) support and processing guidance.',
  },
  {
    id: 'oem',
    title: 'OEM',
    description: 'OEM-related service engagement and technical support.',
  },
]

function isBookableServiceId(value) {
  return bookableServices.some((service) => service.id === value)
}

module.exports = { bookableServices, isBookableServiceId }
