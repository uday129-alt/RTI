export interface PublicSourceItem {
  _id?: string;
  sourceName: string;
  department: string;
  topics: string[];
  description: string;
  officialUrl: string;
  keywords: string[];
  state?: string;
  active: boolean;
}

export interface AuthorityItem {
  _id?: string;
  authorityName: string;
  department: string;
  level: 'Central' | 'State' | 'Local';
  state?: string;
  description: string;
  address: string;
  active: boolean;
}

export interface PaymentRecord {
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  amount: number;
  method: 'UPI' | 'CARD' | 'NET_BANKING' | null;
  transactionId: string | null;
}

export interface AuthorityRecord {
  name: string;
  type: string;
  aiSuggested: boolean;
  citizenConfirmed: boolean;
}

export interface TimelineEntry {
  event: string;
  timestamp: string;
  description?: string;
}

export interface FirstAppealRecord {
  status: 'NOT_REQUIRED' | 'PREPARED' | 'SUBMITTED';
  preparedAt?: string | null;
  submittedAt?: string | null;
  appealNumber?: string | null;
  draft?: string | null;
  grounds?: string;
}

export interface RtiRequestItem {
  _id?: string;
  userId: string;
  title: string;
  originalRequest: string;
  improvedRequest: string;
  questions: string[];
  originalLanguage?: string;
  preferredLanguage?: string;
  originalInput?: string;
  rtiLanguage?: string;
  translatedQuestions?: string[];
  state?: string;
  district?: string;
  location?: string;
  department: string;
  authority: string;
  authorityRecord?: AuthorityRecord;
  status: string;
  applicationNumber?: string;
  referenceNumber?: string;
  payment?: PaymentRecord;
  submittedAt?: string;
  responseDueDate?: string;
  responseReceivedAt?: string | null;
  firstAppealEnabled?: boolean;
  firstAppeal?: FirstAppealRecord;
  timeline?: TimelineEntry[];
  questionClassification?: 'DATABASE_MATCH' | 'MOST_ASKED' | 'MOST_ASKED_AND_DATABASE_MATCH' | 'REGULAR';
  specialAppealEligible?: boolean;
  specialAppealWindowDays?: number;
  matchedResponseId?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StateRtiPortalItem {
  stateName: string;
  portalName: string;
  officialUrl: string;
  description: string;
}

export const SEED_PUBLIC_SOURCES: PublicSourceItem[] = [
  {
    sourceName: "PM-KISAN",
    department: "Ministry of Agriculture and Farmers Welfare",
    topics: ["pm-kisan", "pm kisan", "pradhan mantri kisan samman nidhi", "farmer subsidy", "dbt"],
    description: "Official portal containing PM-KISAN scheme information and related beneficiary/payment/program data.",
    officialUrl: "https://pmkisan.gov.in/",
    keywords: ["pm-kisan", "pm kisan", "kisan", "farmer", "agriculture", "samman nidhi", "dbt", "pmkisan"],
    active: true
  },
  {
    sourceName: "Digital India — PM-KISAN",
    department: "Ministry of Electronics & Information Technology",
    topics: ["pm-kisan", "digital india", "pm kisan initiative"],
    description: "Government information about the PM-KISAN scheme and its implementation.",
    officialUrl: "https://www.digitalindia.gov.in/initiative/pm-kisan/",
    keywords: ["pm-kisan", "pm kisan", "digital india", "kisan initiative"],
    active: true
  },
  {
    sourceName: "Ministry of Railways (Indian Railways Portal)",
    department: "Ministry of Railways",
    topics: ["railway budget", "train allocations", "rail infrastructure", "railway expenditure"],
    description: "Official portal for Indian Railways budget allocations, project sanctions, train operations, and annual performance reports.",
    officialUrl: "https://indianrailways.gov.in/",
    keywords: ["railway", "railways", "train", "rail", "railway budget", "irctc", "railway allocation"],
    active: true
  },
  {
    sourceName: "National Cyber Crime Reporting Portal (I4C)",
    department: "Ministry of Home Affairs",
    topics: ["cybercrime", "cyber crime", "i4c", "cyber security", "home affairs"],
    description: "Official portal under the Ministry of Home Affairs for cybercrime reporting, helpline statistics, and public cyber safety advisories.",
    officialUrl: "https://cybercrime.gov.in/",
    keywords: ["cybercrime", "cyber crime", "cyber", "i4c", "home affairs", "mha", "crime statistics"],
    active: true
  },
  {
    sourceName: "Ministry of Home Affairs (MHA)",
    department: "Ministry of Home Affairs",
    topics: ["internal security", "cybercrime funds", "police grants", "mha schemes"],
    description: "Official Ministry of Home Affairs portal for central internal security grants, cybercrime scheme allocations, and central police funding.",
    officialUrl: "https://mha.gov.in/",
    keywords: ["home affairs", "mha", "cybercrime", "cyber crime", "security", "internal security"],
    active: true
  },
  {
    sourceName: "Ministry of Road Transport and Highways (MoRTH)",
    department: "Road Transport & Highways",
    topics: ["national highways", "road projects", "infrastructure", "contractors", "tenders"],
    description: "Official portal for national highway status, project sanction details, annual plans, and public expenditure reports.",
    officialUrl: "https://morth.nic.in/",
    keywords: ["road", "highway", "national highway", "pavement", "sanction", "contractor", "morth", "transport"],
    active: true
  },
  {
    sourceName: "PMGSY - Pradhan Mantri Gram Sadak Yojana Portal",
    department: "Ministry of Rural Development",
    topics: ["rural roads", "village road repair", "panchayat roads", "road funds"],
    description: "Online monitoring system (OMMS) tracking central rural road construction allocations, repair work orders, and completion dates across Indian villages.",
    officialUrl: "https://omms.nic.in/",
    keywords: ["village road", "gram sadak", "pmgsy", "rural road", "panchayat", "village", "repair", "road work"],
    active: true
  },
  {
    sourceName: "National Portal of India (India.gov.in)",
    department: "Government of India",
    topics: ["citizen services", "central schemes", "government forms", "directory"],
    description: "Single window access to information and services provided by Central Government entities.",
    officialUrl: "https://www.india.gov.in/",
    keywords: ["india", "portal", "government", "schemes", "services", "general"],
    active: true
  },
  {
    sourceName: "EPFO - Employees' Provident Fund Organisation",
    department: "Ministry of Labour and Employment",
    topics: ["epf", "provident fund", "pf withdrawal", "passbook", "pension"],
    description: "Member portal for tracking EPF balance, transfer status, claim status, and pension grievance redressal.",
    officialUrl: "https://www.epfindia.gov.in/",
    keywords: ["epf", "pf", "provident fund", "passbook", "pension", "labour", "claim status"],
    active: true
  },
  {
    sourceName: "UIDAI - Unique Identification Authority of India",
    department: "Ministry of Electronics and Information Technology",
    topics: ["aadhaar", "e-aadhaar", "update status", "aadhaar verification"],
    description: "Official portal for checking Aadhaar update status, enrolment center locations, and online services guidance.",
    officialUrl: "https://uidai.gov.in/",
    keywords: ["aadhaar", "uidai", "enrollment", "update status", "identity"],
    active: true
  },
  {
    sourceName: "Ministry of Education - School & Higher Education Portal",
    department: "Ministry of Education",
    topics: ["schools", "rte", "scholarships", "universities", "grants"],
    description: "Public disclosure of central educational schemes, Samagra Shiksha allocations, RTE guidelines, and university accreditation status.",
    officialUrl: "https://www.education.gov.in/",
    keywords: ["education", "school", "college", "scholarship", "rte", "university", "funds", "teacher"],
    active: true
  },
  {
    sourceName: "Ministry of Health and Family Welfare (MoHFW)",
    department: "Ministry of Health",
    topics: ["ayushman bharat", "hospitals", "health centers", "medical grants", "phc"],
    description: "Official repository of central public health programs, hospital empanelment lists, and healthcare infrastructure schemes.",
    officialUrl: "https://www.mohfw.gov.in/",
    keywords: ["health", "hospital", "phc", "medical", "ayushman", "doctor", "medicine", "rural health"],
    active: true
  },
  {
    sourceName: "Income Tax Department - E-Filing Portal",
    department: "Central Board of Direct Taxes (CBDT)",
    topics: ["income tax", "itr refund", "pan status", "tax return"],
    description: "E-filing portal for tracking income tax refund status, tax calculation rules, and public tax notices.",
    officialUrl: "https://www.incometax.gov.in/",
    keywords: ["tax", "income tax", "itr", "refund", "pan", "tds", "cbdt"],
    active: true
  },
  {
    sourceName: "Department of Food & Public Distribution (PDS)",
    department: "Ministry of Consumer Affairs, Food and Public Distribution",
    topics: ["ration card", "ration shop", "pds quota", "food grains"],
    description: "Annavitran portal for monitoring monthly central ration allocation, FPS (Fair Price Shop) status, and beneficiary lists.",
    officialUrl: "https://dfpd.gov.in/",
    keywords: ["ration", "ration card", "pds", "food grain", "fair price shop", "fps", "quota", "bpl"],
    active: true
  }
];

export const SEED_AUTHORITIES: AuthorityItem[] = [
  {
    authorityName: "Public Information Officer, Central Public Works Department (CPWD)",
    department: "Ministry of Housing & Urban Affairs",
    level: "Central",
    description: "Responsible for central government buildings, national infrastructure, and central public works.",
    address: "Nirman Bhawan, New Delhi",
    active: true
  },
  {
    authorityName: "Public Information Officer, Ministry of Home Affairs",
    department: "Ministry of Home Affairs",
    level: "Central",
    description: "Handles internal security, national crime statistics, cybercrime initiatives, and central police forces.",
    address: "North Block, New Delhi",
    active: true
  },
  {
    authorityName: "Public Information Officer, Railway Board",
    department: "Ministry of Railways",
    level: "Central",
    description: "Oversees Indian Railways infrastructure, train operations, passenger amenities, and central railway projects.",
    address: "Rail Bhawan, New Delhi",
    active: true
  },
  {
    authorityName: "Public Information Officer, Central Board of Direct Taxes (CBDT)",
    department: "Ministry of Finance",
    level: "Central",
    description: "Responsible for income tax administration, refund processing, and PAN card services.",
    address: "North Block, New Delhi",
    active: true
  },
  {
    authorityName: "Public Information Officer, Employees Provident Fund Organisation (EPFO)",
    department: "Ministry of Labour & Employment",
    level: "Central",
    description: "Handles EPF passbooks, PF transfer claims, pension schemes, and grievance redressal.",
    address: "Bhavishya Nidhi Bhawan, New Delhi",
    active: true
  }
];

// Seed initial RTI requests for demo user
export const SEED_DEMO_REQUESTS: RtiRequestItem[] = [
  {
    _id: "req_demo_01",
    userId: "user_demo_01",
    title: "National Cybercrime Statistics & Expenditure Information",
    originalRequest: "How much money was spent on cybercrime awareness and law enforcement in India during 2025?",
    improvedRequest: "Please provide: 1. Sanctioned budget allocated for national cybercrime awareness and enforcement in 2025. 2. Expenditure recorded to date under Indian Cyber Crime Coordination Centre (I4C). 3. Certified copies of performance logs.",
    questions: [
      "What is the total sanctioned budget allocated for the Indian Cyber Crime Coordination Centre (I4C) under the Ministry of Home Affairs for FY 2025-26?",
      "Please provide certified copies of expenditure statements recorded under Cybercrime Prevention against Women and Children (CCPWC) scheme for 2025.",
      "What is the total number of cybercrime complaints registered on the National Cyber Crime Reporting Portal in 2025?"
    ],
    department: "Ministry of Home Affairs",
    authority: "Public Information Officer, Ministry of Home Affairs",
    status: "Under Processing",
    referenceNumber: "RTI-DEMO-2026-48291",
    applicationNumber: "RTI-DEMO-2026-048291",
    payment: {
      status: "SUCCESS",
      amount: 10,
      method: "UPI",
      transactionId: "DEMO-TXN-2026-048291"
    },
    timeline: [
      { event: "Application Submitted", timestamp: "2026-08-20T10:30:00Z", description: "Your RTI application was received and recorded." },
      { event: "Payment Confirmed", timestamp: "2026-08-20T10:31:00Z", description: "Demo payment of ₹10 was confirmed." },
      { event: "Sent to Public Authority", timestamp: "2026-08-20T10:35:00Z", description: "Your application has been forwarded to the Central Public Authority." },
      { event: "Under Processing", timestamp: "2026-08-20T11:00:00Z", description: "The Central Public Authority is currently processing your request." }
    ],
    isDemo: true,
    createdAt: "2026-08-20T10:30:00Z",
    updatedAt: "2026-08-20T10:35:00Z",
    submittedAt: "2026-08-20T10:30:00Z",
    responseDueDate: "2026-09-19T10:30:00Z",
    firstAppealEnabled: true
  },
  {
    _id: "req_demo_02",
    userId: "user_demo_01",
    title: "National Highway Toll Collection & Fund Expenditure",
    originalRequest: "I requested certified records for toll revenue collected on NH-48 during 2025-26.",
    improvedRequest: "Please provide: 1. Total toll revenue collected at NH-48 toll plazas in 2025. 2. Certified copies of expenditure records for road maintenance. 3. Contractor agreement details.",
    questions: [
      "What is the total gross toll revenue collected at NH-48 toll plazas during FY 2025-26 under National Highways Authority of India (NHAI)?",
      "Please provide certified copies of road maintenance expenditure statements and concessionaire agreement details.",
      "What is the designated completion timeline for road widening works on NH-48 Section 4?"
    ],
    originalLanguage: "English",
    preferredLanguage: "English",
    department: "Ministry of Road Transport & Highways",
    authority: "Public Information Officer, National Highways Authority of India (NHAI)",
    status: "RESPONSE_OVERDUE",
    referenceNumber: "RTI-DEMO-2026-004821",
    applicationNumber: "RTI-DEMO-2026-004821",
    payment: {
      status: "SUCCESS",
      amount: 10,
      method: "UPI",
      transactionId: "DEMO-TXN-2026-004821"
    },
    submittedAt: "2026-07-20T10:00:00Z",
    responseDueDate: "2026-08-19T10:00:00Z",
    responseReceivedAt: null,
    firstAppealEnabled: true,
    firstAppeal: {
      status: "PREPARED",
      preparedAt: "2026-08-19T10:01:00Z",
      draft: `FIRST APPEAL UNDER SECTION 19(1) OF THE RIGHT TO INFORMATION ACT, 2005

To,
The First Appellate Authority,
Ministry of Road Transport & Highways / NHAI

1. Details of Appellant:
   Name: Rajesh Kumar (Demo Citizen)
   Address: 123 Demo Colony, New Delhi

2. Details of Original RTI Application:
   Application Reference Number: RTI-DEMO-2026-004821
   Date of Submission: 20 July 2026
   Statutory 30-Day Response Due Date: 19 August 2026
   Target Public Information Officer (CPIO): Public Information Officer, NHAI

3. Grounds for First Appeal:
   NO RESPONSE RECORDED WITHIN THE 30-DAY STATUTORY PERIOD.
   The appellant filed the aforementioned RTI application on 20 July 2026. Under Section 7(1) of the RTI Act 2005, the designated CPIO was required to provide the requested information within 30 days (by 19 August 2026). No response or decision has been received as of date.

4. Original Information Requested:
   1. What is the total gross toll revenue collected at NH-48 toll plazas during FY 2025-26?
   2. Please provide certified copies of road maintenance expenditure statements and concessionaire agreement details.

5. Relief Sought:
   Direct the CPIO to provide certified copies of all requested information immediately and free of charge as per Section 7(6) of RTI Act 2005.`,
      grounds: "No response was recorded within the 30-day statutory response period under Section 19(1) of RTI Act 2005."
    },
    timeline: [
      { event: "Application Submitted", timestamp: "2026-07-20T10:00:00Z", description: "Your RTI application was recorded in the Central RTI portal system." },
      { event: "Payment Confirmed", timestamp: "2026-07-20T10:01:00Z", description: "Central RTI application fee of ₹10 was confirmed." },
      { event: "Sent to Public Authority", timestamp: "2026-07-20T10:05:00Z", description: "Your application was forwarded to NHAI." },
      { event: "Under Processing", timestamp: "2026-07-20T10:30:00Z", description: "NHAI processed the request under RTI Act, 2005." },
      { event: "Response not received within 30 days", timestamp: "2026-08-19T10:00:00Z", description: "Statutory 30-day period expired with no response recorded." },
      { event: "First Appeal Prepared", timestamp: "2026-08-19T10:01:00Z", description: "First Appeal prepared automatically based on saved citizen preference." }
    ],
    isDemo: true,
    createdAt: "2026-07-20T10:00:00Z",
    updatedAt: "2026-08-19T10:01:00Z"
  }
];

// ─── CONTROLLED CENTRAL AUTHORITY LIST ─────────────────────────────────────────
// Strictly Central Ministries, Departments, Apex Bodies, and Central Public Authorities.
export const CONTROLLED_AUTHORITIES: string[] = [
  'Ministry of Home Affairs',
  'Ministry of Finance',
  'Ministry of Education',
  'Ministry of Health & Family Welfare',
  'Ministry of Railways',
  'Ministry of Road Transport & Highways',
  'Ministry of Electronics & Information Technology',
  'Ministry of Rural Development',
  'Ministry of Agriculture & Farmers Welfare',
  'Ministry of Labour & Employment',
  'Ministry of Consumer Affairs, Food & Public Distribution',
  'Ministry of Housing & Urban Affairs',
  'Ministry of Jal Shakti',
  'Ministry of Environment, Forest & Climate Change',
  'Ministry of External Affairs',
  'Ministry of Defence',
  'Ministry of Commerce & Industry',
  'Ministry of Power',
  'Ministry of New & Renewable Energy',
  'Ministry of Coal',
  'Ministry of Petroleum & Natural Gas',
  'Ministry of Mines',
  'Ministry of Steel',
  'Ministry of Textiles',
  'Ministry of Chemicals & Fertilizers',
  'Ministry of Micro, Small & Medium Enterprises',
  'Ministry of Science & Technology',
  'Ministry of Space',
  'Ministry of Civil Aviation',
  'Ministry of Ports, Shipping & Waterways',
  'Ministry of Information & Broadcasting',
  'Ministry of Culture',
  'Ministry of Tourism',
  'Ministry of Tribal Affairs',
  'Ministry of Social Justice & Empowerment',
  'Ministry of Women & Child Development',
  'Ministry of Youth Affairs & Sports',
  'Ministry of Skill Development & Entrepreneurship',
  'Ministry of Statistics & Programme Implementation',
  'Ministry of Law & Justice',
  'Ministry of Personnel, Public Grievances & Pensions',
  'Ministry of Parliamentary Affairs',
  'Department of Post (India Post)',
  'Department of Telecommunications',
  'Department of Atomic Energy',
  'Department of Space',
  'Central Board of Direct Taxes (CBDT)',
  'Central Board of Indirect Taxes & Customs (CBIC)',
  'Employees Provident Fund Organisation (EPFO)',
  'National Highways Authority of India (NHAI)',
  'Food Corporation of India (FCI)',
  'Life Insurance Corporation of India (LIC)',
  'Reserve Bank of India (RBI)',
  'Securities and Exchange Board of India (SEBI)',
  'Competition Commission of India (CCI)',
  'National Commission for Scheduled Castes',
  'National Commission for Scheduled Tribes',
  'Election Commission of India',
  'Central Vigilance Commission',
  'Central Public Works Department (CPWD)'
];

// ─── VERIFIED OFFICIAL STATE RTI PORTALS DIRECTORY ────────────────────────────
// Official links provided when a citizen's query is detected as State/Local
export const STATE_RTI_PORTALS: StateRtiPortalItem[] = [
  {
    stateName: 'Uttar Pradesh',
    portalName: 'RTI Online Uttar Pradesh',
    officialUrl: 'https://rtionline.up.gov.in/',
    description: 'Official e-RTI portal for departments and public authorities under the Government of Uttar Pradesh.'
  },
  {
    stateName: 'Maharashtra',
    portalName: 'RTI Online Maharashtra',
    officialUrl: 'https://rtionline.maharashtra.gov.in/',
    description: 'Official RTI portal for Maharashtra State Government departments and local bodies.'
  },
  {
    stateName: 'Karnataka',
    portalName: 'Mahiti Hakku (RTI Karnataka)',
    officialUrl: 'https://rtionline.karnataka.gov.in/',
    description: 'Karnataka State Government online RTI filing and tracking portal.'
  },
  {
    stateName: 'NCT of Delhi',
    portalName: 'e-RTI Portal Delhi',
    officialUrl: 'https://rtionline.delhi.gov.in/',
    description: 'Official portal for filing RTIs with departments under the Government of NCT of Delhi.'
  },
  {
    stateName: 'Rajasthan',
    portalName: 'RTI Portal Rajasthan',
    officialUrl: 'https://rti.rajasthan.gov.in/',
    description: 'Online RTI submission for departments under the Government of Rajasthan.'
  },
  {
    stateName: 'Gujarat',
    portalName: 'RTI Online Gujarat',
    officialUrl: 'https://rti.gujarat.gov.in/',
    description: 'Gujarat State Government e-RTI application and information portal.'
  },
  {
    stateName: 'Madhya Pradesh',
    portalName: 'RTI Online Madhya Pradesh',
    officialUrl: 'https://rtionline.mp.gov.in/',
    description: 'Official portal for State public authorities under Government of Madhya Pradesh.'
  },
  {
    stateName: 'West Bengal',
    portalName: 'West Bengal State Information Commission',
    officialUrl: 'https://wbic.wb.gov.in/',
    description: 'Official portal for RTI applications under the Government of West Bengal.'
  },
  {
    stateName: 'Tamil Nadu',
    portalName: 'Tamil Nadu RTI Portal',
    officialUrl: 'https://www.tn.gov.in/rti',
    description: 'RTI directory and filing guidance for Government of Tamil Nadu departments.'
  },
  {
    stateName: 'Bihar',
    portalName: 'Jankari RTI Bihar',
    officialUrl: 'https://rti.bihar.gov.in/',
    description: 'Official e-RTI services portal for Government of Bihar.'
  },
  {
    stateName: 'All Other States',
    portalName: 'National Portal of India — State RTI Directory',
    officialUrl: 'https://www.india.gov.in/my-government/state-ut-governments',
    description: 'Verified directory of official State Government websites and State Information Commissions across all 36 States and UTs.'
  }
];

// Application status timeline stages (for tracking)
export const APPLICATION_TIMELINE_STAGES = [
  {
    key: 'Application Submitted',
    label: 'Application Submitted',
    description: 'Your RTI application was recorded in the Central RTI portal system.'
  },
  {
    key: 'Payment Confirmed',
    label: 'Payment Confirmed',
    description: 'The Central RTI application fee of ₹10 has been confirmed.'
  },
  {
    key: 'Sent to Public Authority',
    label: 'Sent to Central Public Authority',
    description: 'Your application has been forwarded to the designated Central Public Information Officer (CPIO).'
  },
  {
    key: 'Under Processing',
    label: 'Under Processing',
    description: 'The Central Public Authority is processing your request under the RTI Act, 2005.'
  },
  {
    key: 'Response Received',
    label: 'Response Received',
    description: 'The Central Public Authority has provided an official response to your RTI application.'
  }
];
