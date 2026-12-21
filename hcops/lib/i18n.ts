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
  dashboard: 'ዳሽቦርድ',
  home: 'መነሻ',
  crimeReports: 'የወንጀል ሪፖርቶች',
  trafficReports: 'የትራፊክ ሪፖርቶች',
  missingPerson: 'የጠፋ ሰው',
  nominations: 'የእጩዎች ምርጫ',
  detectives: 'የመርማሪ ጉዳዮች',
  employees: 'ሠራተኞች',
  leaves: 'የፈቃድ ጥያቄዎች',
  payroll: 'የደመወዝ ክፍያ',
  users: 'ተጠቃሚዎች',
  settings: 'ቅንብሮች',
  logout: 'ወደ ውጭ ሂድ',
  signOut: 'ውጣ',
  logoutConfirmTitle: 'ከመለያዎ ይውጡ?',
  logoutConfirmMessage: 'በእርግጥ መውጣት ይፈልጋሉ?',
  openMenu: 'ምናሌ ክፈት',
  quickSearch: 'ፈጣን ፍለጋ',
  notifications: 'ማሳወቂያዎች',

  // Common Actions
  submit: 'አስገባ',
  save: 'አስቀምጥ',
  edit: 'አርትዕ',
  delete: 'ሰርዝ',
  cancel: 'ይቅር',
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
  export: 'ወደ ውጭ ላክ',
  import: 'አስገባ',
  download: 'ያውርዱ',
  upload: 'ሰቅለው ያስቀምጡ',
  add: 'ጨምር',
  remove: 'አስወግድ',
  apply: 'ተግብር',
  reset: 'ዳግም አስጀምር',
  copy: 'ቅዳ',
  share: 'አጋራ',

  // Status
  pending: 'በመጠባበቅ ላይ',
  approved: 'ጸድቋል',
  rejected: 'ውድቅ ተደርጓል',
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
  password: 'የይለፍ ቃል',
  confirmPassword: 'የይለፍ ቃል ያረጋግጡ',

  // Form Validations
  required: 'ይህ ሜዳ ያስፈልጋል',
  invalidEmail: 'ልክ ያልሆነ ኢሜይል አድራሻ',
  invalidPhone: 'ልክ ያልሆነ ስልክ ቁጥር',
  passwordTooShort: 'የይለፍ ቃሉ በጣም አጭር ነው',
  passwordMismatch: 'የይለፍ ቃሎቹ አይዛመዱም',
  minLength: 'ቅጥር ነው',
  maxLength: 'ብዙ ነው',

  // Crime Report
  crimeType: 'ወንጀል ዓይነት',
  crimeLocation: 'ወንጀል ቦታ',
  crimeDate: 'ወንጀል ቀን',
  crimeDescription: 'ወንጀል መግለጫ',
  victims: 'ተጎጂዎች',
  perpetrators: 'ወንጀለኞች',
  evidence: 'ማስረጃ',
  witnesses: 'ምስክር',

  // Traffic Report
  vehicleNumber: 'መኪናው ቁጥር',
  driverName: 'ሰሪ ስም',
  accident: 'አደጋ',
  violation: 'ጥሰትስ',
  fineAmount: 'የቅጣት መጠን',
  trafficStatus: 'ትራፊክ ሁኔታ',

  // Missing Person
  missingPersonName: 'የጠፋ ሰው ስም',
  age: 'ዕድሜ',
  gender: 'ፆታ',
  lastSeen: 'መጨረሻ የታየበት',
  photo: 'ፎቶ',
  rewardInfo: 'የሽልማት መረጃ',

  // Leave Request
  leaveType: 'የፈቃድ ዓይነት',
  startDate: 'ማስጀመር ቀን',
  endDate: 'ማጠናቀቅ ቀን',
  reason: 'ምክንያት',
  approver: 'አጽዳቂ',
  status: 'ሁኔታ',

  // Payroll
  salary: 'ደሞዝ',
  bonus: 'ጉርሻ',
  deductions: 'ቅነሳ',
  netAmount: 'ንጹህ መጠን',
  paymentDate: 'ክፍያ ቀን',
  bankAccount: 'ባንክ ሂሳብ',

  // Case Management
  caseNumber: 'ጉዳይ ቁጥር',
  caseType: 'ጉዳይ ዓይነት',
  investigator: 'መርማሪ',
  casePriority: 'የጉዳይ ቅድሚያ',
  caseStatus: 'ጉዳይ ሁኔታ',

  // Messages
  success: 'ተሳክቷል',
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
  recentActivity: 'የቅርብ ጊዜ እንቅስቃሴ',
  stats: 'ስታቲስቲክስ',

  // Public landing page
  landingSkip: 'ወደ ይዘት ዝለል',
  landingBrand: 'HCOPS',
  landingNavHome: 'መነሻ',
  landingNavAbout: 'ስለ አገልግሎቱ',
  landingNavServices: 'አገልግሎቶች',
  landingNavFeedback: 'የአገልግሎት መመሪያዎች',
  landingNavContact: 'ያግኙን',
  landingLogin: 'ይግቡ',
  landingSignup: 'መለያ ይፍጠሩ',
  landingOpenMenu: 'ምናሌ ክፈት',
  landingCloseMenu: 'ምናሌ ዝጋ',
  landingHeroKicker: 'የሆሳዕና ከተማ ፖሊስ',
  landingHeroTitle: 'የሆሳዕና ከተማ የመስመር ላይ ፖሊስ ጣቢያ',
  landingHeroBody: 'ወንጀል ያሳውቁ፣ ያስገቡትን ሪፖርት ይከታተሉ፣ እና በHCOPS ውስጥ ያሉ የዜጎች አገልግሎቶችን ይጠቀሙ።',
  landingBannerAlt: 'የሆሳዕና ከተማ እና ዙሪያዋ እይታ',
  landingBannerCaption: 'ሆሳዕና ከተማ • የህዝብ ደህንነት አገልግሎቶች',
  landingQuickAccessTitle: 'የዜጎች አገልግሎቶች',
  landingQuickAccessBody: 'የወንጀል ሪፖርት ያቅርቡ፣ የትራፊክ ክስተት ያሳውቁ ወይም ያስገቡትን ሪፖርት ይከታተሉ።',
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
  landingTestimonialEyebrow: 'የአገልግሎት ተሞክሮዎች',
  landingTestimonialTitle: 'የአገልግሎት ታሪኮች',
  landingTestimonialStoryLabel: 'ለማብራሪያ የቀረበ ሁኔታ',
  landingTestimonialDisclaimer: 'ለማብራሪያ ብቻ ነው፤ እውነተኛ የዜጋ ግምገማ ወይም ደረጃ አይደለም።',
  landingOutOfFive: 'ከ 5',
  landingShowMore: 'ተጨማሪ ይመልከቱ',
  landingShowLess: 'ያነሰ ይመልከቱ',
  landingTestimonialOpen: 'የአገልግሎት ተሞክሮውን ያንብቡ',
  landingTestimonialClose: 'መስኮቱን ዝጋ',
  landingTestimonialCrimeTitle: 'የወንጀል ሪፖርት ማስገባት',
  landingTestimonialCrimeQuote: 'የመስመር ላይ ቅጹ የወንጀል ሪፖርት ዝርዝሮቼን ከማስገባቴ በፊት ለማደራጀት ረዳኝ።',
  landingTestimonialTrafficTitle: 'የትራፊክ ክስተት ማሳወቅ',
  landingTestimonialTrafficQuote: 'የመንገድ ችግሩን መግለጽና ቦታውን ማሳወቅ በአንድ ቦታ ቀላል ነበር።',
  landingTestimonialTrackTitle: 'የሪፖርት ሁኔታን መከታተል',
  landingTestimonialTrackQuote: 'የማጣቀሻ ቁጥሩ የሪፖርቴን ሁኔታ ለመፈተሽ መንገድ ሰጠኝ።',
  landingTestimonialMissingTitle: 'የጠፋ ሰው ሪፖርት',
  landingTestimonialMissingQuote: 'ቅጹ ለጠፋ ሰው ሪፖርት የሚያስፈልጉ ዝርዝሮችን እንዳስታውስ ረዳኝ።',
  landingTestimonialAccountTitle: 'የዜጋ መለያ መፍጠር',
  landingTestimonialAccountQuote: 'መለያ መፍጠር የመስመር ላይ አገልግሎቶቹን ለማግኘት ቀላል አደረገልኝ።',
  landingTestimonialSafetyTitle: 'የደህንነት መመሪያ',
  landingTestimonialSafetyQuote: 'የደህንነት መመሪያው ሪፖርት ከማድረጌ በፊት ደህንነት ባለበት ቦታ እንድሆን አስታወሰኝ።',
  landingTestimonialNominationTitle: 'የዜጎች እጩ ማቅረብ',
  landingTestimonialNominationQuote: 'የእጩ ማቅረቢያ ቅጹ የፖሊስ አባልን አገልግሎት እንዳደንቅ አስቻለኝ።',
  landingTestimonialProfileTitle: 'የመለያ መረጃ ማየት',
  landingTestimonialProfileQuote: 'የዜጋ መገለጫዬ የመለያ ዝርዝሮቼን ለመከለስ ቦታ ሰጠኝ።',
  landingTestimonialContactTitle: 'የአገልግሎት መረጃ ማግኘት',
  landingTestimonialContactQuote: 'በገጹ ላይ የአገልግሎት መረጃንና የአደጋ ጊዜ ቁጥሩን ማግኘት ቻልኩ።',
  landingContactTitle: 'ያግኙን',
  landingContactLead: 'የሆሳዕና ከተማ ፖሊስ አገልግሎቶችን በHCOPS ያግኙ።',
  landingAreaLabel: 'የአገልግሎት አካባቢ',
  landingArea: 'ሆሳዕና ከተማ፣ ሀዲያ ዞን',
  landingChannelLabel: 'የመስመር ላይ መንገድ',
  landingChannel: 'ወንጀል ለማሳወቅ፣ የትራፊክ ክስተት ለማሳወቅ ወይም ሪፖርት ለመከታተል ወደ ዜጎች መግቢያ ይግቡ።',
  landingAddressLabel: 'የአስቸኳይ ጊዜ ስልክ',
  landingEmergencyLead: 'ለአስቸኳይ ጊዜ ወደ',
  landingEmergencySuffix: ' ይደውሉ።',
  landingGoLogin: 'ወደ መግቢያ ይሂዱ',
  landingFooterLinks: 'አስፈላጊ አገናኞች',
  landingFooterContact: 'መገናኛ',
  landingRights: 'መብቱ በህግ የተጠበቀ ነው።',
  landingLangLabel: 'ቋንቋ',
  landingDarkMode: 'ወደ ጨለማ ሁነታ ቀይር',
  landingLightMode: 'ወደ ብርሃን ሁነታ ቀይር',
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
  signOut: 'Sign out',
  logoutConfirmTitle: 'Log out?',
  logoutConfirmMessage: 'Are you sure you want to log out?',
  openMenu: 'Open menu',
  quickSearch: 'Quick search',
  notifications: 'Notifications',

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
  landingBrand: 'HCOPS',
  landingNavHome: 'Home',
  landingNavAbout: 'About',
  landingNavServices: 'Services',
  landingNavFeedback: 'Service guides',
  landingNavContact: 'Contact',
  landingLogin: 'Login',
  landingSignup: 'Create account',
  landingOpenMenu: 'Open menu',
  landingCloseMenu: 'Close menu',
  landingHeroKicker: 'Hossana City Police',
  landingHeroTitle: 'The online police station for Hossana City',
  landingHeroBody: 'Report a crime, follow a report you have submitted, and open the citizen services already provided by HCOPS.',
  landingBannerAlt: 'View of Hossana city and the surrounding landscape',
  landingBannerCaption: 'Hossana City • Online citizen services',
  landingQuickAccessTitle: 'Citizen services',
  landingQuickAccessBody: 'Submit a crime report, report a traffic incident, or follow a report you have already sent.',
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
  landingTestimonialEyebrow: 'Service experiences',
  landingTestimonialTitle: 'Service stories',
  landingTestimonialStoryLabel: 'Illustrative scenario',
  landingTestimonialDisclaimer: 'Illustrative service scenario only; this is not a real citizen review or rating.',
  landingOutOfFive: 'out of 5',
  landingShowMore: 'Show more',
  landingShowLess: 'Show less',
  landingTestimonialOpen: 'Read service experience',
  landingTestimonialClose: 'Close dialog',
  landingTestimonialCrimeTitle: 'Submit a crime report',
  landingTestimonialCrimeQuote: 'The online form helped me organize the details of my crime report before submitting it.',
  landingTestimonialTrafficTitle: 'Report a traffic incident',
  landingTestimonialTrafficQuote: 'I could describe the road issue and share its location in one place.',
  landingTestimonialTrackTitle: 'Track a report',
  landingTestimonialTrackQuote: 'The reference number gave me a way to check my report status.',
  landingTestimonialMissingTitle: 'Report a missing person',
  landingTestimonialMissingQuote: 'The form guided me through details needed for a missing-person report.',
  landingTestimonialAccountTitle: 'Create a citizen account',
  landingTestimonialAccountQuote: 'Creating an account made it easier to reach the online services.',
  landingTestimonialSafetyTitle: 'Read safety guidance',
  landingTestimonialSafetyQuote: 'The safety guidance reminded me to wait until I was somewhere safe before reporting.',
  landingTestimonialNominationTitle: 'Submit a citizen nomination',
  landingTestimonialNominationQuote: 'The nomination form gave me a way to recognize an officer’s service.',
  landingTestimonialProfileTitle: 'View your account profile',
  landingTestimonialProfileQuote: 'My citizen profile gave me a place to review my account details.',
  landingTestimonialContactTitle: 'Find service information',
  landingTestimonialContactQuote: 'I could find service information and the emergency number on the page.',
  landingContactTitle: 'Contact',
  landingContactLead: 'Access Hossana City Police services through HCOPS.',
  landingAreaLabel: 'Service area',
  landingArea: 'Hossana City, Hadiya Zone',
  landingChannelLabel: 'Online channel',
  landingChannel: 'Sign in to report a crime, report a traffic incident, or track a report.',
  landingAddressLabel: 'Emergency hotline',
  landingEmergencyLead: 'For emergencies, call',
  landingEmergencySuffix: '.',
  landingGoLogin: 'Go to sign in',
  landingFooterLinks: 'Important links',
  landingFooterContact: 'Contact',
  landingRights: 'All rights reserved.',
  landingLangLabel: 'Language',
  landingDarkMode: 'Switch to dark mode',
  landingLightMode: 'Switch to light mode',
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
    fallbackLng: 'en',
    defaultNS: 'translation',
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'hcops_lang',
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

const englishTranslationKeys = Object.fromEntries(
  Object.entries(englishTranslations).map(([key, value]) => [value.trim().toLocaleLowerCase(), key]),
) as Record<string, keyof typeof amharicTranslations>;

const amharicUiLabels: Record<string, string> = {
  'Scan current location': 'የአሁኑን ቦታ ይቃኙ',
  'Scanning location…': 'ቦታውን በመቃኘት ላይ…',
  'Your browser will ask permission. GPS coordinates are sent to OpenStreetMap for the address and included in your report. Use this only if the incident happened where you are now.': 'አሳሹ ፈቃድ ይጠይቃል። አድራሻውን ለማግኘት የGPS መጋጠሚያዎች ወደ OpenStreetMap ይላካሉ እና በሪፖርትዎ ውስጥ ይካተታሉ። ይህንን የሚጠቀሙት ክስተቱ አሁን ባሉበት ቦታ ከተፈጠረ ብቻ ነው።',
  'This device does not support location.': 'ይህ መሣሪያ የቦታ አገልግሎትን አይደግፍም።',
  'Location access was denied. Allow location access and try again.': 'የቦታ መዳረሻ ተከልክሏል። የቦታ ፈቃድ ይስጡና እንደገና ይሞክሩ።',
  'Location scan timed out. Try again.': 'የቦታ ቅኝቱ ጊዜ አልቋል። እንደገና ይሞክሩ።',
  'Your location is unavailable. Try again or enter it manually.': 'ቦታዎ አልተገኘም። እንደገና ይሞክሩ ወይም በእጅ ያስገቡ።',
  'Address lookup failed. Please enter the location manually.': 'አድራሻው አልተገኘም። ቦታውን በእጅ ያስገቡ።',
  'No address was found for this location. Please enter it manually.': 'ለዚህ ቦታ አድራሻ አልተገኘም። በእጅ ያስገቡ።',
  'Could not scan your location. Please enter it manually.': 'ቦታውን መቃኘት አልተቻለም። በእጅ ያስገቡ።',
  'Address lookup failed. GPS coordinates were filled; enter a place name manually.': 'አድራሻው አልተገኘም። የGPS መጋጠሚያዎች ተሞልተዋል፤ የቦታውን ስም በእጅ ያስገቡ።',
  dashboard: 'ዳሽቦርድ',
  'Citizen Services': 'የዜጎች አገልግሎቶች',
  'Report Crime': 'ወንጀል ሪፖርት ያድርጉ',
  'Report a Crime': 'ወንጀል ሪፖርት ያድርጉ',
  'Traffic Incident': 'የትራፊክ አደጋ',
  'Missing Person': 'የጠፋ ሰው',
  'Missing Persons': 'የጠፉ ሰዎች',
  'Nominate Officer': 'የፖሊስ አባል ይመርጡ',
  'Track Your Report': 'ሪፖርትዎን ይከታተሉ',
  'Track Report': 'ሪፖርት ይከታተሉ',
  'My Profile': 'የእኔ መገለጫ',
  'Case Management': 'የጉዳይ አስተዳደር',
  'Closure Review': 'የመዝጊያ ግምገማ',
  'Officers': 'የፖሊስ አባላት',
  'Staff Approvals': 'የሰራተኞች ማጽደቂያዎች',
  'Court Referrals': 'ወደ ፍርድ ቤት ሪፈራሎች',
  'Assigned Cases': 'የተመደቡ ጉዳዮች',
  'Evidence & Notes': 'ማስረጃዎች እና ማስታወሻዎች',
  'Citizen Tips': 'የዜጎች ጥቆማዎች',
  'Request Closure': 'ጉዳይ እንዲዘጋ ጥያቄ',
  'Accident Records': 'የአደጋ መዝገቦች',
  'Register Vehicle': 'ተሽከርካሪ ይመዝግቡ',
  'Traffic Reports': 'የትራፊክ ሪፖርቶች',
  'My Submissions': 'ያስገባኋቸው ሪፖርቶች',
  'Available Services': 'የሚገኙ አገልግሎቶች',
  'How It Works': 'እንዴት እንደሚሰራ',
  'Report theft, assault, fraud, domestic violence or any criminal activity.': 'ስርቆትን፣ ጥቃትን፣ ማጭበርበርን፣ የቤት ውስጥ ጥቃትን ወይም ማንኛውንም ወንጀል ያሳውቁ።',
  'Report traffic accidents, violations, drunk driving or road hazards.': 'የትራፊክ አደጋዎችን፣ ጥሰቶችን፣ በሰከረ ሁኔታ ማሽከርከርን ወይም የመንገድ አደጋዎችን ያሳውቁ።',
  'Report a missing person or provide information about a missing case.': 'የጠፋ ሰውን ያሳውቁ ወይም ስለጠፋ ሰው ጉዳይ መረጃ ያቅርቡ።',
  'Recognise exceptional police officers for outstanding community service.': 'ለላቀ የማህበረሰብ አገልግሎት ልዩ የፖሊስ አባላትን ይመርጡ።',
  'Check the current status of a previously submitted report using your reference number.': 'የማጣቀሻ ቁጥርዎን በመጠቀም ቀደም ሲል ያስገቡትን ሪፖርት ሁኔታ ይመልከቱ።',
  'Emergency Hotline:': 'የአስቸኳይ ጊዜ ስልክ፡',
  'Case #': 'የጉዳይ ቁጥር',
  Title: 'ርዕስ',
  Status: 'ሁኔታ',
  Submitted: 'የቀረበበት ቀን',
  Updated: 'የተዘመነበት',
  'Last Updated': 'መጨረሻ የተዘመነበት',
  Actions: 'ድርጊቶች',
  View: 'ይመልከቱ',
  Details: 'ዝርዝሮች',
  'No submissions yet': 'እስካሁን ሪፖርት አላስገቡም',
  'Loading submissions…': 'ሪፖርቶች በመጫን ላይ…',
  'Loading…': 'በመጫን ላይ…',
  'No data': 'ምንም ውሂብ የለም',
  'No data available': 'ምንም ውሂብ አልተገኘም',
  'No case status available': 'የጉዳይ ሁኔታ አልተገኘም',
  'No results found': 'ምንም ውጤት አልተገኘም',
  'No results': 'ምንም ውጤት የለም',
  'Search cases…': 'ጉዳዮችን ይፈልጉ…',
  'Search…': 'ይፈልጉ…',
  'Rows per page': 'በአንድ ገጽ የሚታዩ ረድፎች',
  'Access Service': 'አገልግሎቱን ይክፈቱ',
  Available: 'ይገኛል',
  Submit: 'ያስገቡ',
  Review: 'ይገምግሙ',
  Assigned: 'ተመድቧል',
  Track: 'ይከታተሉ',
  Retry: 'እንደገና ይሞክሩ',
  Download: 'ያውርዱ',
  Delete: 'ሰርዝ',
  'Note:': 'ማስታወሻ፡',
  'Next Step:': 'ቀጣይ እርምጃ፡',
  Previous: 'ያለፈ',
  'No matching pages': 'ተዛማጅ ገጾች አልተገኙም',
  'Total Reports': 'ጠቅላላ ሪፖርቶች',
  'Cases Opened This Year': 'በዚህ ዓመት የተከፈቱ ጉዳዮች',
  'Cases Closed This Month': 'በዚህ ወር የተዘጉ ጉዳዮች',
  'Average Resolution Time': 'አማካይ የመፍትሄ ጊዜ',
  'Closed Case Rate': 'የተዘጉ ጉዳዮች መጠን',
  'Reports This Month': 'በዚህ ወር የቀረቡ ሪፖርቶች',
  'Closed Cases': 'የተዘጉ ጉዳዮች',
  'Pending Court': 'ፍርድ ቤትን በመጠባበቅ ላይ',
  Total: 'ጠቅላላ',
  Vehicles: 'ተሽከርካሪዎች',
  Injuries: 'ጉዳቶች',
  Fatalities: 'ሞት አደጋዎች',
  Incidents: 'ክስተቶች',
  'Total Injuries': 'ጠቅላላ ጉዳቶች',
  'Total Days': 'ጠቅላላ ቀናት',
  'Total Basic': 'ጠቅላላ መሠረታዊ ደመወዝ',
  'Total Net Pay': 'ጠቅላላ የተጣራ ክፍያ',
  'In system': 'በስርዓቱ ውስጥ',
  'On duty': 'በሥራ ላይ',
  'Currently away': 'በአሁኑ ጊዜ ከሥራ ውጭ',
  'Awaiting approval': 'ማጽደቅን በመጠባበቅ ላይ',
  'Add Evidence': 'ማስረጃ ያክሉ',
  'View Tips': 'ጥቆማዎችን ይመልከቱ',
  'My Cases': 'የእኔ ጉዳዮች',
  'Common investigation tasks': 'የተለመዱ የምርመራ ተግባራት',
  'New reports awaiting assignment': 'ምደባን በመጠባበቅ ላይ ያሉ አዳዲስ ሪፖርቶች',
  'No pending reports.': 'በመጠባበቅ ላይ ሪፖርት የለም።',
  'Quick Actions': 'ፈጣን እርምጃዎች',
  'View all': 'ሁሉንም ይመልከቱ',
  'View Directory': 'ዝርዝሩን ይመልከቱ',
  'Register Criminal': 'ወንጀለኛ ይመዝግቡ',
  'View Database': 'የመረጃ ቋቱን ይመልከቱ',
  'Generate Report': 'ሪፖርት ያዘጋጁ',
  'Report Accident': 'አደጋ ያሳውቁ',
  'View Incidents': 'ክስተቶችን ይመልከቱ',
  'Manage Violations': 'ጥሰቶችን ያስተዳድሩ',
  'Email Notifications': 'የኢሜይል ማሳወቂያዎች',
  'Receive updates via email': 'ዝማኔዎችን በኢሜይል ይቀበሉ',
  'Browser Notifications': 'የአሳሽ ማሳወቂያዎች',
  'Show desktop alerts': 'በዴስክቶፕ ማሳወቂያዎችን አሳይ',
  'Assignment Alerts': 'የምደባ ማሳወቂያዎች',
  'Notify on new case or task assignments': 'አዲስ ጉዳይ ወይም ተግባር ሲመደብ ያሳውቁ',
  'System Alerts': 'የስርዓት ማሳወቂያዎች',
  'Maintenance and security notices': 'የጥገና እና የደህንነት ማስታወቂያዎች',
  'Settings saved successfully.': 'ቅንብሮች በተሳካ ሁኔታ ተቀምጠዋል።',
  'Could not load preferences.': 'ምርጫዎችን መጫን አልተቻለም።',
  'Report Missing Person': 'የጠፋ ሰው ሪፖርት ያድርጉ',
  'Nominate an Officer': 'የፖሊስ አባል ይመርጡ',
  'Missing Person Details': 'የጠፋው ሰው ዝርዝሮች',
  'Officer Details': 'የፖሊስ አባል ዝርዝሮች',
  'Crime Details': 'የወንጀል ዝርዝሮች',
  'Incident Details': 'የክስተቱ ዝርዝሮች',
  'Incident Location': 'የክስተቱ ቦታ',
  'Incident Type': 'የክስተቱ ዓይነት',
  'Incident Date': 'የክስተቱ ቀን',
  'Date of Birth': 'የትውልድ ቀን',
  'Reference Number': 'የማጣቀሻ ቁጥር',
  'Reporter Name': 'የሪፖርት አቅራቢ ስም',
  'Reporter Information': 'የሪፖርት አቅራቢ መረጃ',
  'Emergency Hotline': 'የአስቸኳይ ጊዜ ስልክ መስመር',
  'Upload Photo': 'ፎቶ ይጫኑ',
  'Upload Evidence': 'ማስረጃ ይጫኑ',
  'Click to select a file': 'ፋይል ለመምረጥ ይጫኑ',
  'Select a case…': 'ጉዳይ ይምረጡ…',
  'Select type…': 'ዓይነት ይምረጡ…',
  'Select department…': 'ክፍል ይምረጡ…',
  'Select gender…': 'ጾታ ይምረጡ…',
  'Select rank…': 'ማዕረግ ይምረጡ…',
  'Select role…': 'ሚና ይምረጡ…',
  'Select detective…': 'መርማሪ ይምረጡ…',
  'Submit Report': 'ሪፖርት ያስገቡ',
  'Submit Nomination': 'እጩ ያቅርቡ',
  'Save Draft': 'ረቂቅ ያስቀምጡ',
  'Mark as Urgent': 'አስቸኳይ ብለው ምልክት ያድርጉ',
  'Mark as urgent — requires immediate attention': 'አስቸኳይ ብለው ምልክት ያድርጉ — አፋጣኝ ትኩረት ያስፈልገዋል',
  'Form language': 'የቅጹ ቋንቋ',
  'Back to Services': 'ወደ አገልግሎቶች ተመለስ',
  'Your Name': 'ስምዎ',
  'Your Phone': 'ስልክዎ',
  'Your Relation': 'ከጠፋው ሰው ጋር ያለዎት ግንኙነት',
  'Missing Person Name': 'የጠፋው ሰው ስም',
  Age: 'ዕድሜ',
  Gender: 'ጾታ',
  'Last Seen Date': 'ለመጨረሻ ጊዜ የታየበት ቀን',
  'Last Seen Location': 'ለመጨረሻ ጊዜ የታየበት ቦታ',
  'Physical Description (min 20 chars)': 'የአካል መግለጫ (ቢያንስ 20 ቁምፊዎች)',
  'Distinguishing Features': 'መለያ ምልክቶች',
  'Email (optional)': 'ኢሜይል (አማራጭ)',
  'Your Address': 'አድራሻዎ',
  'Crime Type': 'የወንጀል ዓይነት',
  THEFT: 'ስርቆት',
  ASSAULT: 'ጥቃት',
  FRAUD: 'ማጭበርበር',
  BURGLARY: 'ቤት ሰብሮ መግባት',
  DOMESTIC_VIOLENCE: 'የቤት ውስጥ ጥቃት',
  CYBERCRIME: 'የኢንተርኔት ወንጀል',
  OTHER: 'ሌላ',
  'Date & Time': 'ቀን እና ሰዓት',
  Location: 'ቦታ',
  'Suspect Description (optional)': 'የተጠርጣሪ መግለጫ (አማራጭ)',
  'Report a New Crime': 'አዲስ ወንጀል ሪፖርት ያድርጉ',
  'Report Traffic Incident': 'የትራፊክ ክስተት ሪፖርት ያድርጉ',
  'Vehicle Type': 'የተሽከርካሪ ዓይነት',
  'License Plate': 'የታርጋ ቁጥር',
  'Driver Description': 'የሹፌሩ መግለጫ',
  'Description (min 30 chars)': 'መግለጫ (ቢያንስ 30 ቁምፊዎች)',
  'Officer Name': 'የፖሊስ አባሉ ስም',
  'Officer Badge': 'የፖሊስ መለያ ቁጥር',
  Department: 'ክፍል',
  Category: 'ምድብ',
  'Date of Service': 'የአገልግሎት ቀን',
  'Reason (min 30 chars)': 'ምክንያት (ቢያንስ 30 ቁምፊዎች)',
  'Impact (min 20 chars)': 'ተፅዕኖ (ቢያንስ 20 ቁምፊዎች)',
  'Select…': 'ይምረጡ…',
  'Family Member': 'የቤተሰብ አባል',
  Friend: 'ጓደኛ',
  Colleague: 'የሥራ ባልደረባ',
  'Concerned Citizen': 'የሚያሳስበው ዜጋ',
  Male: 'ወንድ',
  Female: 'ሴት',
  Other: 'ሌላ',
  'Minor Collision': 'ቀላል ግጭት',
  'Major Collision': 'ከባድ ግጭት',
  'Hit and Run': 'መትቶ መሸሽ',
  'Vehicle Damage': 'የተሽከርካሪ ጉዳት',
  Car: 'መኪና',
  Motorcycle: 'ሞተር ሳይክል',
  Truck: 'የጭነት መኪና',
  Bus: 'አውቶቡስ',
  CID: 'የወንጀል ምርመራ ክፍል',
  Preventive: 'የመከላከያ ክፍል',
  Traffic: 'የትራፊክ ክፍል',
  HR: 'የሰው ሀብት',
  Admin: 'አስተዳደር',
  Bravery: 'ጀግንነት',
  Professionalism: 'ሙያዊነት',
  'Community Service': 'የማህበረሰብ አገልግሎት',
  'Exceptional Duty': 'ልዩ አገልግሎት',
  'Life Saving': 'ሕይወት ማዳን',
  '09XXXXXXXX': '09XXXXXXXX',
  'Ethiopian mobile: 09... or 07...': 'የኢትዮጵያ ሞባይል፦ 09... ወይም 07...',
  'you@example.com': 'you@example.com',
  'Describe what happened in detail (min 20 characters)…': 'የተከሰተውን በዝርዝር ይግለጹ (ቢያንስ 20 ቁምፊዎች)…',
  'Physical description, clothing, vehicle…': 'የአካል ገጽታ፣ ልብስ፣ ተሽከርካሪ…',
  'e.g., DET-001': 'ለምሳሌ DET-001',
  'Explain why this officer deserves recognition…': 'ይህ የፖሊስ አባል ለምን እውቅና እንደሚገባው ያብራሩ…',
  'Describe the impact of their actions…': 'የተግባራቸውን ተፅዕኖ ይግለጹ…',
  'Relation is required': 'ግንኙነቱን ማስገባት ያስፈልጋል',
  'Age is required': 'ዕድሜ ማስገባት ያስፈልጋል',
  'Age must be a whole number between 1 and 99': 'ዕድሜው ከ1 እስከ 99 ያለ ሙሉ ቁጥር መሆን አለበት',
  'Gender is required': 'ጾታ መምረጥ ያስፈልጋል',
  'Last seen location is required': 'ለመጨረሻ ጊዜ የታየበትን ቦታ ማስገባት ያስፈልጋል',
  'Last seen date is required': 'ለመጨረሻ ጊዜ የታየበትን ቀን ማስገባት ያስፈልጋል',
  'Enter a valid last seen date': 'ትክክለኛ የታየበትን ቀን ያስገቡ',
  'Last seen date cannot be in the future': 'የመጨረሻ የታየበት ቀን ወደፊት መሆን አይችልም',
  'Last seen date must be at least 48 hours ago': 'የመጨረሻ የታየበት ቀን ቢያንስ ከ48 ሰዓት በፊት መሆን አለበት',
  'Description must be at least 20 characters': 'መግለጫው ቢያንስ 20 ቁምፊዎች መሆን አለበት',
  'Distinguishing features are required': 'መለያ ምልክቶችን ማስገባት ያስፈልጋል',
  'Address is required': 'አድራሻ ማስገባት ያስፈልጋል',
  'Please select a crime type': 'የወንጀሉን ዓይነት ይምረጡ',
  'Location is required': 'ቦታ ማስገባት ያስፈልጋል',
  'Date is required': 'ቀን ማስገባት ያስፈልጋል',
  'Enter a valid incident date': 'ትክክለኛ የክስተቱን ቀን ያስገቡ',
  'Incident date cannot be in the future': 'የክስተቱ ቀን ወደፊት መሆን አይችልም',
  'Incident type is required': 'የክስተቱን ዓይነት መምረጥ ያስፈልጋል',
  'Vehicle type is required': 'የተሽከርካሪውን ዓይነት መምረጥ ያስፈልጋል',
  'License plate is required': 'የታርጋ ቁጥር ማስገባት ያስፈልጋል',
  'Driver description is required': 'የሹፌሩን መግለጫ ማስገባት ያስፈልጋል',
  'Please describe the incident (min 30 chars)': 'ክስተቱን ይግለጹ (ቢያንስ 30 ቁምፊዎች)',
  'Officer badge is required': 'የፖሊስ መለያ ቁጥር ማስገባት ያስፈልጋል',
  'Department is required': 'ክፍል መምረጥ ያስፈልጋል',
  'Category is required': 'ምድብ መምረጥ ያስፈልጋል',
  'Date of service is required': 'የአገልግሎት ቀን ማስገባት ያስፈልጋል',
  'Enter a valid date of service': 'ትክክለኛ የአገልግሎት ቀን ያስገቡ',
  'Date of service cannot be in the future': 'የአገልግሎት ቀን ወደፊት መሆን አይችልም',
  'Reason must be at least 30 characters': 'ምክንያቱ ቢያንስ 30 ቁምፊዎች መሆን አለበት',
  'Impact must be at least 20 characters': 'ተፅዕኖው ቢያንስ 20 ቁምፊዎች መሆን አለበት',
  'Phone number is required': 'ስልክ ቁጥር ማስገባት ያስፈልጋል',
  'Phone must start with 09 or 07 and have 10 digits (e.g., 0911234567)': 'ስልክ ቁጥሩ በ09 ወይም 07 ጀምሮ 10 አሃዞች መሆን አለበት (ለምሳሌ 0911234567)',
  'Email is required': 'ኢሜይል ማስገባት ያስፈልጋል',
  'Email must contain @': 'ኢሜይሉ @ ምልክት መያዝ አለበት',
  'Please enter a valid email address': 'እባክዎ ትክክለኛ ኢሜይል ያስገቡ',
  'Name is required': 'ስም ማስገባት ያስፈልጋል',
  'Name must be at least 4 characters': 'ስሙ ቢያንስ 4 ቁምፊዎች መሆን አለበት',
  'Name can only contain letters and spaces': 'ስም ፊደሎችንና ክፍተቶችን ብቻ መያዝ ይችላል',
  'Description is required.': 'መግለጫ ማስገባት ያስፈልጋል።',
  'Minimum 20 characters required.': 'ቢያንስ 20 ቁምፊዎች ያስፈልጋሉ።',
  'Use at least four meaningful words to describe the incident.': 'ክስተቱን ለመግለጽ ቢያንስ አራት ትርጉም ያላቸውን ቃላት ይጠቀሙ።',
  'Enter a description of what happened, not repeated or keyboard characters.': 'የተከሰተውን ይግለጹ፤ ተደጋጋሚ ወይም የቁልፍ ሰሌዳ ቁምፊዎችን አይጠቀሙ።',
  'Repeated words do not provide enough incident details.': 'ተደጋጋሚ ቃላት ስለ ክስተቱ በቂ ዝርዝር አይሰጡም።',
  'This description looks unusual. Please check it; if it is accurate, it can still be submitted for staff review.': 'ይህ መግለጫ ያልተለመደ ይመስላል። እባክዎ ይመልከቱት፤ ትክክል ከሆነ ለሰራተኞች ግምገማ ማስገባት ይችላሉ።',
  'Submitting…': 'በማስገባት ላይ…',
  'Please fix the highlighted fields': 'እባክዎ በቀለም የተጠቆሙትን መስኮች ያስተካክሉ',
  'Draft saved': 'ረቂቁ ተቀምጧል',
  'Failed to submit report.': 'ሪፖርቱን ማስገባት አልተቻለም።',
  'Failed to submit report. Please try again.': 'ሪፖርቱን ማስገባት አልተቻለም። እባክዎ እንደገና ይሞክሩ።',
  'Failed to submit nomination.': 'ሹመቱን ማስገባት አልተቻለም።',
  'Missing person report submitted!': 'የጠፋ ሰው ሪፖርት ተልኳል!',
  'Crime report submitted successfully!': 'የወንጀል ሪፖርት በተሳካ ሁኔታ ተልኳል!',
  'Traffic report submitted successfully!': 'የትራፊክ ሪፖርት በተሳካ ሁኔታ ተልኳል!',
  'Nomination submitted successfully!': 'ሹመቱ በተሳካ ሁኔታ ቀርቧል!',
  'Missing Person Report Submitted': 'የጠፋ ሰው ሪፖርት ቀርቧል',
  'Your missing person report has been received.': 'የጠፋው ሰው ሪፖርትዎ ደርሶናል።',
  'Crime Report Submitted': 'የወንጀል ሪፖርት ቀርቧል',
  'Your crime report has been received by Hossana Police.': 'የወንጀል ሪፖርትዎ በሆሳዕና ፖሊስ ደርሷል።',
  'Officer Nomination Submitted': 'የፖሊስ አባል ሹመት ቀርቧል',
  'Thank you for nominating an officer!': 'የፖሊስ አባልን ስለመረጡ እናመሰግናለን!',
  'New Report': 'አዲስ ሪፖርት',
  'New Nomination': 'አዲስ ሹመት',
  'Your report details are handled securely.': 'የሪፖርትዎ ዝርዝሮች በደህና ይያዛሉ።',
  'Your traffic report has been received.': 'የትራፊክ ሪፖርትዎ ደርሶናል።',
  'Your report is being processed by Hossana Police.': 'ሪፖርትዎ በሆሳዕና ፖሊስ እየተሰራ ነው።',
  'Use this reference number on the Track Report page.': 'ይህንን የማጣቀሻ ቁጥር በሪፖርት መከታተያ ገጽ ላይ ይጠቀሙ።',
  'Your account information.': 'የመለያዎ መረጃ።',
  'Your personal information.': 'የግል መረጃዎ።',
  'Role changes take effect on the user’s next login.': 'የሚና ለውጦች በተጠቃሚው ቀጣይ መግቢያ ላይ ተግባራዊ ይሆናሉ።',
  'Full Name': 'ሙሉ ስም',
  Email: 'ኢሜይል',
  'Email Address': 'የኢሜይል አድራሻ',
  Phone: 'ስልክ',
  'Phone Number': 'ስልክ ቁጥር',
  Name: 'ስም',
  Address: 'አድራሻ',
  Date: 'ቀን',
  Time: 'ሰዓት',
  Description: 'መግለጫ',
  Notes: 'ማስታወሻዎች',
  Save: 'አስቀምጥ',
  Cancel: 'ይቅር',
  Close: 'ዝጋ',
  Continue: 'ይቀጥሉ',
  Required: 'ያስፈልጋል',
  Optional: 'አማራጭ',
  'Your Information': 'የእርስዎ መረጃ',
  'Min 4 letters': 'ቢያንስ 4 ፊደላት',
  'Where did it happen?': 'የት ተከሰተ?',
  'Loading...': 'በመጫን ላይ...',
  'Success!': 'ተሳክቷል!',
  Error: 'ስህተት',
  Collapse: 'አጠፍ',
  'Crime Trend by Month': 'በወር የወንጀል አዝማሚያ',
  'Cases by Status': 'በሁኔታ የተከፋፈሉ ጉዳዮች',
  'Recent Cases': 'የቅርብ ጊዜ ጉዳዮች',
  Robbery: 'ዝርፊያ',
  Theft: 'ስርቆት',
  Assault: 'ጥቃት',
  Fraud: 'ማጭበርበር',
  'System Administration': 'የስርዓት አስተዳደር',
  'User Management': 'የተጠቃሚ አስተዳደር',
  'Investigation Cases': 'የምርመራ ጉዳዮች',
  'Key Metrics': 'ዋና መለኪያዎች',
  'Quick Stats': 'ፈጣን ስታቲስቲክስ',
  'This Month': 'በዚህ ወር',
  'Track and manage active investigations': 'ንቁ ምርመራዎችን ይከታተሉ እና ያስተዳድሩ',
  'Recent Crime Reports Timeline': 'የቅርብ ጊዜ የወንጀል ሪፖርቶች የጊዜ ሰሌዳ',
  'Manage staff and leave requests': 'ሰራተኞችን እና የፈቃድ ጥያቄዎችን ያስተዳድሩ',
  'Pending approval': 'ማጽደቅን በመጠባበቅ ላይ',
  'No pending leave requests.': 'በመጠባበቅ ላይ የፈቃድ ጥያቄ የለም።',
  'Recent additions': 'የቅርብ ጊዜ ጭማሪዎች',
  'No staff records found.': 'የሰራተኞች መዝገብ አልተገኘም።',
  'HR management tasks': 'የሰው ሀብት አስተዳደር ተግባራት',
  'Some dashboard totals may be incomplete because these records could not be loaded:': 'እነዚህ መዝገቦች መጫን ስላልተቻለ አንዳንድ የዳሽቦርድ ድምሮች ያልተሟሉ ሊሆኑ ይችላሉ፡',
  'Recent Criminal Records': 'የቅርብ ጊዜ የወንጀለኞች መዝገቦች',
  'Latest entries in the database': 'በመረጃ ቋቱ ውስጥ የቅርብ ጊዜ መዝገቦች',
  'No criminal records found.': 'የወንጀለኞች መዝገብ አልተገኘም።',
  'Common preventive tasks': 'የተለመዱ የመከላከል ተግባራት',
  'Traffic Division': 'የትራፊክ ክፍል',
  'Traffic Management': 'የትራፊክ አስተዳደር',
  'Monitor and manage traffic incidents': 'የትራፊክ ክስተቶችን ይከታተሉ እና ያስተዳድሩ',
  'Recent Accidents': 'የቅርብ ጊዜ አደጋዎች',
  'Latest recorded incidents': 'የቅርብ ጊዜ የተመዘገቡ ክስተቶች',
  'No traffic reports found.': 'የትራፊክ ሪፖርት አልተገኘም።',
  'Weekly Trend': 'የሳምንቱ አዝማሚያ',
  'Accidents per day this week': 'በዚህ ሳምንት በቀን የተከሰቱ አደጋዎች',
  'Common traffic management tasks': 'የተለመዱ የትራፊክ አስተዳደር ተግባራት',
  'Manage application accounts and settings': 'የመተግበሪያ መለያዎችን እና ቅንብሮችን ያስተዳድሩ',
  'Service uptime and security alerts are not currently exposed by the backend.': 'የአገልግሎት አሠራር ጊዜ እና የደህንነት ማሳወቂያዎች በአሁኑ ጊዜ ከጀርባ ስርዓቱ አይገኙም።',
  'System users and access': 'የስርዓት ተጠቃሚዎች እና መዳረሻ',
  'Manage Users': 'ተጠቃሚዎችን ያስተዳድሩ',
  'Security Logs': 'የደህንነት መዝገቦች',
  Backups: 'ምትኬዎች',
  'Closure Request Alerts': 'የጉዳይ መዝጊያ ጥያቄ ማሳወቂያዎች',
  'Notify when a detective requests case closure': 'መርማሪ ጉዳይ እንዲዘጋ ሲጠይቅ ያሳውቁ',
  'Case Assignment Alerts': 'የጉዳይ ምደባ ማሳወቂያዎች',
  'Notify when a case is assigned to your command': 'ጉዳይ ለእርስዎ ክፍል ሲመደብ ያሳውቁ',
  'Notify when your closure request is reviewed': 'የመዝጊያ ጥያቄዎ ሲገመገም ያሳውቁ',
  'Evidence Alerts': 'የማስረጃ ማሳወቂያዎች',
  'Notify when evidence is requested': 'ማስረጃ ሲጠየቅ ያሳውቁ',
  'Accident Alerts': 'የአደጋ ማሳወቂያዎች',
  'Notify on new accident reports': 'አዲስ የአደጋ ሪፖርት ሲመጣ ያሳውቁ',
  'Vehicle Alerts': 'የተሽከርካሪ ማሳወቂያዎች',
  'Notify on vehicle registration updates': 'የተሽከርካሪ ምዝገባ ሲዘመን ያሳውቁ',
  'Leave Request Alerts': 'የፈቃድ ጥያቄ ማሳወቂያዎች',
  'Notify on new leave requests': 'አዲስ የፈቃድ ጥያቄ ሲመጣ ያሳውቁ',
  'Payroll Alerts': 'የደመወዝ ማሳወቂያዎች',
  'Notify on payroll processing': 'የደመወዝ ሂደት ሲካሄድ ያሳውቁ',
  'Security Alerts': 'የደህንነት ማሳወቂያዎች',
  'Login attempts and account changes': 'የመግቢያ ሙከራዎች እና የመለያ ለውጦች',
  'Maintenance and backup notifications': 'የጥገና እና የምትኬ ማሳወቂያዎች',
  'pending review': 'ግምገማን በመጠባበቅ ላይ',
  pending: 'በመጠባበቅ ላይ',
  submitted: 'ቀርቧል',
  assigned: 'ተመድቧል',
  investigating: 'በምርመራ ላይ',
  approved: 'ጸድቋል',
  awarded: 'ተሸልሟል',
  resolved: 'ተፈትቷል',
  closed: 'ተዘግቷል',
  rejected: 'ውድቅ ተደርጓል',
  draft: 'ረቂቅ',
  'found safe': 'በደህና ተገኝቷል',
  'found deceased': 'ሞቶ ተገኝቷል',
  'action required': 'እርምጃ ያስፈልጋል',
  'Fill in the report form with accurate details.': 'የሪፖርት ቅጹን ትክክለኛ መረጃ በማስገባት ይሙሉ።',
  'Officers review and register your report.': 'የፖሊስ አባላት ሪፖርትዎን ይገመግማሉ እና ይመዘግባሉ።',
  'Case is assigned to the appropriate officer.': 'ጉዳዩ ለተገቢው የፖሊስ አባል ይመደባል።',
  'Track progress using your reference number.': 'የማጣቀሻ ቁጥርዎን በመጠቀም ሂደቱን ይከታተሉ።',
  'Under Review': 'በግምገማ ላይ',
  Investigating: 'በምርመራ ላይ',
  'Found Safe': 'በደህና ተገኝቷል',
  'Found Deceased': 'ሞቶ ተገኝቷል',
  'Action Required': 'እርምጃ ያስፈልጋል',
  Awarded: 'ተሸልሟል',
  Resolved: 'ተፈትቷል',
  Approved: 'ጸድቋል',
  Rejected: 'ውድቅ ተደርጓል',
  Closed: 'ተዘግቷል',
  Draft: 'ረቂቅ',
  'Showing {{start}}–{{end}} of {{total}}': 'ከ{{total}} መዝገቦች {{start}}–{{end}} እየታዩ ነው',
  '{{count}} record': '{{count}} መዝገብ',
  '{{count}} records': '{{count}} መዝገቦች',
  'Page {{page}} of {{total}}': 'ገጽ {{page}} ከ{{total}}',
  'Previous page': 'ቀዳሚ ገጽ',
  'Next page': 'ቀጣይ ገጽ',
  'Officer Directory': 'የፖሊስ አባላት ዝርዝር',
  'Register Officer': 'የፖሊስ አባል ይመዝግቡ',
  'Leave Requests': 'የፈቃድ ጥያቄዎች',
  'User Accounts': 'የተጠቃሚ መለያዎች',
  'Roles & Access': 'ሚናዎች እና መዳረሻ',
  'Activity Logs': 'የእንቅስቃሴ መዝገቦች',
  'Criminal Database': 'የወንጀለኞች ዳታቤዝ',
  'File Crime Report': 'የወንጀል ሪፖርት ያስመዝግቡ',
  'Forward to Detective': 'ለመርማሪ ያስተላልፉ',
  Services: 'አገልግሎቶች',
  Citizen: 'ዜጋ',
  'Police Head': 'የፖሊስ ኃላፊ',
  Detective: 'መርማሪ',
  'Traffic Police': 'የትራፊክ ፖሊስ',
  'HR Manager': 'የሰው ሀብት ኃላፊ',
  'System Admin': 'የስርዓት አስተዳዳሪ',
  'Preventive Police': 'የመከላከያ ፖሊስ',
  'Hossana City': 'ሆሳዕና ከተማ',
  'Police Station': 'የፖሊስ ጣቢያ',
  'Close menu': 'ምናሌውን ዝጋ',
  'Open menu': 'ምናሌ ክፈት',
  'Sidebar navigation': 'የጎን ምናሌ አሰሳ',
  'Expand sidebar': 'የጎን ምናሌውን አስፋ',
  'Collapse sidebar': 'የጎን ምናሌውን አጠፍ',
  'Light mode': 'የብርሃን ሁነታ',
  'Dark mode': 'የጨለማ ሁነታ',
  'Profile menu': 'የመገለጫ ምናሌ',
  Appearance: 'መልክ',
  'Dark Mode': 'የጨለማ ሁነታ',
  'Switch between light and dark interface': 'በብርሃን እና በጨለማ ገጽታ መካከል ይቀያይሩ',
  Language: 'ቋንቋ',
  Active: 'ንቁ',
  Security: 'ደህንነት',
  'Change Password': 'የይለፍ ቃል ቀይር',
  'Update your account password. Use a strong, unique password.': 'የመለያዎን ይለፍ ቃል ያዘምኑ። ጠንካራና ልዩ የይለፍ ቃል ይጠቀሙ።',
  Change: 'ቀይር',
  'Saving…': 'በማስቀመጥ ላይ…',
  'Save Settings': 'ቅንብሮችን አስቀምጥ',
  'Manage your preferences and account security.': 'ምርጫዎችዎን እና የመለያዎን ደህንነት ያስተዳድሩ።',
  'Total Active Cases': 'ጠቅላላ ንቁ ጉዳዮች',
  'Pending Closure': 'መዘጋትን በመጠባበቅ ላይ',
  'Officers on Duty': 'በሥራ ላይ ያሉ የፖሊስ አባላት',
  'Pending Reports': 'በመጠባበቅ ላይ ያሉ ሪፖርቶች',
  'This Week': 'በዚህ ሳምንት',
  'Awaiting Review': 'ግምገማን በመጠባበቅ ላይ',
  'From Last Shift': 'ከቀደመው ፈረቃ',
  'From Yesterday': 'ከትላንትናው',
  'Need review': 'ግምገማ ያስፈልጋል',
  'Urgent Reports': 'አስቸኳይ ሪፖርቶች',
  'Requires attention': 'ትኩረት ያስፈልገዋል',
  'Open Investigations': 'ክፍት ምርመራዎች',
  'Active cases': 'ንቁ ጉዳዮች',
  'Awaiting hearing': 'ችሎታን በመጠባበቅ ላይ',
  'All records': 'ሁሉም መዝገቦች',
  'Current records': 'የአሁኑ መዝገቦች',
  'Reported Injuries': 'የተዘገቡ ጉዳቶች',
  'Reported Fatalities': 'የተዘገቡ ሞት አደጋዎች',
  'Total Officers': 'ጠቅላላ የፖሊስ አባላት',
  'Active Officers': 'ንቁ የፖሊስ አባላት',
  'On Leave': 'በፈቃድ ላይ',
  'Pending Leave Reqs': 'በመጠባበቅ ላይ ያሉ የፈቃድ ጥያቄዎች',
  'Registered Employees': 'የተመዘገቡ ሰራተኞች',
  'Active Employees': 'ንቁ ሰራተኞች',
  'Open Cases': 'ክፍት ጉዳዮች',
  'Pending Crime Reports': 'በመጠባበቅ ላይ ያሉ የወንጀል ሪፖርቶች',
  'Database records': 'የዳታቤዝ መዝገቦች',
  'Missing Person Reports': 'የጠፉ ሰዎች ሪፖርቶች',
  'Criminal Records': 'የወንጀለኞች መዝገቦች',
  Convicted: 'ጥፋተኛ ተብለው የተፈረደባቸው',
  Arrested: 'የታሰሩ',
  'In database': 'በዳታቤዝ ውስጥ',
  'This month': 'በዚህ ወር',
  'Criminal Prevention': 'ወንጀልን መከላከል',
  'Report incidents, track your cases, and connect with Hossana Police — safely and securely.': 'ክስተቶችን ያሳውቁ፣ ጉዳዮችዎን ይከታተሉ እና ከሆሳዕና ፖሊስ ጋር በደህና ይገናኙ።',
  'Hossana City Police Station': 'የሆሳዕና ከተማ ፖሊስ ጣቢያ',
  'Sign Out': 'ውጣ',
  'Sign out': 'ውጣ',
  Logout: 'ውጣ',
  Settings: 'ቅንብሮች',
  Reports: 'ሪፖርቶች',
  'Crime Reports': 'የወንጀል ሪፖርቶች',
  'Quick search': 'ፈጣን ፍለጋ',
  'Quick Search': 'ፈጣን ፍለጋ',
  Notifications: 'ማሳወቂያዎች',
  Profile: 'መገለጫ',
  Dashboard: 'ዳሽቦርድ',
};

export function localizeUiLabel(value: string, language: Lang): string {
  if (language !== 'am') return value;
  const exactTranslation = amharicUiLabels[value];
  if (exactTranslation) return exactTranslation;
  const translationKey = englishTranslationKeys[value.trim().toLocaleLowerCase()];
  return translationKey ? amharicTranslations[translationKey] : value;
}

export function localizeUiMessage(
  value: string,
  language: Lang,
  parameters: Record<string, string | number>,
): string {
  return Object.entries(parameters).reduce(
    (message, [key, replacement]) => message.replaceAll(`{{${key}}}`, String(replacement)),
    localizeUiLabel(value, language),
  );
}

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
