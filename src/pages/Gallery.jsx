import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  FaTimes,
  FaLock,
  FaImages,
  FaUpload,
  FaTrash,
  FaSignOutAlt,
  FaCamera,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import { useLang } from "../context/LangContext";
import PageHero from "../components/PageHero";

import "../Stylesheet/pages.css";
import "../Stylesheet/gallery-management.css";

// ======================================
// BACKEND CONFIGURATION
// ======================================
// This project is Create React App, so the variable must start with REACT_APP_
// (import.meta.env / VITE_ only works in Vite and breaks the CRA build).
// Put this in the frontend .env file:  REACT_APP_API_URL=https://your-api-domain.com

const API_URL = (
  process.env.REACT_APP_API_URL || "https://extra-peachpuff-cod-51.hostingersite.com"
).replace(/\/$/, "");

const MAX_FILES = 20;
const MAX_SIZE = 1 * 1024 * 1024; // 1 MB (same limit as the backend)

// JWT token helpers (backend uses Bearer token, NOT cookies)
const TOKEN_KEY = "adminToken";
const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
const saveToken = (t) => {
  try { localStorage.setItem(TOKEN_KEY, t); } catch {}
};
const clearToken = () => {
  try { localStorage.removeItem(TOKEN_KEY); } catch {}
};
const authHeaders = (extra = {}) => {
  const t = getToken();
  return t ? { ...extra, Authorization: `Bearer ${t}` } : extra;
};
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// ======================================
// VIDEOS (unchanged)
// ======================================

const VIDEO_COUNT = 4;

const trustVideos = Array.from(
  { length: VIDEO_COUNT },
  (_, i) => `/assets/trustv${i + 1}.mp4`
);

const newVideos = [
  "/assets/picvideo1.mp4",
  "/assets/picvideo3.mp4",
  "/assets/picvideo4.mp4",
];

const videos = [...trustVideos, ...newVideos];

// ======================================
// WEBSITE INAUGURATION PHOTOS (/public/assets/fev1.JPG ... fev5.JPG)
// ======================================

const incImages = Array.from({ length: 5 }, (_, i) => `/assets/fes${i + 1}.webp`);

// ======================================
// PUBLIC PAGE TEXT (English / Malayalam)
// ======================================

const TEXT = {
  en: {
    eyebrow: "OUR COLLECTION",
    intro:
      "Explore the beautiful moments, celebrations, traditions and spiritual activities of our trust.",
    loading: "Loading gallery images...",
    loadError: "Unable to load the gallery right now. Please try again.",
    retry: "Try Again",
    empty: "No gallery images available yet.",
    photo: "Gallery photo",
    close: "Close",
    prev: "Previous photo",
    next: "Next photo",
    adminLogin: "Admin login",
    videos: "Our Videos",
    incEyebrow: "SPECIAL EVENT",
    incTitle: "Website Inauguration",
    incIntro: "Moments from the inauguration of our trust website.",
    incPhoto: "Website inauguration photo",

    // ---- admin login ----
    adminAccess: "ADMIN ACCESS",
    welcome: "Welcome Back",
    loginSub: "Login to manage the trust gallery.",
    emailLabel: "Email Address",
    emailPh: "Enter admin email",
    passLabel: "Password",
    passPh: "Enter password",
    signingIn: "Signing in...",
    loginBtn: "Login to Dashboard",
    closeLogin: "Close login",
    invalidLogin: "Invalid email or password.",
    cookieIssue:
      "Login worked, but the browser did not keep the session. Please check the server cookie / CORS settings.",
    loginFail: "Unable to login. Please try again.",
    sessionExpired: "Your session has expired. Please login again.",
    logoutFail: "Unable to logout. Please try again.",

    // ---- dashboard ----
    dashEyebrow: "TRUST GALLERY",
    dashTitle: "Gallery Management",
    dashSub:
      "Add new photos or remove old ones. Changes appear on the website instantly.",
    dashLabel: "Gallery management",
    closeDash: "Close dashboard",
    totalPhotos: "Total Photos",
    adminStatus: "Admin Status",
    active: "Active",
    uploadTitle: "Upload Photos",
    uploadLimit: (n) => `Up to ${n} photos • 1 MB each`,
    choose: "Choose photos or drop them here",
    chooseSub: "You can select many photos at once",
    removeFile: (name) => `Remove ${name}`,
    uploading: "Uploading...",
    uploadN: (n) => `Upload ${n} Photo${n > 1 ? "s" : ""}`,
    uploadBtn: "Upload Photos",
    manageTitle: "Manage Photos",
    photosCount: (n) => `${n} Photos`,
    noPhotos: "No photos available.",
    galleryPhoto: "Gallery Photo",
    deletePhoto: "Delete photo",
    logout: "Logout",

    // ---- upload / delete messages ----
    selectOne: "Please select at least one image.",
    errType: (name) => `${name}: only JPG, PNG or WEBP allowed`,
    errSize: (name) => `${name}: larger than 1 MB`,
    errMax: (n) => `Only ${n} photos can be uploaded at a time`,
    uploadOk: (n) => `${n} photo${n > 1 ? "s" : ""} uploaded successfully!`,
    uploadFail: "Image upload failed.",
    deleteFail: "Unable to delete image.",

    // ---- delete confirmation ----
    confirmTitle: "Delete this photo?",
    confirmText: "It will be removed from the website permanently.",
    cancel: "Cancel",
    delete: "Delete",
  },
  ml: {
    eyebrow: "ഞങ്ങളുടെ ശേഖരം",
    intro:
      "ഞങ്ങളുടെ ട്രസ്റ്റിന്റെ മനോഹരമായ നിമിഷങ്ങൾ, ആഘോഷങ്ങൾ, പാരമ്പര്യങ്ങൾ, ആത്മീയ പ്രവർത്തനങ്ങൾ എന്നിവ കാണൂ.",
    loading: "ചിത്രങ്ങൾ ലോഡ് ചെയ്യുന്നു...",
    loadError: "ഇപ്പോൾ ഗാലറി ലോഡ് ചെയ്യാൻ കഴിയുന്നില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.",
    retry: "വീണ്ടും ശ്രമിക്കുക",
    empty: "ഗാലറി ചിത്രങ്ങൾ ഇതുവരെ ലഭ്യമല്ല.",
    photo: "ഗാലറി ചിത്രം",
    close: "അടയ്ക്കുക",
    prev: "മുമ്പത്തെ ചിത്രം",
    next: "അടുത്ത ചിത്രം",
    adminLogin: "അഡ്മിൻ ലോഗിൻ",
    videos: "ഞങ്ങളുടെ വീഡിയോകൾ",
    incEyebrow: "പ്രത്യേക പരിപാടി",
    incTitle: "വെബ്സൈറ്റ് ഉദ്ഘാടനം",
    incIntro: "ഞങ്ങളുടെ ട്രസ്റ്റ് വെബ്സൈറ്റിന്റെ ഉദ്ഘാടന നിമിഷങ്ങൾ.",
    incPhoto: "വെബ്സൈറ്റ് ഉദ്ഘാടന ചിത്രം",

    // ---- admin login ----
    adminAccess: "അഡ്മിൻ ആക്സസ്",
    welcome: "വീണ്ടും സ്വാഗതം",
    loginSub: "ട്രസ്റ്റ് ഗാലറി നിയന്ത്രിക്കാൻ ലോഗിൻ ചെയ്യുക.",
    emailLabel: "ഇമെയിൽ വിലാസം",
    emailPh: "അഡ്മിൻ ഇമെയിൽ നൽകുക",
    passLabel: "പാസ്‌വേഡ്",
    passPh: "പാസ്‌വേഡ് നൽകുക",
    signingIn: "സൈൻ ഇൻ ചെയ്യുന്നു...",
    loginBtn: "ഡാഷ്ബോർഡിലേക്ക് ലോഗിൻ ചെയ്യുക",
    closeLogin: "ലോഗിൻ അടയ്ക്കുക",
    invalidLogin: "ഇമെയിലോ പാസ്‌വേഡോ തെറ്റാണ്.",
    cookieIssue:
      "ലോഗിൻ വിജയിച്ചു, പക്ഷേ ബ്രൗസർ സെഷൻ സൂക്ഷിച്ചില്ല. സെർവർ കുക്കി / CORS ക്രമീകരണങ്ങൾ പരിശോധിക്കുക.",
    loginFail: "ലോഗിൻ ചെയ്യാൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.",
    sessionExpired: "നിങ്ങളുടെ സെഷൻ അവസാനിച്ചു. ദയവായി വീണ്ടും ലോഗിൻ ചെയ്യുക.",
    logoutFail: "ലോഗൗട്ട് ചെയ്യാൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.",

    // ---- dashboard ----
    dashEyebrow: "ട്രസ്റ്റ് ഗാലറി",
    dashTitle: "ഗാലറി മാനേജ്മെന്റ്",
    dashSub:
      "പുതിയ ചിത്രങ്ങൾ ചേർക്കുകയോ പഴയവ നീക്കം ചെയ്യുകയോ ചെയ്യാം. മാറ്റങ്ങൾ വെബ്സൈറ്റിൽ ഉടൻ ദൃശ്യമാകും.",
    dashLabel: "ഗാലറി മാനേജ്മെന്റ്",
    closeDash: "ഡാഷ്ബോർഡ് അടയ്ക്കുക",
    totalPhotos: "ആകെ ചിത്രങ്ങൾ",
    adminStatus: "അഡ്മിൻ നില",
    active: "സജീവം",
    uploadTitle: "ചിത്രങ്ങൾ അപ്‌ലോഡ് ചെയ്യുക",
    uploadLimit: (n) => `ഒരു തവണ ${n} ചിത്രങ്ങൾ വരെ • ഓരോന്നും 1 MB വരെ`,
    choose: "ചിത്രങ്ങൾ തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ഇവിടെ ഇടുക",
    chooseSub: "ഒരേസമയം ഒന്നിലധികം ചിത്രങ്ങൾ തിരഞ്ഞെടുക്കാം",
    removeFile: (name) => `${name} നീക്കം ചെയ്യുക`,
    uploading: "അപ്‌ലോഡ് ചെയ്യുന്നു...",
    uploadN: (n) => `${n} ചിത്രങ്ങൾ അപ്‌ലോഡ് ചെയ്യുക`,
    uploadBtn: "ചിത്രങ്ങൾ അപ്‌ലോഡ് ചെയ്യുക",
    manageTitle: "ചിത്രങ്ങൾ നിയന്ത്രിക്കുക",
    photosCount: (n) => `${n} ചിത്രങ്ങൾ`,
    noPhotos: "ചിത്രങ്ങൾ ഒന്നും ലഭ്യമല്ല.",
    galleryPhoto: "ഗാലറി ചിത്രം",
    deletePhoto: "ചിത്രം ഇല്ലാതാക്കുക",
    logout: "ലോഗൗട്ട്",

    // ---- upload / delete messages ----
    selectOne: "ദയവായി കുറഞ്ഞത് ഒരു ചിത്രമെങ്കിലും തിരഞ്ഞെടുക്കുക.",
    errType: (name) => `${name}: JPG, PNG, WEBP മാത്രമേ അനുവദിക്കൂ`,
    errSize: (name) => `${name}: 1 MB-ൽ കൂടുതലാണ്`,
    errMax: (n) => `ഒരു തവണ ${n} ചിത്രങ്ങൾ മാത്രമേ അപ്‌ലോഡ് ചെയ്യാൻ കഴിയൂ`,
    uploadOk: (n) => `${n} ചിത്രങ്ങൾ വിജയകരമായി അപ്‌ലോഡ് ചെയ്തു!`,
    uploadFail: "ചിത്രം അപ്‌ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല.",
    deleteFail: "ചിത്രം ഇല്ലാതാക്കാൻ കഴിഞ്ഞില്ല.",

    // ---- delete confirmation ----
    confirmTitle: "ഈ ചിത്രം ഇല്ലാതാക്കണോ?",
    confirmText: "ഇത് വെബ്സൈറ്റിൽ നിന്ന് എന്നെന്നേക്കുമായി നീക്കം ചെയ്യപ്പെടും.",
    cancel: "റദ്ദാക്കുക",
    delete: "ഇല്ലാതാക്കുക",
  },
};

// ======================================
// HELPERS
// ======================================

// Works with both the old absolute URL and the new relative /uploads/... URL
const getImageUrl = (image) => {
  if (!image) return "";

  const raw =
    image.imageUrl ||
    (image.image_path
      ? `/uploads/${encodeURIComponent(image.image_path.split(/[\\/]/).pop())}`
      : "");

  if (!raw) return "";

  if (/^https?:\/\//i.test(raw)) return raw;

  return `${API_URL}${raw.startsWith("/") ? "" : "/"}${raw}`;
};

const fileKey = (file) => `${file.name}-${file.size}-${file.lastModified}`;

// ======================================
// GALLERY COMPONENT
// ======================================

export default function Gallery() {
  const { t, lang } = useLang();
  const tx = TEXT[lang] || TEXT.en;

  // Gallery
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [galleryError, setGalleryError] = useState(false);

  // Lightbox (index of the open photo, or null)
  const [lbIndex, setLbIndex] = useState(null);

  // Website inauguration lightbox (index of the open photo, or null)
  const [incIndex, setIncIndex] = useState(null);

  // Videos
  const videoRefs = useRef([]);

  // Admin
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  // Login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState(""); // translation key

  // Upload
  const [files, setFiles] = useState([]); // [{ key, file, url }]
  const [dragging, setDragging] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  // list of { k: translation key, a: argument } - translated while rendering
  const [uploadMessage, setUploadMessage] = useState([]);
  const [uploadError, setUploadError] = useState(false);

  // Delete
  const [confirmImage, setConfirmImage] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [deleteError, setDeleteError] = useState(""); // translation key

  const filesRef = useRef([]);

  const current = lbIndex !== null ? images[lbIndex] : null;

  // Turns { k, a } into text in the current language
  const say = (m) => {
    if (!m) return "";
    const v = tx[m.k];
    return typeof v === "function" ? v(m.a) : v || "";
  };
  const uploadText = [...new Set(uploadMessage.map(say))].slice(0, 3).join(" • ");

  // ======================================
  // FETCH GALLERY IMAGES
  // ======================================

  const fetchGallery = useCallback(async () => {
    try {
      setLoading(true);
      setGalleryError(false);

      const response = await fetch(`${API_URL}/api/gallery`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load gallery images.");
      }

      setImages(Array.isArray(data.images) ? data.images : []);
    } catch (error) {
      console.error("Gallery load error:", error);
      setGalleryError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  // ======================================
  // ADMIN SESSION
  // ======================================

  const checkAdmin = async () => {
    try {
      // No token saved -> not logged in, no need to call the server
      if (!getToken()) {
        setIsAdmin(false);
        return false;
      }

      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: "GET",
        headers: authHeaders(),
      });

      if (!response.ok) clearToken();

      setIsAdmin(response.ok);
      return response.ok;
    } catch {
      setIsAdmin(false);
      return false;
    }
  };

  // Session ended (cookie lasts 2 hours) -> ask for login again
  const handleSessionExpired = () => {
    clearToken();
    setIsAdmin(false);
    setShowDashboard(false);
    setConfirmImage(null);
    setLoginError("sessionExpired");
    setShowLogin(true);
  };

  const handleAdminClick = async () => {
    const authenticated = await checkAdmin();

    if (authenticated) {
      setShowDashboard(true);
    } else {
      setLoginError("");
      setShowLogin(true);
    }
  };

  // ======================================
  // LOGIN
  // ======================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoginLoading(true);
    setLoginError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const wrong = [400, 401, 403].includes(response.status);
        throw new Error(wrong ? "invalidLogin" : "loginFail");
      }

      if (!data.token) {
        throw new Error("loginFail");
      }

      // Save the JWT token sent by the backend
      saveToken(data.token);

      // Make sure the browser really kept the session cookie
      const authenticated = await checkAdmin();

      if (!authenticated) {
        throw new Error("cookieIssue");
      }

      setShowLogin(false);
      setShowDashboard(true);
      setEmail("");
      setPassword("");
      setLoginError("");
    } catch (error) {
      setLoginError(
        tx[error.message] && typeof tx[error.message] === "string"
          ? error.message
          : "loginFail"
      );
    } finally {
      setLoginLoading(false);
    }
  };

  // ======================================
  // LOGOUT
  // ======================================

  const clearSelectedFiles = () => {
    files.forEach((item) => URL.revokeObjectURL(item.url));
    setFiles([]);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        headers: authHeaders(),
      }).catch(() => {});

      clearToken();
      setIsAdmin(false);
      setShowDashboard(false);
      setShowLogin(false);
      clearSelectedFiles();
      setUploadMessage([]);
    } catch (error) {
      window.alert(tx.logoutFail);
    }
  };

  // ======================================
  // SELECT FILES
  // ======================================

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const accepted = [];
    const problems = [];
    const known = new Set(files.map((item) => item.key));

    incoming.forEach((file) => {
      const key = fileKey(file);

      if (!ALLOWED_TYPES.includes(file.type)) {
        problems.push({ k: "errType", a: file.name });
      } else if (file.size > MAX_SIZE) {
        problems.push({ k: "errSize", a: file.name });
      } else if (known.has(key)) {
        // same photo selected twice - ignore silently
      } else if (files.length + accepted.length >= MAX_FILES) {
        problems.push({ k: "errMax", a: MAX_FILES });
      } else {
        known.add(key);
        accepted.push({ key, file, url: URL.createObjectURL(file) });
      }
    });

    if (accepted.length) {
      setFiles((previous) => [...previous, ...accepted]);
    }

    if (problems.length) {
      setUploadError(true);
      setUploadMessage(problems);
    } else {
      setUploadError(false);
      setUploadMessage([]);
    }
  };

  const handleFileInput = (e) => {
    addFiles(e.target.files);
    e.target.value = ""; // allows choosing the same file again
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const removeFile = (key) => {
    setFiles((previous) => {
      const target = previous.find((item) => item.key === key);
      if (target) URL.revokeObjectURL(target.url);
      return previous.filter((item) => item.key !== key);
    });
  };

  // Keep a copy of the list so previews are freed when the page closes
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  // ======================================
  // UPLOAD
  // ======================================

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!files.length) {
      setUploadError(true);
      setUploadMessage([{ k: "selectOne" }]);
      return;
    }

    setUploadLoading(true);
    setUploadMessage([]);

    try {
      const formData = new FormData();

      // Field name must match backend upload.array("images")
      files.forEach((item) => formData.append("images", item.file));

      // Do NOT set Content-Type here - the browser sets it for FormData
      const response = await fetch(`${API_URL}/api/gallery/upload`, {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });

      await response.json().catch(() => ({}));

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        throw new Error("uploadFail");
      }

      const count = files.length;

      clearSelectedFiles();
      setUploadError(false);
      setUploadMessage([{ k: "uploadOk", a: count }]);

      await fetchGallery();
    } catch (error) {
      setUploadError(true);
      setUploadMessage([{ k: "uploadFail" }]);
    } finally {
      setUploadLoading(false);
    }
  };

  // ======================================
  // DELETE
  // ======================================

  const handleDelete = async () => {
    if (!confirmImage) return;

    const id = confirmImage.id;

    setDeleteLoading(id);
    setDeleteError("");

    try {
      const response = await fetch(`${API_URL}/api/gallery/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });

      await response.json().catch(() => ({}));

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        throw new Error("deleteFail");
      }

      setImages((previous) => previous.filter((image) => image.id !== id));
      setConfirmImage(null);
    } catch (error) {
      setDeleteError("deleteFail");
    } finally {
      setDeleteLoading(null);
    }
  };

  // ======================================
  // LIGHTBOX
  // ======================================

  const showPrev = useCallback(() => {
    setLbIndex((index) =>
      index === null || !images.length
        ? index
        : (index - 1 + images.length) % images.length
    );
  }, [images.length]);

  const showNext = useCallback(() => {
    setLbIndex((index) =>
      index === null || !images.length ? index : (index + 1) % images.length
    );
  }, [images.length]);

  const showIncPrev = useCallback(() => {
    setIncIndex((i) => (i === null ? i : (i - 1 + incImages.length) % incImages.length));
  }, []);

  const showIncNext = useCallback(() => {
    setIncIndex((i) => (i === null ? i : (i + 1) % incImages.length));
  }, []);

  // Pause videos while a photo is open
  useEffect(() => {
    if (lbIndex !== null || incIndex !== null) {
      videoRefs.current.forEach((element) => {
        if (element) element.pause();
      });
    }
  }, [lbIndex, incIndex]);

  // ======================================
  // KEYBOARD + SCROLL LOCK
  // ======================================

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        // close the top-most layer only
        if (confirmImage) setConfirmImage(null);
        else if (showLogin) setShowLogin(false);
        else if (showDashboard) setShowDashboard(false);
        else if (incIndex !== null) setIncIndex(null);
        else if (lbIndex !== null) setLbIndex(null);
      } else if (incIndex !== null && !showLogin && !showDashboard) {
        if (e.key === "ArrowLeft") showIncPrev();
        if (e.key === "ArrowRight") showIncNext();
      } else if (lbIndex !== null && !showLogin && !showDashboard) {
        if (e.key === "ArrowLeft") showPrev();
        if (e.key === "ArrowRight") showNext();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmImage, showLogin, showDashboard, lbIndex, incIndex, showPrev, showNext, showIncPrev, showIncNext]);

  const layerOpen = lbIndex !== null || incIndex !== null || showLogin || showDashboard;

  useEffect(() => {
    if (!layerOpen) return undefined;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [layerOpen]);

  // ======================================
  // VIDEO MANAGEMENT (unchanged)
  // ======================================

  useEffect(() => {
    const elements = videoRefs.current.filter(Boolean);

    if (!elements.length || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && !entry.target.paused) {
            entry.target.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  // Only one video plays at a time
  const handlePlay = (index) => {
    videoRefs.current.forEach((element, i) => {
      if (element && i !== index) {
        element.pause();
      }
    });
  };

  // ======================================
  // PAGE UI
  // ======================================

  return (
    <>
      <PageHero
        image="/assets/trust12.jpeg"
        title={t.gal.title}
        sub={t.gal.sub}
      />

      {/* ==================================
          WEBSITE INAUGURATION (1 big photo + 4 small photos)
      ================================== */}

      <section className="bct-sec gm-inc">
        <div className="bct-wrap">
          <div className="gm-heading">
            <span className="gm-eyebrow">{tx.incEyebrow}</span>
            <h2>{tx.incTitle}</h2>
            <i className="gm-heading-line" aria-hidden="true" />
            <p>{tx.incIntro}</p>
          </div>

          <div className="gm-inc-grid">
            {incImages.map((src, i) => (
              <button
                type="button"
                key={src}
                className={`gm-inc-tile gm-inc-t${i}`}
                style={{ animationDelay: `${i * 120}ms` }}
                onClick={() => setIncIndex(i)}
                aria-label={`${tx.incPhoto} ${i + 1}`}
              >
                <img
                  src={src}
                  alt={`${tx.incPhoto} ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                />
                <span className="gm-inc-over" aria-hidden="true">+</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================
          PHOTO GALLERY
      ================================== */}

      <section className="bct-sec bct-sec-tint">
        <div className="bct-wrap">
          <div className="gm-heading">
            <span className="gm-eyebrow">{tx.eyebrow}</span>
            <h2>{t.gal.title}</h2>
            <i className="gm-heading-line" aria-hidden="true" />
            <p>{tx.intro}</p>
          </div>

          {loading ? (
            <div className="gm-status" role="status">
              <FaSpinner className="gm-spin" />
              <p>{tx.loading}</p>
            </div>
          ) : galleryError ? (
            <div className="gm-status gm-status-error" role="alert">
              <FaExclamationCircle />
              <p>{tx.loadError}</p>
              <button type="button" onClick={fetchGallery}>
                {tx.retry}
              </button>
            </div>
          ) : images.length === 0 ? (
            <div className="gm-status">
              <FaImages />
              <p>{tx.empty}</p>
            </div>
          ) : (
            <div className="gm-grid">
              {images.map((image, i) => (
                <button
                  type="button"
                  className="gm-tile"
                  key={image.id}
                  style={{ animationDelay: `${Math.min(i, 12) * 60}ms` }}
                  onClick={() => setLbIndex(i)}
                  aria-label={`${tx.photo} ${i + 1}`}
                >
                  <img
                    src={getImageUrl(image)}
                    alt={`${tx.photo} ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================================
          VIDEOS (unchanged)
      ================================== */}

      <section className="bct-sec bct-vid-sec">
        <div className="bct-wrap">
          <h2 className="bct-h2 bct-vid-title">
            {(t.gal && t.gal.videoTitle) || tx.videos}
          </h2>

          <div className="bct-vid-grid">
            {videos.map((src, i) => (
              <div className="bct-vid-item" key={src}>
                <video
                  ref={(el) => {
                    videoRefs.current[i] = el;
                  }}
                  className="bct-vid"
                  src={`${src}#t=0.1`}
                  controls
                  playsInline
                  preload="metadata"
                  onPlay={() => handlePlay(i)}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================
          SMALL ADMIN LOCK (below the page content)
      ================================== */}

      <div className="gm-lockbar">
        <button
          type="button"
          className="gm-lock"
          onClick={handleAdminClick}
          aria-label={tx.adminLogin}
          title={tx.adminLogin}
        >
          <FaLock />
        </button>
      </div>

      {/* ==================================
          WEBSITE INAUGURATION LIGHTBOX
      ================================== */}

      {incIndex !== null && (
        <div
          className="gm-lb"
          role="dialog"
          aria-modal="true"
          aria-label={tx.incTitle}
          onClick={() => setIncIndex(null)}
        >
          <button
            type="button"
            className="gm-lb-close"
            aria-label={tx.close}
            onClick={() => setIncIndex(null)}
          >
            <FaTimes />
          </button>

          <button
            type="button"
            className="gm-lb-nav gm-lb-prev"
            aria-label={tx.prev}
            onClick={(e) => {
              e.stopPropagation();
              showIncPrev();
            }}
          >
            <FaChevronLeft />
          </button>

          <img
            src={incImages[incIndex]}
            alt={`${tx.incPhoto} ${incIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
          />

          <button
            type="button"
            className="gm-lb-nav gm-lb-next"
            aria-label={tx.next}
            onClick={(e) => {
              e.stopPropagation();
              showIncNext();
            }}
          >
            <FaChevronRight />
          </button>

          <span className="gm-lb-count">
            {incIndex + 1} / {incImages.length}
          </span>
        </div>
      )}

      {/* ==================================
          PHOTO LIGHTBOX
      ================================== */}

      {current && (
        <div
          className="gm-lb"
          role="dialog"
          aria-modal="true"
          aria-label={tx.photo}
          onClick={() => setLbIndex(null)}
        >
          <button
            type="button"
            className="gm-lb-close"
            aria-label={tx.close}
            onClick={() => setLbIndex(null)}
          >
            <FaTimes />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              className="gm-lb-nav gm-lb-prev"
              aria-label={tx.prev}
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
            >
              <FaChevronLeft />
            </button>
          )}

          <img
            src={getImageUrl(current)}
            alt={`${tx.photo} ${lbIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <button
              type="button"
              className="gm-lb-nav gm-lb-next"
              aria-label={tx.next}
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
            >
              <FaChevronRight />
            </button>
          )}

          <span className="gm-lb-count">
            {lbIndex + 1} / {images.length}
          </span>
        </div>
      )}

      {/* ==================================
          ADMIN LOGIN
      ================================== */}

      {showLogin && (
        <div className="gm-overlay" onClick={() => setShowLogin(false)}>
          <div
            className="gm-modal gm-login"
            role="dialog"
            aria-modal="true"
            aria-label={tx.adminLogin}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gm-close"
              onClick={() => setShowLogin(false)}
              aria-label={tx.closeLogin}
            >
              <FaTimes />
            </button>

            <div className="gm-login-head">
              <div className="gm-login-icon">
                <FaLock />
              </div>
              <span className="gm-eyebrow gm-eyebrow-gold">{tx.adminAccess}</span>
              <h2>{tx.welcome}</h2>
              <p>{tx.loginSub}</p>
            </div>

            <form className="gm-login-form" onSubmit={handleLogin}>
              <label htmlFor="gm-email">{tx.emailLabel}</label>
              <input
                id="gm-email"
                type="email"
                placeholder={tx.emailPh}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />

              <label htmlFor="gm-password">{tx.passLabel}</label>
              <input
                id="gm-password"
                type="password"
                placeholder={tx.passPh}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />

              {loginError && (
                <div className="gm-message gm-message-error" role="alert">
                  <FaExclamationCircle />
                  <span>{say({ k: loginError })}</span>
                </div>
              )}

              <button
                type="submit"
                className="gm-primary"
                disabled={loginLoading}
              >
                {loginLoading ? <FaSpinner className="gm-spin" /> : <FaLock />}
                {loginLoading ? tx.signingIn : tx.loginBtn}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================================
          ADMIN DASHBOARD
      ================================== */}

      {showDashboard && isAdmin && (
        <div className="gm-overlay" onClick={() => setShowDashboard(false)}>
          <div
            className="gm-modal gm-dashboard"
            role="dialog"
            aria-modal="true"
            aria-label={tx.dashLabel}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="gm-dash-head">
              <div>
                <span className="gm-eyebrow gm-eyebrow-gold">
                  {tx.dashEyebrow}
                </span>
                <h2>{tx.dashTitle}</h2>
                <p>{tx.dashSub}</p>
              </div>

              <button
                type="button"
                className="gm-close gm-close-light"
                onClick={() => setShowDashboard(false)}
                aria-label={tx.closeDash}
              >
                <FaTimes />
              </button>
            </div>

            <div className="gm-dash-body">
              {/* Stats */}
              <div className="gm-stats">
                <div className="gm-stat">
                  <div className="gm-stat-icon">
                    <FaImages />
                  </div>
                  <div>
                    <span>{tx.totalPhotos}</span>
                    <strong>{images.length}</strong>
                  </div>
                </div>

                <div className="gm-stat">
                  <div className="gm-stat-icon">
                    <FaCheckCircle />
                  </div>
                  <div>
                    <span>{tx.adminStatus}</span>
                    <strong>{tx.active}</strong>
                  </div>
                </div>
              </div>

              {/* Upload */}
              <div className="gm-box">
                <div className="gm-box-title">
                  <div>
                    <FaUpload />
                    <h3>{tx.uploadTitle}</h3>
                  </div>
                  <span>{tx.uploadLimit(MAX_FILES)}</span>
                </div>

                <form onSubmit={handleUpload}>
                  <label
                    className={`gm-dropzone ${dragging ? "is-drag" : ""}`}
                    htmlFor="gm-image-upload"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                  >
                    <FaCamera />
                    <strong>{tx.choose}</strong>
                    <span>{tx.chooseSub}</span>
                    <small>JPG, PNG, WEBP</small>
                  </label>

                  <input
                    id="gm-image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleFileInput}
                    hidden
                  />

                  {files.length > 0 && (
                    <div className="gm-previews">
                      {files.map((item) => (
                        <div className="gm-preview" key={item.key}>
                          <img src={item.url} alt={item.file.name} />
                          <button
                            type="button"
                            onClick={() => removeFile(item.key)}
                            aria-label={tx.removeFile(item.file.name)}
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {uploadText && (
                    <div
                      className={`gm-message ${
                        uploadError ? "gm-message-error" : "gm-message-success"
                      }`}
                      role={uploadError ? "alert" : "status"}
                    >
                      {uploadError ? (
                        <FaExclamationCircle />
                      ) : (
                        <FaCheckCircle />
                      )}
                      <span>{uploadText}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="gm-primary gm-upload-btn"
                    disabled={!files.length || uploadLoading}
                  >
                    {uploadLoading ? (
                      <FaSpinner className="gm-spin" />
                    ) : (
                      <FaUpload />
                    )}
                    {uploadLoading
                      ? tx.uploading
                      : files.length
                      ? tx.uploadN(files.length)
                      : tx.uploadBtn}
                  </button>
                </form>
              </div>

              {/* Manage */}
              <div className="gm-box">
                <div className="gm-box-title">
                  <div>
                    <FaImages />
                    <h3>{tx.manageTitle}</h3>
                  </div>
                  <span>{tx.photosCount(images.length)}</span>
                </div>

                {images.length === 0 ? (
                  <div className="gm-empty">{tx.noPhotos}</div>
                ) : (
                  <div className="gm-manage-grid">
                    {images.map((image) => (
                      <div className="gm-manage-item" key={image.id}>
                        <img
                          src={getImageUrl(image)}
                          alt={image.image_name || tx.galleryPhoto}
                          loading="lazy"
                        />

                        <div className="gm-manage-info">
                          <span title={image.image_name}>
                            {image.image_name || tx.galleryPhoto}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError("");
                              setConfirmImage(image);
                            }}
                            aria-label={tx.deletePhoto}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="gm-logout"
                onClick={handleLogout}
              >
                <FaSignOutAlt />
                {tx.logout}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================
          DELETE CONFIRMATION
      ================================== */}

      {confirmImage && (
        <div
          className="gm-overlay gm-overlay-top"
          onClick={() => deleteLoading === null && setConfirmImage(null)}
        >
          <div
            className="gm-modal gm-confirm"
            role="alertdialog"
            aria-modal="true"
            aria-label={tx.deletePhoto}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={getImageUrl(confirmImage)} alt="" />
            <h3>{tx.confirmTitle}</h3>
            <p>{tx.confirmText}</p>

            {deleteError && (
              <div className="gm-message gm-message-error" role="alert">
                <FaExclamationCircle />
                <span>{say({ k: deleteError })}</span>
              </div>
            )}

            <div className="gm-confirm-actions">
              <button
                type="button"
                className="gm-btn-ghost"
                onClick={() => setConfirmImage(null)}
                disabled={deleteLoading !== null}
              >
                {tx.cancel}
              </button>

              <button
                type="button"
                className="gm-btn-danger"
                onClick={handleDelete}
                disabled={deleteLoading !== null}
              >
                {deleteLoading !== null ? (
                  <FaSpinner className="gm-spin" />
                ) : (
                  <FaTrash />
                )}
                {tx.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}