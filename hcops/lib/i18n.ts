/**
 * HCOPS Internationalization (i18n) Configuration
 * Supports English and Amharic with Ethiopian calendar
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Language type for type-safe language switching
export type Lang = 'en' | 'am';

// ============================================================================
// AMHARIC TRANSLATIONS
// ============================================================================

const amharicTranslations = {
  // Navigation
  dashboard: 'ዳሸቦርድ',
  home: 'ቤት',
  crimeReports: 'ወንጀል ሪፖርት',
  trafficReports: '交通 ሪፖርት',
  missingPerson: 'የጠፋ ሰው',
  nominations: 'ስያሜ',
  detectives: 'የመрасследование ጉዳዮች',
  employees: 'ሠራተኞች',
  leaves: 'ሞክለት',
  payroll: 'ሚስጥር ሰሪ',
  users: 'ተጠቃሚዎች',
  settings: 'ቅንብሮች',
  logout: 'ወደ ውጭ ሂድ',

  // Common Actions
  submit: 'አስገባ',
  save: 'ማስቀመጫ',
  edit: 'ቅርጫት',
  delete: 'ሰርዝ',
  cancel: 'ስብ ስራ',
  confirm: 'አረጋግጥ',
  yes: 'አዎ',
  no: 'አይ',
  back: 'ወደ ኋላ',
  next: 'ቀጣይ',
  previous: 'ያለፈ',
  close: 'ዝጋ',
  search: 'ፍለጋ',
  filter: 'ማጣሪያ',
  sort: 'መደርደር',
  export: 'ወደ ውጭ አውጣ',
  import: 'ወደ ውስጥ አምጣ',
  download: 'ያውርዱ',
  upload: 'ሰቅለው ያስቀምጡ',
  add: 'ጨምር',
  remove: 'ወግደው ሂዱ',
  apply: 'ተግብር',
  reset: 'ዳግም ያስጀምር',
  copy: 'ቅዳ',
  share: 'ተጋብዝ',

  // Status
  pending: 'ሳቢ',
  approved: 'ተጋጀበ',
  rejected: 'ተከልክለ',
  submitted: 'ገብቷል',
  draft: 'ረቂቅ',
  closed: 'ዝግ',
  active: 'ንቁ',
  inactive: 'ንቁ ያልሆነ',

  // Form Labels
  email: 'ኢሜይል',
  phone: 'ስልክ',
  name: 'ስም',
  firstName: 'የመጀመሪያ ስም',
  lastName: 'የመጨረሻ ስም',
  address: 'አድራሻ',
  date: 'ቀን',
  time: 'ሰዓት',
  description: 'መግለጫ',
  notes: 'ማስታወሻዎች',
  comments: 'አስተያየት',
  attachments: 'ተያይዥ ፋይሎች',
  password: 'ይህ ሬሳ',
  confirmPassword: 'ይህ ሬሳ አረጋግጥ',

  // Form Validations
  required: 'ይህ ሜዳ ያስፈልጋል',
  invalidEmail: 'ልክ ያልሆነ ኢሜይል አድራሻ',
  invalidPhone: 'ልክ ያልሆነ ስልክ ቁጥር',
  passwordTooShort: 'ይህ ሬሳ ቅጥር ነው',
  passwordMismatch: 'ይህ ሬሳ አይዛመዱም',
  minLength: 'ቅጥር ነው',
  maxLength: 'ብዙ ነው',

  // Crime Report
  crimeType: 'ወንጀል ዓይነት',
  crimeLocation: 'ወንጀል ቦታ',
  crimeDate: 'ወንጀል ቀን',
  crimeDescription: 'ወንጀል መግለጫ',
  victims: 'ስጋት ወደውት',
  perpetrators: 'ወንጀለኞች',
  evidence: 'ማስረጃ',
  witnesses: 'ምስክር',

  // Traffic Report
  vehicleNumber: 'መኪናው ቁጥር',
  driverName: 'ሰሪ ስም',
  accident: 'አደጋ',
  violation: 'ጥሰትስ',
  fineAmount: 'ፍንጭ መጠን',
  trafficStatus: 'ትራፊክ ሁኔታ',

  // Missing Person
  missingPersonName: 'የጠፋ ሰው ስም',
  age: 'ዕድሜ',
  gender: 'ፆታ',
  lastSeen: 'ተወስደ ኋላ',
  photo: 'ፎቶ',
  rewardInfo: 'ሪዋርድ መረጃ',

  // Leave Request
  leaveType: 'ሞክለት ዓይነት',
  startDate: 'ማስጀመር ቀን',
  endDate: 'ማጠናቀቅ ቀን',
  reason: 'ምክንያት',
  approver: 'አሳዮር',
  status: 'ሁኔታ',

  // Payroll
  salary: 'ደሞዝ',
  bonus: 'ሊቅ',
  deductions: 'ቅነሳ',
  netAmount: 'ንጹህ መጠን',
  paymentDate: 'ክፍያ ቀን',
  bankAccount: 'ባንክ ሂሳብ',

  // Case Management
  caseNumber: 'ጉዳይ ቁጥር',
  caseType: 'ጉዳይ ዓይነት',
  investigator: 'ምርመራ',
  casePriority: 'ጉዳይ ቅድሚያ',
  caseStatus: 'ጉዳይ ሁኔታ',

  // Messages
  success: 'ተሳክቶ',
  error: 'ስህተት',
  warning: 'ማስጠንቀቂያ',
  info: 'መረጃ',
  loading: 'በመጫን ላይ...',
  noData: 'ምንም ውሂብ የለም',
  noResults: 'ምንም ውጤት የለም',
  confirmDelete: 'ይህን መሰረዝ ይፈልጋሉ?',
  deletedSuccessfully: 'በተሳካ ሁኔታ ተወግዷል',
  savedSuccessfully: 'በተሳካ ሁኔታ ተቀምጧል',
  errorOccurred: 'ስህተት ተከስቷል',

  // Date & Time
  today: 'ዛሬ',
  yesterday: 'ትናንት',
  tomorrow: 'ነገ',
  thisWeek: 'ይህ ሳምንት',
  thisMonth: 'ይህ ወር',
  thisYear: 'ይህ ዓመት',
  january: 'ጃንዋሪ',
  february: 'ፌብርዋሪ',
  march: 'ማርች',
  april: 'ሚያዙያ',
  may: 'ሚያ',
  june: 'ጁን',
  july: 'ጁላይ',
  august: 'ኦገስት',
  september: 'ሴፕቴምበር',
  october: 'ኦክቶበር',
  november: 'ኖቬምበር',
  december: 'ዲሴምበር',

  // Roles
  admin: 'አስተዳዳሪ',
  policeHead: 'ፖሊስ ዋና',
  detective: 'ምርመራ',
  trafficOfficer: 'ትራፊክ ኦፊሰር',
  hrManager: 'ሰዎች ሪሶርስ ሪያ',

  // Headers
  welcomeBack: 'ደህና መጡ',
  recentActivity: 'ቅርብ ሕቤት',
  stats: 'ስታቲስቲክስ',

  // Public landing page
  landingSkip: 'ወደ ይዘት ዝለል',
  landingBrand: 'የሆሳዕና ከተማ የመስመር ላይ ፖሊስ ጣቢያ',
  landingNavHome: 'መነሻ',
  landingNavAbout: 'ስለ አገልግሎቱ',
  landingNavServices: 'አገልግሎቶች',
  landingNavContact: 'ያግኙን',
  landingLogin: 'ይግቡ',
  landingOpenMenu: 'ምናሌ ክፈት',
  landingCloseMenu: 'ምናሌ ዝጋ',
  landingHeroKicker: 'የሆሳዕና ከተማ ፖሊስ',
  landingHeroTitle: 'የሆሳዕና ከተማ የመስመር ላይ ፖሊስ ጣቢያ',
  landingHeroBody: 'ወንጀል ያሳውቁ፣ ያስገቡትን ሪፖርት ይከታተሉ፣ እና በHCOPS ውስጥ ያሉ የዜጎች አገልግሎቶችን ይጠቀሙ።',
  landingReportCrime: 'ወንጀል ያሳውቁ',
  landingTrackReport: 'ሪፖርት ይከታተሉ',
  landingAboutTitle: 'ስለ አገልግሎቱ',
  landingAboutLead: 'HCOPS የሆሳዕና ከተማ ፖሊስ ለከተማው ነዋሪዎች የሚሰጠው የመስመር ላይ አገልግሎት ነው።',
  landingMissionTitle: 'ተልዕኮ',
  landingMission: 'ነዋሪዎች ክስተት በግልጽ እንዲያሳውቁ እና ሪፖርታቸውን ከከተማው ፖሊስ ጋር እንዲከታተሉ መንገድ መስጠት።',
  landingPurposeTitle: 'ዓላማ',
  landingPurpose: 'የመስመር ላይ ጣቢያው የወንጀል ሪፖርት፣ የሪፖርት ክትትል፣ የትራፊክ ክስተት ሪፖርት እና የህዝብ ደህንነት መረጃ ይደግፋል። የመኮንን መሣሪያዎች ከመግቢያ በኋላ ይገኛሉ።',
  landingServicesTitle: 'አገልግሎቶች',
  landingServicesLead: 'እያንዳንዱ አገልግሎት በHCOPS ውስጥ ያለውን ገጽ ይከፍታል።',
  landingSvcCrimeTitle: 'የመስመር ላይ የወንጀል ሪፖርት',
  landingSvcCrimeBody: 'ስርቆት፣ ጥቃት፣ ማጭበርበር እና ሌሎች የወንጀል ክስተቶችን በሪፖርት ቅጹ ያሳውቁ።',
  landingSvcTrackTitle: 'የወንጀል ሪፖርት ክትትል',
  landingSvcTrackBody: 'አስቀድመው ያስገቡትን ሪፖርት በክትትል ገጹ ይከታተሉ።',
  landingSvcTrafficTitle: 'የትራፊክ ክስተት ሪፖርት',
  landingSvcTrafficBody: 'የትራፊክ አደጋ ወይም የመንገድ ክስተት በትራፊክ ቅጹ ያሳውቁ።',
  landingSvcSafetyTitle: 'የህዝብ ደህንነት መረጃ',
  landingSvcSafetyBody: 'በደህንነት እንዴት እንደሚያሳውቁ እና ከማስገባት በኋላ ምን እንደሚያቆዩ ያንብቡ።',
  landingOpenService: 'አገልግሎቱን ክፈት',
  landingReadGuidance: 'መረጃውን ያንብቡ',
  landingSafetyTitle: 'የህዝብ ደህንነት መረጃ',
  landingSafety1Title: 'በደህንነት ላይ ሲሆኑ ያሳውቁ',
  landingSafety1: 'አስቸኳይ ላልሆነ ሪፖርት የመስመር ላይ ቅጹን ይጠቀሙ። ወዲያው አደጋ ላይ ከሆኑ የአካባቢ የአደጋ ጊዜ አገልግሎት ያግኙ ወይም ወደ ቅርብ ፖሊስ ጣቢያ ይሂዱ።',
  landingSafety2Title: 'ግልጽ መግለጫ ይስጡ',
  landingSafety2: 'ምን እንደተከሰተ፣ መቼ እንደተከሰተ እና የት እንደተከሰተ ያካትቱ። እርግጠኛ ባልሆኑበት ግምት አያስገቡ።',
  landingSafety3Title: 'ማጣቀሻዎን ያቆዩ',
  landingSafety3: 'ካስገቡ በኋላ ሪፖርቱን በኋላ ለመከታተል ከማረጋገጫው የተሰጠውን ማጣቀሻ ያቆዩ።',
  landingSafety4Title: 'እራስዎ አይመርምሩ',
  landingSafety4: 'የሚያውቁትን ያጋሩ። ተጠርጣሪዎችን አይከተሉ ወይም አደጋ ላይ የሚጥል ማስረጃ አይሰብስቡ።',
  landingHowTitle: 'እንዴት ይሰራል',
  landingHowLead: 'ዜጎች ሪፖርት በመግቢያው ያስገባሉ፣ ከዚያም በዚያ ማስገቢያ ማጣቀሻ ይከታተሉታል።',
  landingStep1Title: 'ይግቡ',
  landingStep1: 'የዜጎች አገልግሎቱን ይክፈቱ። ገጹ ከጠየቀ ይግቡ።',
  landingStep2Title: 'ሪፖርቱን ያስገቡ',
  landingStep2: 'የወንጀል ወይም የትራፊክ ቅጹን በሚያውቁት ዝርዝር ይሙሉ።',
  landingStep3Title: 'ማጣቀሻ ይቀበሉ',
  landingStep3: 'ያለው ማረጋገጫ የማስገቢያዎን ማጣቀሻ ይይዛል።',
  landingStep4Title: 'ሪፖርቱን ይከታተሉ',
  landingStep4: 'የክትትል ገጹን ይክፈቱ እና የዚያ ማስገቢያ ሁኔታ ይመልከቱ።',
  landingContactTitle: 'ያግኙን',
  landingContactLead: 'በHCOPS ውስጥ ያሉ የሆሳዕና ከተማ ፖሊስ አገልግሎቶችን በመስመር ላይ ጣቢያው ያግኙ።',
  landingAreaLabel: 'የአገልግሎት አካባቢ',
  landingArea: 'ሆሳዕና ከተማ፣ ሀዲያ ዞን',
  landingChannelLabel: 'የመስመር ላይ መንገድ',
  landingChannel: 'ወንጀል ለማሳወቅ፣ የትራፊክ ክስተት ለማሳወቅ ወይም ሪፖርት ለመከታተል ወደ ዜጎች መግቢያ ይግቡ።',
  landingAddressLabel: 'ስልክ እና የጎዳና አድራሻ',
  landingAddress: 'ይህ ሥርዓት ኦፊሴላዊ የስልክ ቁጥር ወይም የጎዳና አድራሻ አያትም። ለአስቸኳይ አደጋ የአካባቢ የአደጋ ጊዜ አገልግሎት ያግኙ ወይም በአካል ወደ ቅርብ ፖሊስ ጣቢያ ይሂዱ።',
  landingGoLogin: 'ወደ መግቢያ ይሂዱ',
  landingFooterLinks: 'አስፈላጊ አገናኞች',
  landingFooterContact: 'መገናኛ',
  landingRights: 'መብቱ በህግ የተጠበቀ ነው።',
  landingLangLabel: 'ቋንቋ',
};

// ============================================================================
// ENGLISH TRANSLATIONS
// ============================================================================

const englishTranslations = {
  // Navigation
  dashboard: 'Dashboard',
  home: 'Home',
  crimeReports: 'Crime Reports',
  trafficReports: 'Traffic Reports',
  missingPerson: 'Missing Person',
  nominations: 'Nominations',
  detectives: 'Detective Cases',
  employees: 'Employees',
  leaves: 'Leave Requests',
  payroll: 'Payroll',
  users: 'Users',
  settings: 'Settings',
  logout: 'Logout',

  // Common Actions
  submit: 'Submit',
  save: 'Save',
  edit: 'Edit',
  delete: 'Delete',
  cancel: 'Cancel',
  confirm: 'Confirm',
  yes: 'Yes',
  no: 'No',
  back: 'Back',
  next: 'Next',
  previous: 'Previous',
  close: 'Close',
  search: 'Search',
  filter: 'Filter',
  sort: 'Sort',
  export: 'Export',
  import: 'Import',
  download: 'Download',
  upload: 'Upload',
  add: 'Add',
  remove: 'Remove',
  apply: 'Apply',
  reset: 'Reset',
  copy: 'Copy',
  share: 'Share',

  // Status
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  submitted: 'Submitted',
  draft: 'Draft',
  closed: 'Closed',
  active: 'Active',
  inactive: 'Inactive',

  // Form Labels
  email: 'Email',
  phone: 'Phone',
  name: 'Name',
  firstName: 'First Name',
  lastName: 'Last Name',
  address: 'Address',
  date: 'Date',
  time: 'Time',
  description: 'Description',
  notes: 'Notes',
  comments: 'Comments',
  attachments: 'Attachments',
  password: 'Password',
  confirmPassword: 'Confirm Password',

  // Form Validations
  required: 'This field is required',
  invalidEmail: 'Invalid email address',
  invalidPhone: 'Invalid phone number',
  passwordTooShort: 'Password is too short',
  passwordMismatch: 'Passwords do not match',
  minLength: 'Too short',
  maxLength: 'Too long',

  // Crime Report
  crimeType: 'Crime Type',
  crimeLocation: 'Crime Location',
  crimeDate: 'Crime Date',
  crimeDescription: 'Crime Description',
  victims: 'Victims',
  perpetrators: 'Perpetrators',
  evidence: 'Evidence',
  witnesses: 'Witnesses',

  // Traffic Report
  vehicleNumber: 'Vehicle Number',
  driverName: 'Driver Name',
  accident: 'Accident',
  violation: 'Violation',
  fineAmount: 'Fine Amount',
  trafficStatus: 'Traffic Status',

  // Missing Person
  missingPersonName: 'Missing Person Name',
  age: 'Age',
  gender: 'Gender',
  lastSeen: 'Last Seen',
  photo: 'Photo',
  rewardInfo: 'Reward Info',

  // Leave Request
  leaveType: 'Leave Type',
  startDate: 'Start Date',
  endDate: 'End Date',
  reason: 'Reason',
  approver: 'Approver',
  status: 'Status',

  // Payroll
  salary: 'Salary',
  bonus: 'Bonus',
  deductions: 'Deductions',
  netAmount: 'Net Amount',
  paymentDate: 'Payment Date',
  bankAccount: 'Bank Account',

  // Case Management
  caseNumber: 'Case Number',
  caseType: 'Case Type',
  investigator: 'Investigator',
  casePriority: 'Priority',
  caseStatus: 'Case Status',

  // Messages
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  info: 'Information',
  loading: 'Loading...',
  noData: 'No data available',
  noResults: 'No results found',
  confirmDelete: 'Are you sure you want to delete this?',
  deletedSuccessfully: 'Deleted successfully',
  savedSuccessfully: 'Saved successfully',
  errorOccurred: 'An error occurred',

  // Date & Time
  today: 'Today',
  yesterday: 'Yesterday',
  tomorrow: 'Tomorrow',
  thisWeek: 'This Week',
  thisMonth: 'This Month',
  thisYear: 'This Year',
  january: 'January',
  february: 'February',
  march: 'March',
  april: 'April',
  may: 'May',
  june: 'June',
  july: 'July',
  august: 'August',
  september: 'September',
  october: 'October',
  november: 'November',
  december: 'December',

  // Roles
  admin: 'Administrator',
  policeHead: 'Police Head',
  detective: 'Detective',
  trafficOfficer: 'Traffic Officer',
  hrManager: 'HR Manager',

  // Headers
  welcomeBack: 'Welcome Back',
  recentActivity: 'Recent Activity',
  stats: 'Statistics',

  // Public landing page
  landingSkip: 'Skip to content',
  landingBrand: 'Hossana City Online Police Station',
  landingNavHome: 'Home',
  landingNavAbout: 'About',
  landingNavServices: 'Services',
  landingNavContact: 'Contact',
  landingLogin: 'Login',
  landingOpenMenu: 'Open menu',
  landingCloseMenu: 'Close menu',
  landingHeroKicker: 'Hossana City Police',
  landingHeroTitle: 'The online police station for Hossana City',
  landingHeroBody: 'Report a crime, follow a report you have submitted, and open the citizen services already provided by HCOPS.',
  landingReportCrime: 'Report a Crime',
  landingTrackReport: 'Track Report',
  landingAboutTitle: 'About the service',
  landingAboutLead: 'HCOPS is the online service of Hossana City Police for residents of Hossana City.',
  landingMissionTitle: 'Mission',
  landingMission: 'Give residents a clear and reliable way to report an incident and follow that report with the city police.',
  landingPurposeTitle: 'Purpose',
  landingPurpose: 'The online station supports crime reporting, report tracking, traffic incident reporting, and public safety information. Officer tools stay behind sign-in.',
  landingServicesTitle: 'Services',
  landingServicesLead: 'Each service opens the existing HCOPS page for that task.',
  landingSvcCrimeTitle: 'Online crime reporting',
  landingSvcCrimeBody: 'Report theft, assault, fraud, and other criminal incidents through the crime report form.',
  landingSvcTrackTitle: 'Crime report tracking',
  landingSvcTrackBody: 'Follow a report you have already submitted, using the tracking page.',
  landingSvcTrafficTitle: 'Traffic incident reporting',
  landingSvcTrafficBody: 'Report a traffic accident or road incident through the traffic form.',
  landingSvcSafetyTitle: 'Public safety information',
  landingSvcSafetyBody: 'Read how to report safely and what to keep after you submit.',
  landingOpenService: 'Open service',
  landingReadGuidance: 'Read guidance',
  landingSafetyTitle: 'Public safety information',
  landingSafety1Title: 'Report when you are safe',
  landingSafety1: 'Use the online form for a non-emergency report. If you are in immediate danger, contact local emergency services or go to the nearest police station.',
  landingSafety2Title: 'Give a clear account',
  landingSafety2: 'Include what happened, when it happened, and where it happened. Leave out a guess when you are not sure.',
  landingSafety3Title: 'Keep your reference',
  landingSafety3: 'After you submit, keep the reference from the confirmation so you can track the report later.',
  landingSafety4Title: 'Do not investigate yourself',
  landingSafety4: 'Share what you know. Do not follow a suspect or collect evidence in a way that puts you at risk.',
  landingHowTitle: 'How it works',
  landingHowLead: 'Citizens submit a report in the portal, then track it with the reference from that submission.',
  landingStep1Title: 'Sign in',
  landingStep1: 'Open the citizen service. Sign in if the page asks you to.',
  landingStep2Title: 'Submit the report',
  landingStep2: 'Complete the crime or traffic form with the details you know.',
  landingStep3Title: 'Receive a reference',
  landingStep3: 'The existing confirmation keeps the reference for your submission.',
  landingStep4Title: 'Track the report',
  landingStep4: 'Open Track Report and follow the status of that submission.',
  landingContactTitle: 'Contact',
  landingContactLead: 'Use the online station to reach the Hossana City Police services that are available in HCOPS.',
  landingAreaLabel: 'Service area',
  landingArea: 'Hossana City, Hadiya Zone',
  landingChannelLabel: 'Online channel',
  landingChannel: 'Sign in to report a crime, report a traffic incident, or track a report.',
  landingAddressLabel: 'Telephone and street address',
  landingAddress: 'This system does not publish an official telephone number or street address. For immediate danger, contact local emergency services or visit the nearest police station in person.',
  landingGoLogin: 'Go to sign in',
  landingFooterLinks: 'Important links',
  landingFooterContact: 'Contact',
  landingRights: 'All rights reserved.',
  landingLangLabel: 'Language',
};

// ============================================================================
// i18n CONFIGURATION
// ============================================================================

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      am: {
        translation: amharicTranslations,
      },
      en: {
        translation: englishTranslations,
      },
    },
    fallbackLng: 'am', // Default to Amharic for Ethiopian market
    defaultNS: 'translation',
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false, // React already protects against XSS
    },
  });

export default i18n;

// ============================================================================
// EXPORTS FOR COMPONENTS
// ============================================================================

// Language options for language switcher
export const languages = [
  { code: 'en' as Lang, name: 'English', native: 'English', label: 'EN' },
  { code: 'am' as Lang, name: 'አማርኛ', native: 'አማርኛ', label: 'AM' },
];

// Static translations dictionary — use for `tr = translations[lang]` pattern
export const translations: Record<Lang, typeof englishTranslations & { [key: string]: string }> = {
  en: englishTranslations as any,
  am: amharicTranslations as any,
};

// Translation helper function (alias for i18n.t)
export const t = (key: string, options?: any) => i18n.t(key, options);

// ============================================================================
// ETHIOPIAN DATE FORMATTING UTILITIES
// ============================================================================

/**
 * Convert Gregorian date to Ethiopian date
 * Ethiopian calendar is 7-8 years behind Gregorian
 */
export const toEthiopianDate = (gregorianDate: Date): string => {
  if (!gregorianDate) return '';

  const greg = new Date(gregorianDate);

  // Ethiopian calendar is 7 years 8 months behind
  let ethiopianYear = greg.getFullYear() - 8;
  let ethiopianMonth = greg.getMonth() + 1;

  // If before September (Ethiopian New Year), year is still previous Ethiopian year
  if (greg.getMonth() < 8) {
    ethiopianYear -= 1;
  }

  // Ethiopian months (Amharic names)
  const ethiopianMonths = [
    'ጃንዋሪ', 'ፌብርዋሪ', 'ማርች', 'ሚያዙያ', 'ሚያ', 'ጁን',
    'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር',
  ];

  const monthName = ethiopianMonths[ethiopianMonth - 1];
  const day = greg.getDate();

  return `${day} ${monthName} ${ethiopianYear}`;
};

/**
 * Convert Ethiopian date to Gregorian
 */
export const toGregorianDate = (ethiopianDate: string): Date => {
  // Parse "day monthName year" format
  const parts = ethiopianDate.split(' ');
  const day = parseInt(parts[0]);
  const year = parseInt(parts[2]);

  // Add 8 years to get Gregorian year
  const gregorianYear = year + 8;

  // Ethiopian months start in September, so add 8 months
  const gregorianMonth = 8;

  return new Date(gregorianYear, gregorianMonth, day);
};

/**
 * Format date to Amharic format with Ethiopian calendar
 */
export const formatDateAmharic = (date: Date): string => {
  if (!date) return '';
  return toEthiopianDate(date);
};

/**
 * Format date to English format
 */
export const formatDateEnglish = (date: Date): string => {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

/**
 * Format date based on current language
 */
export const formatDateByLanguage = (date: Date, language: string = i18n.language): string => {
  if (!date) return '';
  return language === 'am' ? formatDateAmharic(date) : formatDateEnglish(date);
};

// ============================================================================
// ETHIOPIAN NUMBER FORMATTING
// ============================================================================

/**
 * Format number to Amharic numerals
 */
export const formatNumberAmharic = (num: number): string => {
  const amharicNumerals = ['፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱', '0'];
  return num.toString().split('').map(digit => amharicNumerals[parseInt(digit)]).join('');
};

/**
 * Format currency to Amharic
 */
export const formatCurrencyAmharic = (amount: number): string => {
  return new Intl.NumberFormat('am-ET', {
    style: 'currency',
    currency: 'ETB',
  }).format(amount);
};

/**
 * Format currency based on language
 */
export const formatCurrency = (amount: number, language: string = i18n.language): string => {
  if (language === 'am') {
    return new Intl.NumberFormat('am-ET', {
      style: 'currency',
      currency: 'ETB',
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

// ============================================================================
// ETHIOPIAN PHONE NUMBER VALIDATION
// ============================================================================

/**
 * Validate Ethiopian phone number
 * Formats: +251912345678 or 0912345678
 */
export const validateEthiopianPhone = (phone: string): boolean => {
  if (!phone) return false;
  const pattern = /^(\+251|0)(9)\d{8}$/;
  return pattern.test(phone.replace(/\s/g, ''));
};

/**
 * Format Ethiopian phone number
 */
export const formatEthiopianPhone = (phone: string): string => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+251${cleaned.slice(1)}`;
  }
  return phone;
};

// ============================================================================
// ETHIOPIAN ID VALIDATION
// ============================================================================

/**
 * Validate Ethiopian national ID
 * Format: 2-digit serial + 2-digit sex/status + 6-digit birth date + 3-digit sequence + 1-digit checksum
 */
export const validateEthiopianID = (id: string): boolean => {
  if (!id) return false;
  const pattern = /^\d{14}$/;
  return pattern.test(id);
};

// ============================================================================
// ETHIOPIAN HOLIDAYS
// ============================================================================

export const ethiopianHolidays = [
  { date: '01-01', name: 'Ethiopian Christmas (ታህሳስ)', amharic: 'ታህሳስ 1' },
  { date: '01-19', name: 'Timkat/Epiphany (ጅብ)', amharic: 'ጅብ' },
  { date: '03-02', name: 'Battle of Adwa (አድዋ)', amharic: 'አድዋ' },
  { date: '05-01', name: 'May Day (ሰኞ)', amharic: 'ሰኞ' },
  { date: '05-28', name: 'Derg Fall (ደርግ ውድቀት)', amharic: 'ደርግ ውድቀት' },
  { date: '09-11', name: 'Ethiopian New Year (ፋሲካ)', amharic: 'ፋሲካ' },
  { date: '09-27', name: 'Meskel (መስቀል)', amharic: 'መስቀል' },
];

/**
 * Check if date is an Ethiopian holiday
 */
export const isEthiopianHoliday = (date: Date): boolean => {
  const monthDay = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return ethiopianHolidays.some(holiday => holiday.date === monthDay);
};

/**
 * Get holiday name for a date
 */
export const getHolidayName = (date: Date, language: string = 'en'): string | null => {
  const monthDay = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const holiday = ethiopianHolidays.find(h => h.date === monthDay);
  if (!holiday) return null;
  return language === 'am' ? holiday.amharic : holiday.name;
};

export { amharicTranslations, englishTranslations };
