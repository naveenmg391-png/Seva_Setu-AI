import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { api } from "../api/client";
import { AppShell } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardContent, CardHeader, Input, Select } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { tr } from "../i18n/translations";
import { DocumentAnalyzeResponse, SchemeDetail, SchemeSummary, SupportedLanguage, UploadedDocument } from "../types";

const UI_TEXT: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    signInTitle: "Sign In to Use Document Assistant (OCR)",
    signInDesc: "Upload PDF, JPG, JPEG, or PNG documents to extract details, check expiry & renewal rules, and verify scheme readiness.",
    signInBtn: "Sign In / Register",
    title: "Document Assistant & OCR Intelligence",
    subtitle: "Upload Indian government documents to extract fields via OCR, check expiry dates, review missing proofs, and prepare scheme checklists.",
    noticeTitle: "Important Verification Notice",
    noticeBody: "OCR extracts text for citizen convenience, validity estimation, and checklist comparison. It does NOT officially authenticate any government document.",
    uploadHeader: "Upload Document (Max 10 MB)",
    uploading: "Analyzing document via OCR...",
    uploadPrompt: "Click to upload PDF, JPG, JPEG, or PNG",
    uploadHint: "Supports Income/Caste Certificates, Driving Licence, Aadhaar, PAN, Voter ID, Passport, Ration Card, Marksheets & Land Records.",
    uploadedDocs: "Upload History",
    noneUploaded: "No documents uploaded yet.",
    analysisTitle: "OCR Extraction Preview & Validity",
    noDocSelected: "Upload or select a document from Upload History to preview OCR fields, expiry status, and renewal instructions.",
    validityStatus: "Verification / Validity",
    issueDate: "Issue Date",
    expiryDate: "Expiry / Valid Until",
    daysRemaining: "Days Remaining",
    daysOverdue: "Days Expired",
    printedLabel: "Printed on Document",
    estimatedLabel: "Standard Validity Rule",
    confirmedLabel: "Citizen Confirmed",
    holderName: "Holder Name",
    guardianName: "Father / Spouse / Guardian",
    docNumber: "Document / Certificate No.",
    issuingAuth: "Issuing Authority",
    dob: "Date of Birth",
    gender: "Gender",
    state: "State",
    income: "Annual Income",
    category: "Caste / Category",
    percentage: "Score / Percentage",
    pincode: "PIN Code",
    address: "Address",
    renewalGuide: "Validity Rule & Renewal Process",
    renewalFee: "Official Fee",
    openRenewalPortal: "Open Official Renewal Portal",
    rawOcr: "Raw OCR Extracted Text",
    noRawText: "(No readable text detected in document)",
    compareTitle: "Required Document Checklist & Completeness Check",
    targetScheme: "Target Government Scheme",
    docTypeLabel: "Detected / Corrected Document Type",
    incomeEdit: "Annual Income (₹)",
    stateEdit: "State",
    issueEdit: "Issue Date (DD/MM/YYYY)",
    expiryEdit: "Expiry Date (DD/MM/YYYY)",
    analyzingBtn: "Analyzing...",
    checkBtn: "Save Corrections & Check Completeness",
    readinessTitle: "Checklist Readiness",
    covered: "Covered",
    potentialIssues: "Missing Document & Expiry Warnings",
    matchedReq: "Matched Requirements",
    noneMatched: "None matched yet",
    stillNeeded: "Missing Documents / Still Needed",
    statusActive: "Active / Valid",
    statusExpiring: "Expiring Soon — Renew Now",
    statusExpired: "Expired — Renewal Required",
    statusNoExpiry: "No Fixed Expiry",
    statusVerify: "Needs Portal Verification",
    uploadErr: "Document upload or OCR extraction failed.",
    analyzeErr: "Failed to analyze document against scheme checklist.",
    deleteErr: "Could not delete document.",
  },
  kn: {
    signInTitle: "ದಾಖಲೆ ಸಹಾಯಕ (OCR) ಬಳಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ",
    signInDesc: "ವಿವರಗಳು, ಅವಧಿ ಮುಕ್ತಾಯ ದಿನಾಂಕ ಮತ್ತು ನವೀಕರಣ ನಿಯಮಗಳನ್ನು ಪಡೆಯಲು PDF, JPG ಅಥವಾ PNG ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    signInBtn: "ಸೈನ್ ಇನ್ / ನೋಂದಣಿ",
    title: "ದಾಖಲೆ ಸಹಾಯಕ ಮತ್ತು OCR ವಿಶ್ಲೇಷಕ",
    subtitle: "ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ OCR ವಿವರಗಳು, ಮುಕ್ತಾಯ ದಿನಾಂಕ ಮತ್ತು ಯೋಜನಾ ದಾಖಲೆ ಸಿದ್ಧತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
    noticeTitle: "ಮುಖ್ಯ ಪರಿಶೀಲನಾ ಸೂಚನೆ",
    noticeBody: "OCR ಕೇವಲ ನಾಗರಿಕರ ಅನುಕೂಲಕ್ಕಾಗಿ ಪಠ್ಯ ಮತ್ತು ಮಾನ್ಯತೆಯನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತದೆ. ಇದು ದಾಖಲೆಗಳನ್ನು ಅಧಿಕೃತವಾಗಿ ದೃಢೀಕರಿಸುವುದಿಲ್ಲ.",
    uploadHeader: "ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಗರಿಷ್ಠ 10 MB)",
    uploading: "OCR ಮೂಲಕ ದಾಖಲೆ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    uploadPrompt: "PDF, JPG, JPEG ಅಥವಾ PNG ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ",
    uploadHint: "ಆದಾಯ/ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ, ಡ್ರೈವಿಂಗ್ ಲೈಸೆನ್ಸ್, ಆಧಾರ್, ಪ್ಯಾನ್, ವೋಟರ್ ಐಡಿ, ರೇಷನ್ ಕಾರ್ಡ್ ಮತ್ತು ಅಂಕಪಟ್ಟಿ ಬೆಂಬಲಿಸುತ್ತದೆ.",
    uploadedDocs: "ಅಪ್‌ಲೋಡ್ ಇತಿಹಾಸ",
    noneUploaded: "ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿಲ್ಲ.",
    analysisTitle: "OCR ಪೂರ್ವವೀಕ್ಷಣೆ ಮತ್ತು ಮಾನ್ಯತೆ",
    noDocSelected: "ಎಲ್ಲಾ ವಿವರಗಳು ಮತ್ತು ನವೀಕರಣ ಮಾಹಿತಿಯನ್ನು ನೋಡಲು ಎಡಭಾಗದಲ್ಲಿ ದಾಖಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    validityStatus: "ಮಾನ್ಯತೆ ಸ್ಥಿತಿ",
    issueDate: "ನೀಡಿದ ದಿನಾಂಕ",
    expiryDate: "ಮುಕ್ತಾಯ ದಿನಾಂಕ",
    daysRemaining: "ಉಳಿದ ದಿನಗಳು",
    daysOverdue: "ಮುಕ್ತಾಯವಾದ ದಿನಗಳು",
    printedLabel: "ದಾಖಲೆಯಲ್ಲಿ ಮುದ್ರಿತ",
    estimatedLabel: "ಸಾಮಾನ್ಯ ನಿಯಮ",
    confirmedLabel: "ನಾಗರಿಕ ದೃಢೀಕೃತ",
    holderName: "ಹೆಸರು",
    guardianName: "ತಂದೆ / ಪತಿ / ಪೋಷಕರ ಹೆಸರು",
    docNumber: "ಪ್ರಮಾಣಪತ್ರ ಸಂಖ್ಯೆ",
    issuingAuth: "ನೀಡಿದ ಪ್ರಾಧಿಕಾರ",
    dob: "ಜನ್ಮ ದಿನಾಂಕ",
    gender: "ಲಿಂಗ",
    state: "ರಾಜ್ಯ",
    income: "ವಾರ್ಷಿಕ ಆದಾಯ",
    category: "ಜಾತಿ / ವರ್ಗ",
    percentage: "ಅಂಕಗಳು / ಶೇಕಡಾವಾರು",
    pincode: "ಪಿನ್ ಕೋಡ್",
    address: "ವಿಳಾಸ",
    renewalGuide: "ಮಾನ್ಯತೆ ನಿಯಮ ಮತ್ತು ನವೀಕರಣ ವಿಧಾನ",
    renewalFee: "ಅಧಿಕೃತ ಶುಲ್ಕ",
    openRenewalPortal: "ಅಧಿಕೃತ ನವೀಕರಣ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ",
    rawOcr: "OCR ಪಠ್ಯ ವಿವರ",
    noRawText: "(ಓದಬಹುದಾದ ಪಠ್ಯ ಕಂಡುಬಂದಿಲ್ಲ)",
    compareTitle: "ಅಗತ್ಯ ದಾಖಲೆ ಪಟ್ಟಿ ಮತ್ತು ಯೋಜನೆ ಪರಿಶೀಲನೆ",
    targetScheme: "ಸರ್ಕಾರಿ ಯೋಜನೆ",
    docTypeLabel: "ದಾಖಲೆ ಪ್ರಕಾರ",
    incomeEdit: "ವಾರ್ಷಿಕ ಆದಾಯ (₹)",
    stateEdit: "ರಾಜ್ಯ",
    issueEdit: "ನೀಡಿದ ದಿನಾಂಕ (DD/MM/YYYY)",
    expiryEdit: "ಮುಕ್ತಾಯ ದಿನಾಂಕ (DD/MM/YYYY)",
    analyzingBtn: "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    checkBtn: "ತಿದ್ದುಪಡಿ ಉಳಿಸಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ",
    readinessTitle: "ದಾಖಲೆ ಸಿದ್ಧತೆ",
    covered: "ಪೂರ್ಣಗೊಂಡಿದೆ",
    potentialIssues: "ಬಾಕಿ ದಾಖಲೆ ಮತ್ತು ಅವಧಿ ಎಚ್ಚರಿಕೆಗಳು",
    matchedReq: "ಹೊಂದಾಣಿಕೆಯಾದ ದಾಖಲೆಗಳು",
    noneMatched: "ಇನ್ನೂ ಯಾವುದೂ ಹೊಂದಾಣಿಕೆಯಾಗಿಲ್ಲ",
    stillNeeded: "ಬಾಕಿ ಇರುವ ದಾಖಲೆಗಳು",
    statusActive: "ಸಕ್ರಿಯ / ಮಾನ್ಯ",
    statusExpiring: "ಶೀಘ್ರ ಮುಕ್ತಾಯವಾಗಲಿದೆ",
    statusExpired: "ಅವಧಿ ಮುಗಿದಿದೆ",
    statusNoExpiry: "ಆಜೀವ ಮಾನ್ಯ",
    statusVerify: "ಪೋರ್ಟಲ್ ಪರಿಶೀಲನೆ ಅಗತ್ಯ",
    uploadErr: "ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಅಥವಾ OCR ವಿಫಲವಾಗಿದೆ.",
    analyzeErr: "ದಾಖಲೆ ವಿಶ್ಲೇಷಿಸಲು ವಿಫಲವಾಗಿದೆ.",
    deleteErr: "ದಾಖಲೆಯನ್ನು ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  },
  hi: {
    signInTitle: "दस्तावेज़ सहायक (OCR) उपयोग करने के लिए लॉग इन करें",
    signInDesc: "विवरण, एक्सपायरी तिथि और नवीनीकरण नियम जानने के लिए PDF, JPG या PNG अपलोड करें।",
    signInBtn: "लॉग इन / पंजीकरण करें",
    title: "दस्तावेज़ सहायक एवं OCR विश्लेषण",
    subtitle: "सरकारी दस्तावेज़ अपलोड करें, OCR से विवरण निकालें, वैधता जांचें और योजना की तैयारी पूरी करें।",
    noticeTitle: "महत्वपूर्ण सत्यापन सूचना",
    noticeBody: "OCR केवल सुविधा, वैधता अनुमान और दस्तावेज़ तुलना के लिए पाठ निकालता है। यह किसी दस्तावेज़ को आधिकारिक रूप से प्रमाणित नहीं करता।",
    uploadHeader: "दस्तावेज़ अपलोड करें (अधिकतम 10 MB)",
    uploading: "OCR से विश्लेषण हो रहा है...",
    uploadPrompt: "PDF, JPG, JPEG या PNG अपलोड करने के लिए क्लिक करें",
    uploadHint: "आय/जाति प्रमाण पत्र, ड्राइविंग लाइसेंस, आधार, पैन, वोटर आईडी, पासपोर्ट, राशन कार्ड व मार्कशीट समर्थित हैं।",
    uploadedDocs: "अपलोड इतिहास",
    noneUploaded: "अभी तक कोई दस्तावेज़ अपलोड नहीं किया गया है।",
    analysisTitle: "OCR पूर्वावलोकन और वैधता स्थिति",
    noDocSelected: "सभी विवरण और नवीनीकरण जानकारी देखने के लिए बाईं ओर से दस्तावेज़ चुनें।",
    validityStatus: "सत्यापन / वैधता",
    issueDate: "जारी होने की तिथि",
    expiryDate: "समाप्ति तिथि",
    daysRemaining: "शेष दिन",
    daysOverdue: "समाप्त हुए दिन",
    printedLabel: "दस्तावेज़ पर मुद्रित",
    estimatedLabel: "मानक नियम",
    confirmedLabel: "नागरिक पुष्ट",
    holderName: "धारक का नाम",
    guardianName: "पिता / पति / अभिभावक",
    docNumber: "दस्तावेज़ संख्या",
    issuingAuth: "जारीकर्ता प्राधिकरण",
    dob: "जन्म तिथि",
    gender: "लिंग",
    state: "राज्य",
    income: "वार्षिक आय",
    category: "जाति / श्रेणी",
    percentage: "अंक / प्रतिशत",
    pincode: "पिन कोड",
    address: "पता",
    renewalGuide: "वैधता नियम और नवीनीकरण प्रक्रिया",
    renewalFee: "आधिकारिक शुल्क",
    openRenewalPortal: "आधिकारिक नवीनीकरण पोर्टल खोलें",
    rawOcr: "कच्चा OCR पाठ",
    noRawText: "(पठनीय पाठ नहीं मिला)",
    compareTitle: "आवश्यक दस्तावेज़ चेकलिस्ट व पूर्णता जांच",
    targetScheme: "लक्षित सरकारी योजना",
    docTypeLabel: "दस्तावेज़ प्रकार",
    incomeEdit: "वार्षिक आय (₹)",
    stateEdit: "राज्य",
    issueEdit: "जारी तिथि (DD/MM/YYYY)",
    expiryEdit: "समाप्ति तिथि (DD/MM/YYYY)",
    analyzingBtn: "विश्लेषण हो रहा है...",
    checkBtn: "सुधार सहेजें और पूर्णता जांचें",
    readinessTitle: "चेकलिस्ट तैयारी",
    covered: "पूर्ण",
    potentialIssues: "गुम दस्तावेज़ और समाप्ति चेतावनी",
    matchedReq: "मिलान हुई आवश्यकताएँ",
    noneMatched: "अभी कोई मिलान नहीं",
    stillNeeded: "आवश्यक गुम दस्तावेज़",
    statusActive: "सक्रिय / वैध",
    statusExpiring: "जल्द समाप्त होने वाला",
    statusExpired: "समाप्त हो चुका",
    statusNoExpiry: "आजीवन वैध",
    statusVerify: "पोर्टल सत्यापन आवश्यक",
    uploadErr: "दस्तावेज़ अपलोड या OCR विफल रहा।",
    analyzeErr: "चेकलिस्ट विश्लेषण विफल रहा।",
    deleteErr: "दस्तावेज़ हटाया नहीं जा सका।",
  },
};

const DOC_TYPE_OPTIONS: Array<{ value: string; category: string; labels: Record<SupportedLanguage, string> }> = [
  { value: "income_certificate", category: "Income & Caste", labels: { en: "Income Certificate", kn: "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ", hi: "आय प्रमाण पत्र" } },
  { value: "caste_certificate", category: "Income & Caste", labels: { en: "Caste Certificate", kn: "ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ", hi: "जाति प्रमाण पत्र" } },
  { value: "driving_licence", category: "Identity", labels: { en: "Driving Licence", kn: "ಡ್ರೈವಿಂಗ್ ಲೈಸೆನ್ಸ್", hi: "ड्राइविंग लाइसेंस" } },
  { value: "aadhaar_card", category: "Identity", labels: { en: "Aadhaar Card", kn: "ಆಧಾರ್ ಕಾರ್ಡ್", hi: "आधार कार्ड" } },
  { value: "pan_card", category: "Identity", labels: { en: "PAN Card", kn: "ಪ್ಯಾನ್ ಕಾರ್ಡ್", hi: "पैन कार्ड" } },
  { value: "voter_id", category: "Identity", labels: { en: "Voter ID (EPIC)", kn: "ಮತದಾರರ ಗುರುತಿನ ಚೀಟಿ", hi: "वोटर आईडी (EPIC)" } },
  { value: "passport", category: "Identity", labels: { en: "Passport", kn: "ಪಾಸ್‌ಪೋರ್ಟ್", hi: "पासपोर्ट" } },
  { value: "ration_card", category: "Income & Caste", labels: { en: "Ration / BPL Card", kn: "ರೇಷನ್ / BPL ಕಾರ್ಡ್", hi: "राशन / BPL कार्ड" } },
  { value: "marksheet", category: "Education & Land", labels: { en: "Academic Marksheet", kn: "ಶೈಕ್ಷಣಿಕ ಅಂಕಪಟ್ಟಿ", hi: "शैक्षणिक मार्कशीट" } },
  { value: "land_record", category: "Education & Land", labels: { en: "Land Ownership Record", kn: "ಭೂ ದಾಖಲೆ (RTC)", hi: "भूमि रिकॉर्ड" } },
  { value: "bank_passbook", category: "Other", labels: { en: "Bank Passbook", kn: "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್", hi: "बैंक पासबुक" } },
  { value: "birth_certificate", category: "Identity", labels: { en: "Birth Certificate", kn: "ಜನನ ಪ್ರಮಾಣಪತ್ರ", hi: "जन्म प्रमाण पत्र" } },
  { value: "age_or_id_proof", category: "Identity", labels: { en: "Age / Identity Proof", kn: "ವಯಸ್ಸು / ಗುರುತಿನ ಪುರಾವೆ", hi: "आयु / पहचान प्रमाण" } },
  { value: "general_document", category: "Other", labels: { en: "General Document", kn: "ಸಾಮಾನ್ಯ ದಾಖಲೆ", hi: "सामान्य दस्तावेज़" } },
];

const DOC_CATEGORIES = ["All", "Identity", "Income & Caste", "Education & Land", "Other"];

export const DocumentsPage: React.FC = () => {
  const { user, language } = useAuth();
  const [searchParams] = useSearchParams();
  const tx = UI_TEXT[language] || UI_TEXT.en;

  const [docs, setDocs] = useState<UploadedDocument[]>([]);
  const [schemes, setSchemes] = useState<SchemeSummary[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>(
    searchParams.get("scheme") || "csss-pm-usp"
  );
  const [schemeDetail, setSchemeDetail] = useState<SchemeDetail | null>(null);
  const [docCategoryFilter, setDocCategoryFilter] = useState("All");

  const [docTypeEdit, setDocTypeEdit] = useState("");
  const [incomeEdit, setIncomeEdit] = useState("");
  const [stateEdit, setStateEdit] = useState("");
  const [issueDateEdit, setIssueDateEdit] = useState("");
  const [expiryDateEdit, setExpiryDateEdit] = useState("");

  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DocumentAnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDocs = async () => {
    if (!user) return;
    const res = await api.get<UploadedDocument[]>("/api/documents");
    setDocs(res.data);
    if (res.data.length > 0 && !selectedDocId) {
      selectDocForEdit(res.data[0]);
    }
  };

  useEffect(() => {
    api.get<SchemeSummary[]>("/api/schemes").then((res) => setSchemes(res.data)).catch(() => {});
    loadDocs().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!selectedSchemeId) return;
    api
      .get<SchemeDetail>(`/api/schemes/${selectedSchemeId}`)
      .then((res) => setSchemeDetail(res.data))
      .catch(() => setSchemeDetail(null));
  }, [selectedSchemeId]);

  const selectDocForEdit = (doc: UploadedDocument) => {
    setSelectedDocId(doc.id);
    setDocTypeEdit(doc.document_type || "general_document");
    setIncomeEdit(
      doc.extracted_fields?.annual_income != null ? String(doc.extracted_fields.annual_income) : ""
    );
    setStateEdit(String(doc.extracted_fields?.state || ""));
    setIssueDateEdit(String(doc.extracted_fields?.issue_date || ""));
    setExpiryDateEdit(String(doc.extracted_fields?.expiry_date || ""));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<UploadedDocument>("/api/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setDocs((prev) => [res.data, ...prev]);
      selectDocForEdit(res.data);
      setAnalysis(null);
    } catch (err: any) {
      setError(err?.response?.data?.detail || tx.uploadErr);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchemeId) return;
    setAnalyzing(true);
    setError(null);
    try {
      const res = await api.post<DocumentAnalyzeResponse>("/api/documents/analyze", {
        document_id: selectedDocId || null,
        scheme_id: selectedSchemeId,
        corrected_fields: {
          document_type: docTypeEdit || "general_document",
          annual_income: incomeEdit ? Number(incomeEdit) : undefined,
          state: stateEdit || undefined,
          issue_date: issueDateEdit || undefined,
          expiry_date: expiryDateEdit || undefined,
        },
      });
      setAnalysis(res.data);
      await loadDocs();
    } catch (err: any) {
      setError(err?.response?.data?.detail || tx.analyzeErr);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/api/documents/${id}`);
      setDocs((prev) => prev.filter((d) => d.id !== id));
      if (selectedDocId === id) {
        setSelectedDocId("");
        setAnalysis(null);
      }
    } catch {
      setError(tx.deleteErr);
    }
  };

  if (!user) {
    return (
      <AppShell>
        <Card>
          <CardContent className="py-14 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#102D26] text-[#E8B95B]">
              <FileSearch className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#102D26]">{tx.signInTitle}</h1>
            <p className="text-sm text-[#252C29]/75 max-w-md mx-auto">{tx.signInDesc}</p>
            <Link to="/auth">
              <Button>{tx.signInBtn}</Button>
            </Link>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const activeDoc = docs.find((d) => d.id === selectedDocId) || null;
  const fields: Record<string, any> = activeDoc?.extracted_fields || {};
  const validityStatus = String(fields.validity_status || "");
  const renewalInfo = fields.renewal_info as Record<string, any> | undefined;
  const expiryWarnings: string[] = Array.isArray(fields.expiry_warnings) ? fields.expiry_warnings : [];

  const getValidityBadge = () => {
    if (validityStatus === "expired") return <Badge variant="danger">{tx.statusExpired}</Badge>;
    if (validityStatus === "expiring_soon") return <Badge variant="warning">{tx.statusExpiring}</Badge>;
    if (validityStatus === "active") return <Badge variant="success">{tx.statusActive}</Badge>;
    if (validityStatus === "no_fixed_expiry") return <Badge variant="teal">{tx.statusNoExpiry}</Badge>;
    return <Badge variant="default">{tx.statusVerify}</Badge>;
  };

  const getDocTypeLabel = (code: string) => {
    const found = DOC_TYPE_OPTIONS.find((o) => o.value === code);
    return found ? found.labels[language] : code;
  };

  const getDocCategory = (code: string) => {
    const found = DOC_TYPE_OPTIONS.find((o) => o.value === code);
    return found ? found.category : "Other";
  };

  const filteredDocs = docs.filter(
    (d) => docCategoryFilter === "All" || getDocCategory(d.document_type) === docCategoryFilter
  );

  const detailItems: Array<{ label: string; value: string }> = activeDoc
    ? [
        { label: tx.holderName, value: fields.holder_name ? String(fields.holder_name) : "" },
        { label: tx.guardianName, value: fields.father_or_spouse_name ? String(fields.father_or_spouse_name) : "" },
        { label: tx.docNumber, value: fields.certificate_number ? String(fields.certificate_number) : "" },
        { label: tx.issuingAuth, value: fields.issuing_authority ? String(fields.issuing_authority) : "" },
        { label: tx.dob, value: fields.date_of_birth ? String(fields.date_of_birth) : "" },
        { label: tx.gender, value: fields.gender ? String(fields.gender) : "" },
        { label: tx.state, value: fields.state ? String(fields.state) : "" },
        {
          label: tx.income,
          value: fields.annual_income != null ? `₹${Number(fields.annual_income).toLocaleString("en-IN")}` : "",
        },
        { label: tx.category, value: fields.caste_category ? String(fields.caste_category) : "" },
        {
          label: tx.percentage,
          value: fields.percentage_detected != null ? `${fields.percentage_detected}%` : "",
        },
        { label: tx.pincode, value: fields.pincode ? String(fields.pincode) : "" },
        { label: tx.address, value: fields.address ? String(fields.address) : "" },
      ].filter((item) => item.value !== "")
    : [];

  const expiryRuleText =
    renewalInfo?.validity_rule?.[language] || renewalInfo?.validity_rule?.en || "";
  const renewalSteps: string[] =
    renewalInfo?.renewal_steps?.[language] || renewalInfo?.renewal_steps?.en || [];

  return (
    <AppShell>
      <div className="space-y-1">
        <span className="tech-label text-[#173F35]">
          {tr(language, "OCR & Document Readiness", "OCR ಮತ್ತು ದಾಖಲೆ ಸಿದ್ಧತೆ", "OCR एवं दस्तावेज़ तैयारी")}
        </span>
        <h1 className="font-display text-3xl font-semibold text-[#102D26] flex items-center gap-2.5">
          <FileSearch className="h-7 w-7 text-[#173F35]" />
          {tx.title}
        </h1>
        <p className="text-sm text-[#252C29]/75">{tx.subtitle}</p>
      </div>

      <Alert variant="warning" title={tx.noticeTitle}>
        <span className="text-xs">{tx.noticeBody}</span>
      </Alert>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Upload + Document Categories + Upload History + Scheme Required Checklist */}
        <div className="space-y-5 lg:col-span-5">
          <Card>
            <CardHeader className="font-display text-base font-semibold text-[#102D26]">
              {tx.uploadHeader}
            </CardHeader>
            <CardContent>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#173F35]/25 bg-[#F6F2E9]/60 p-6 text-center transition-colors hover:border-[#173F35] hover:bg-[#D9E9D9]/35">
                {uploading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-[#173F35]" />
                ) : (
                  <UploadCloud className="h-8 w-8 text-[#173F35]" />
                )}
                <span className="mt-2.5 text-sm font-semibold text-[#102D26]">
                  {uploading ? tx.uploading : tx.uploadPrompt}
                </span>
                <span className="mt-1 text-xs text-[#252C29]/65">{tx.uploadHint}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </CardContent>
          </Card>

          {/* Upload History & Category Filter */}
          <Card>
            <CardHeader className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-semibold text-[#102D26]">
                  {tx.uploadedDocs} ({docs.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DOC_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDocCategoryFilter(cat)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      docCategoryFilter === cat
                        ? "bg-[#173F35] text-white"
                        : "bg-[#F6F2E9] text-[#252C29]/75 hover:bg-[#D9E9D9]/50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {filteredDocs.length === 0 ? (
                <p className="text-xs text-[#252C29]/65">{tx.noneUploaded}</p>
              ) : (
                filteredDocs.map((d) => {
                  const st = d.extracted_fields?.validity_status;
                  return (
                    <div
                      key={d.id}
                      onClick={() => selectDocForEdit(d)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                        selectedDocId === d.id
                          ? "border-[#173F35] bg-[#D9E9D9]/40"
                          : "border-[#252C29]/12 bg-white hover:bg-[#F6F2E9]/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#102D26] truncate">{d.filename}</div>
                          <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                            <Badge variant="info">{getDocTypeLabel(d.document_type)}</Badge>
                            {st === "expired" && <Badge variant="danger">{tx.statusExpired}</Badge>}
                            {st === "expiring_soon" && <Badge variant="warning">{tx.statusExpiring}</Badge>}
                            {st === "active" && <Badge variant="success">{tx.statusActive}</Badge>}
                          </div>
                          <div className="mt-1 font-mono text-[10px] text-[#252C29]/50">
                            {new Date(d.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            handleDelete(d.id);
                          }}
                          className="rounded-lg p-1.5 text-[#B91C1C] hover:bg-[#FEE2E2]/60"
                          title="Delete document"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Required Document Checklist for Selected Scheme */}
          {schemeDetail && schemeDetail.required_documents.length > 0 && (
            <Card>
              <CardHeader className="font-display text-base font-semibold text-[#102D26]">
                {tr(language, "Scheme Checklist:", "ಯೋಜನೆ ದಾಖಲೆ ಪಟ್ಟಿ:", "योजना चेकलिस्ट:")} {schemeDetail.name}
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {schemeDetail.required_documents.map((req, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/55 p-3"
                  >
                    <div>
                      <div className="font-semibold text-[#102D26]">{req.document_name}</div>
                      <div className="mt-0.5 text-[#252C29]/65">{req.description}</div>
                    </div>
                    <Badge variant={req.mandatory ? "warning" : "default"}>
                      {req.mandatory ? "Required" : "Optional"}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: OCR Preview + Completeness Analysis */}
        <div className="space-y-5 lg:col-span-7">
          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-base font-semibold text-[#102D26] flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-[#173F35]" />
                {tx.analysisTitle}
              </span>
              {activeDoc && getValidityBadge()}
            </CardHeader>
            <CardContent className="space-y-4">
              {!activeDoc ? (
                <p className="text-xs text-[#252C29]/65 py-4">{tx.noDocSelected}</p>
              ) : (
                <>
                  {fields.ocr_warning && <Alert variant="warning">{String(fields.ocr_warning)}</Alert>}

                  {expiryWarnings.length > 0 && (
                    <div className="rounded-xl border border-[#B45309]/25 bg-[#FEF3C7]/60 p-3.5 text-xs text-[#78350F] space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertTriangle className="h-4 w-4 text-[#B45309]" /> {tx.potentialIssues}
                      </div>
                      {expiryWarnings.map((w, idx) => (
                        <div key={idx}>• {w}</div>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/65 p-3">
                      <div className="tech-label text-[#252C29]/55">{tx.issueDate}</div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#102D26]">
                        {fields.issue_date || "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/65 p-3">
                      <div className="tech-label text-[#252C29]/55">{tx.expiryDate}</div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#102D26]">
                        {fields.expiry_date || (validityStatus === "no_fixed_expiry" ? tx.statusNoExpiry : "—")}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/65 p-3">
                      <div className="tech-label text-[#252C29]/55">
                        {typeof fields.days_until_expiry === "number" && fields.days_until_expiry < 0
                          ? tx.daysOverdue
                          : tx.daysRemaining}
                      </div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#102D26]">
                        {typeof fields.days_until_expiry === "number"
                          ? `${Math.abs(fields.days_until_expiry)} d`
                          : validityStatus === "no_fixed_expiry"
                          ? "∞"
                          : "—"}
                      </div>
                    </div>
                  </div>

                  {detailItems.length > 0 && (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {detailItems.map((item) => (
                        <div key={item.label} className="rounded-xl border border-[#252C29]/10 bg-white px-3.5 py-2.5">
                          <div className="text-[11px] font-medium text-[#252C29]/55">{item.label}</div>
                          <div className="text-xs font-semibold text-[#102D26] break-words">{item.value}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {renewalInfo && (
                    <div className="rounded-xl border border-[#173F35]/15 bg-[#D9E9D9]/35 p-4 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#102D26] flex items-center gap-1.5">
                          <RefreshCw className="h-3.5 w-3.5 text-[#173F35]" />
                          {tx.renewalGuide}
                        </span>
                        <Badge variant="teal">{renewalInfo.official_portal_name}</Badge>
                      </div>
                      {expiryRuleText && <p className="text-[#252C29]/85 leading-relaxed">{expiryRuleText}</p>}
                      {renewalInfo.renewal_fee && (
                        <p className="font-medium text-[#102D26]">
                          <span className="text-[#252C29]/60">{tx.renewalFee}: </span>
                          {renewalInfo.renewal_fee}
                        </p>
                      )}
                      {renewalSteps.length > 0 && (
                        <ol className="list-decimal pl-4 space-y-1 text-[#252C29]/80">
                          {renewalSteps.map((st, idx) => (
                            <li key={idx}>{st}</li>
                          ))}
                        </ol>
                      )}
                      {renewalInfo.official_renewal_url && (
                        <a
                          href={renewalInfo.official_renewal_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#173F35] underline hover:text-[#102D26]"
                        >
                          {tx.openRenewalPortal}: {renewalInfo.official_renewal_url}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                      {tx.rawOcr} <span className="font-mono text-[#252C29]/55">({activeDoc.ocr_engine})</span>
                    </label>
                    <pre className="max-h-32 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#252C29]/12 bg-[#F6F2E9]/60 p-3 font-mono text-[11px] text-[#252C29]/80">
                      {activeDoc.extracted_text || tx.noRawText}
                    </pre>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="font-display text-base font-semibold text-[#102D26]">{tx.compareTitle}</CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAnalyze} className="grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#102D26]">{tx.targetScheme}</label>
                  <Select value={selectedSchemeId} onChange={(e) => setSelectedSchemeId(e.target.value)}>
                    {schemes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#102D26]">{tx.docTypeLabel}</label>
                  <Select value={docTypeEdit} onChange={(e) => setDocTypeEdit(e.target.value)}>
                    {DOC_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.labels[language]}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#102D26]">{tx.incomeEdit}</label>
                  <Input
                    type="number"
                    value={incomeEdit}
                    onChange={(e) => setIncomeEdit(e.target.value)}
                    placeholder="e.g., 150000"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#102D26]">{tx.stateEdit}</label>
                  <Input value={stateEdit} onChange={(e) => setStateEdit(e.target.value)} placeholder="e.g., Karnataka" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#102D26]">{tx.issueEdit}</label>
                  <Input value={issueDateEdit} onChange={(e) => setIssueDateEdit(e.target.value)} placeholder="DD/MM/YYYY" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#102D26]">{tx.expiryEdit}</label>
                  <Input value={expiryDateEdit} onChange={(e) => setExpiryDateEdit(e.target.value)} placeholder="DD/MM/YYYY" />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button type="submit" disabled={analyzing}>
                    {analyzing ? tx.analyzingBtn : tx.checkBtn}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {analysis && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <span className="font-display text-base font-semibold text-[#102D26]">
                  {tx.readinessTitle}: {analysis.scheme_name}
                </span>
                <Badge variant={analysis.completeness_percentage >= 80 ? "success" : "warning"}>
                  {analysis.completeness_percentage}% {tx.covered}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3.5 text-sm">
                <p className="text-[#252C29]/85">{analysis.feedback}</p>

                {analysis.warnings.length > 0 && (
                  <div className="rounded-xl border border-[#B45309]/25 bg-[#FEF3C7]/60 p-3 text-xs text-[#78350F] space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-[#B45309]" /> {tx.potentialIssues}
                    </div>
                    {analysis.warnings.map((w, i) => (
                      <div key={i}>• {w}</div>
                    ))}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-[#173F35]/15 bg-[#D9E9D9]/40 p-3.5">
                    <div className="font-semibold text-[#173F35] mb-1.5 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> {tx.matchedReq}
                    </div>
                    {analysis.matched_requirements.length ? (
                      analysis.matched_requirements.map((m, i) => <div key={i} className="text-[#102D26]">• {m}</div>)
                    ) : (
                      <div className="text-[#252C29]/60">{tx.noneMatched}</div>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#B45309]/20 bg-[#FEF3C7]/45 p-3.5">
                    <div className="font-semibold text-[#B45309] mb-1.5 flex items-center gap-1">
                      <ShieldAlert className="h-3.5 w-3.5" /> {tx.stillNeeded}
                    </div>
                    {analysis.missing_requirements.map((m, i) => (
                      <div key={i} className="text-[#78350F]">• {m}</div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
};
