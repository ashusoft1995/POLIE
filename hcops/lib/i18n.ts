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
