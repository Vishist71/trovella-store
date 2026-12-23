"use client";
import React, { useState, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import {
  ShoppingBag,
  Sparkles,
  X,
  CheckCircle,
  ShieldCheck,
  Droplets,
  Truck,
  RefreshCw,
  ArrowRight,
  User,
  Phone,
  LogOut,
  CreditCard,
  Banknote,
  MessageCircle,
  Plus,
  Minus,
  Trash2,
  Search,
  SlidersHorizontal,
  RotateCcw,
  PackageCheck,
  Clock,
  Star,
  Camera,
  ThumbsUp,
  BadgeCheck,
  Image as ImageIcon,
  ExternalLink,
  MapPin,
  Check,
  Share2,
  Copy,
  Loader2,
  KeyRound,
  Ban,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCcw as ReturnIcon,
  AlertCircle,
  Heart,
  Eye,
  Globe,
  Gift,
  Award,
  Tag,
  Gem,
  Ruler,
  Home as HomeIcon,
  Briefcase,
  Edit3,
  Mail,
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  useStore,
  CURRENCY_CONFIG,
  CurrencyCode,
  formatPrice,
} from "@/store/useStore";
import Footer from "@/components/Footer";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const FALLBACK_JEWEL_IMAGE =
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=800&auto=format&fit=crop";

const CURATED_CATEGORY_SHOWCASE = [
  {
    id: "cat-necklaces",
    title: "Royal Necklaces",
    subtitle: "Layered & Everyday Chains",
    category_target: "Necklaces",
    image_url:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=900&auto=format&fit=crop",
  },
  {
    id: "cat-rings",
    title: "Signature Rings",
    subtitle: "Sculpted 18K Gold Bands",
    category_target: "Rings",
    image_url:
      "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=900&auto=format&fit=crop",
  },
  {
    id: "cat-bracelets",
    title: "Tennis & Cuffs",
    subtitle: "Waterproof Wristwear",
    category_target: "Bracelets",
    image_url:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=900&auto=format&fit=crop",
  },
  {
    id: "cat-earrings",
    title: "Statement Earrings",
    subtitle: "Featherlight Hoops & Studs",
    category_target: "Earrings",
    image_url:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=900&auto=format&fit=crop",
  },
];

const MARQUEE_PROMISES = [
  "18K PVD Gold",
  "100% Waterproof",
  "Hypoallergenic 316L Steel",
  "Free Velvet Keepsake Box",
  "Insured Pan-India Delivery",
  "Lifetime Anti-Tarnish Shield",
];

const QUICK_FILTER_TABS = [
  "All",
  "Bestsellers",
  "New Arrivals",
  "Under ₹999",
  "Festive & Wedding",
  "Daily Office",
] as const;

const COMPARISON_ROWS = [
  {
    feature: "Gold Finish",
    ordinary: "Thin flash-electroplating that fades in weeks",
    trovella: "Multi-layer 18K PVD vacuum gold bonding",
  },
  {
    feature: "Base Metal",
    ordinary: "Brass or nickel alloys that turn skin green",
    trovella: "Hypoallergenic 316L surgical stainless steel",
  },
  {
    feature: "Water & Sweat",
    ordinary: "Must remove before washing hands or gym",
    trovella: "100% waterproof, sweat & perfume resistant",
  },
  {
    feature: "Presentation",
    ordinary: "Basic polybag with zero protection",
    trovella: "Complimentary velvet keepsake gift box",
  },
];

const CUSTOMER_CITY_STORIES = [
  {
    id: "story-1",
    name: "Ananya Kapoor",
    city: "Mumbai",
    rating: 5,
    piece: "Layered 18K Gold Chain",
    quote:
      "Wore my necklace through Goa humidity and daily showers for four months — the 18K warm tone still looks straight out of the box.",
  },
  {
    id: "story-2",
    name: "Meera Nair",
    city: "Bengaluru",
    rating: 5,
    piece: "Signature Sculpted Cuff",
    quote:
      "Zero skin irritation even with sensitive skin, and the velvet keepsake box made gifting effortless. Feels genuinely fine-jewellery grade.",
  },
  {
    id: "story-3",
    name: "Rhea Malhotra",
    city: "New Delhi",
    rating: 5,
    piece: "Heirloom Statement Hoops",
    quote:
      "Featherlight for 10-hour wedding festivities yet has that rich 18K heirloom gold luster. Fast dispatch and seamless updates.",
  },
  {
    id: "story-4",
    name: "Kavya Rathore",
    city: "Jaipur",
    rating: 5,
    piece: "Everyday Stackable Ring",
    quote:
      "I wear it to the office and gym every single day without taking it off. Not a single scratch or dull spot so far.",
  },
];

const DELIVERY_STORAGE_KEY = "trovella_delivery_location";

type AddressLabel = "Home" | "Office" | "Other";

interface SavedAddress {
  id: string;
  label: AddressLabel;
  receiverName: string;
  receiverPhone: string;
  address: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}

function getAccountStorageKey(phone: string): string {
  return `trovella_account_${phone}`;
}

function getAddressesStorageKey(phone: string): string {
  return `trovella_addresses_${phone}`;
}

function isPlaceholderName(name?: string | null): boolean {
  if (!name) return true;
  const trimmed = name.trim();
  if (!trimmed) return true;
  if (/^user\s*\d{0,6}$/i.test(trimmed)) return true;
  if (trimmed.toLowerCase() === "trovella member") return true;
  return false;
}

function normalizeSavedAddresses(list: SavedAddress[]): SavedAddress[] {
  if (list.length === 0) return [];
  const hasDefault = list.some((a) => a.isDefault);
  if (hasDefault) {
    let foundFirst = false;
    return list.map((a) => {
      if (a.isDefault && !foundFirst) {
        foundFirst = true;
        return a;
      }
      return { ...a, isDefault: false };
    });
  }
  return list.map((a, idx) => ({ ...a, isDefault: idx === 0 }));
}

function readSavedAddressesFromStorage(
  phone: string,
  legacyProfile?: any
): SavedAddress[] {
  if (!phone) return [];
  try {
    const raw = localStorage.getItem(getAddressesStorageKey(phone));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return normalizeSavedAddresses(parsed);
      }
    }
  } catch {}

  if (legacyProfile?.address && legacyProfile?.city && legacyProfile?.pincode) {
    const migrated: SavedAddress[] = [
      {
        id: `addr-${Date.now()}`,
        label: "Home",
        receiverName: !isPlaceholderName(legacyProfile.name)
          ? legacyProfile.name
          : "",
        receiverPhone: phone,
        address: String(legacyProfile.address),
        city: String(legacyProfile.city),
        pincode: String(legacyProfile.pincode),
        isDefault: true,
      },
    ];
    try {
      localStorage.setItem(
        getAddressesStorageKey(phone),
        JSON.stringify(migrated)
      );
    } catch {}
    return migrated;
  }

  return [];
}

const PINCODE_PREFIX_FALLBACK: Record<string, { city: string; state: string }> = {
  "110": { city: "New Delhi", state: "Delhi" },
  "122": { city: "Gurugram", state: "Haryana" },
  "160": { city: "Chandigarh", state: "Chandigarh" },
  "201": { city: "Noida", state: "Uttar Pradesh" },
  "226": { city: "Lucknow", state: "Uttar Pradesh" },
  "302": { city: "Jaipur", state: "Rajasthan" },
  "380": { city: "Ahmedabad", state: "Gujarat" },
  "395": { city: "Surat", state: "Gujarat" },
  "400": { city: "Mumbai", state: "Maharashtra" },
  "411": { city: "Pune", state: "Maharashtra" },
  "440": { city: "Nagpur", state: "Maharashtra" },
  "452": { city: "Indore", state: "Madhya Pradesh" },
  "462": { city: "Bhopal", state: "Madhya Pradesh" },
  "500": { city: "Hyderabad", state: "Telangana" },
  "560": { city: "Bengaluru", state: "Karnataka" },
  "600": { city: "Chennai", state: "Tamil Nadu" },
  "641": { city: "Coimbatore", state: "Tamil Nadu" },
  "682": { city: "Kochi", state: "Kerala" },
  "700": { city: "Kolkata", state: "West Bengal" },
  "751": { city: "Bhubaneswar", state: "Odisha" },
  "781": { city: "Guwahati", state: "Assam" },
  "800": { city: "Patna", state: "Bihar" },
};

const PINCODE_ZONE_FALLBACK: Record<string, { city: string; state: string }> = {
  "1": { city: "Delhi NCR", state: "North India" },
  "2": { city: "Lucknow", state: "Uttar Pradesh" },
  "3": { city: "Ahmedabad", state: "Western India" },
  "4": { city: "Mumbai", state: "Maharashtra" },
  "5": { city: "Hyderabad", state: "South India" },
  "6": { city: "Chennai", state: "South India" },
  "7": { city: "Kolkata", state: "East India" },
  "8": { city: "Patna", state: "Bihar" },
};

function getFallbackLocationForPincode(pin: string): { city: string; state: string } | null {
  if (!/^[1-8]\d{5}$/.test(pin)) return null;
  const prefix3 = pin.slice(0, 3);
  if (PINCODE_PREFIX_FALLBACK[prefix3]) return PINCODE_PREFIX_FALLBACK[prefix3];
  return PINCODE_ZONE_FALLBACK[pin[0]] || null;
}

function addBusinessDays(startDate: Date, businessDays: number): Date {
  const result = new Date(startDate);
  let added = 0;
  while (added < businessDays) {
    result.setDate(result.getDate() + 1);
    if (result.getDay() !== 0) {
      added += 1;
    }
  }
  return result;
}

function getEstimatedDeliveryWindow(): string {
  const now = new Date();
  const minDate = addBusinessDays(now, 3);
  const maxDate = addBusinessDays(now, 4);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  return `${fmt(minDate)} – ${fmt(maxDate)}`;
}

const EMPTY_CART: any[] = [];
const EMPTY_WISHLIST: number[] = [];
const emptySubscribe = () => () => {};

export default function Home() {
  const hasMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [activeCategory, setActiveCategory] = useState("All");
  const [quickFilter, setQuickFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const cart = useStore((s) => s.cart);
  const wishlist = useStore((s) => s.wishlist);
  const currency = useStore((s) => s.currency);
  const setCurrency = useStore((s) => s.setCurrency);
  const addToCartStore = useStore((s) => s.addToCart);
  const updateQuantityStore = useStore((s) => s.updateQuantity);
  const removeFromCartStore = useStore((s) => s.removeFromCart);
  const clearCartStore = useStore((s) => s.clearCart);
  const toggleWishlistStore = useStore((s) => s.toggleWishlist);

  const safeCart = hasMounted ? cart : EMPTY_CART;
  const safeWishlist = hasMounted ? wishlist : EMPTY_WISHLIST;
  const safeCurrency: CurrencyCode = hasMounted ? currency : "INR";

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Phase 2 Buyer Tools States
  const [pincodeInput, setPincodeInput] = useState("");
  const [pincodeResult, setPincodeResult] = useState<"idle" | "loading" | "valid" | "invalid">("idle");
  const [pincodeErrorMsg, setPincodeErrorMsg] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState<{
    pincode: string;
    city: string;
    state: string;
  } | null>(null);
  const [checkoutPincodeStatus, setCheckoutPincodeStatus] = useState<
    "idle" | "loading" | "valid" | "invalid"
  >("idle");
  const latestPinLookupRef = useRef("");
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [sizeGuideTab, setSizeGuideTab] = useState<"rings" | "bracelets">("rings");
  const [hasGiftNote, setHasGiftNote] = useState(false);
  const [giftNoteText, setGiftNoteText] = useState("");

  // Toast feedback state
  const [toast, setToast] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "info"
  ) => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Dynamic Banners from Supabase Database (Admin Controlled)
  const [heroBanners, setHeroBanners] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto Slide Hero Banners every 6 seconds
  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroBanners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<any | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [availableCoupons, setAvailableCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  // Reviews States
  const [reviews, setReviews] = useState<any[]>([]);
  const [productReviews, setProductReviews] = useState<any[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [newReviewerName, setNewReviewerName] = useState("");
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([]);
  const [uploadingReviewPhoto, setUploadingReviewPhoto] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [previewZoomImage, setPreviewZoomImage] = useState<string | null>(null);

  // Dynamic Coupon States
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  // Customer Auth States
  const [customerUser, setCustomerUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<"details" | "orders">("details");
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [authStep, setAuthStep] = useState<"phone" | "otp" | "onboarding">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [pendingAuthPhone, setPendingAuthPhone] = useState("");
  const [onboardingName, setOnboardingName] = useState("");
  const [onboardingEmail, setOnboardingEmail] = useState("");
  const [onboardingError, setOnboardingError] = useState("");

  // Multi-Address Book States
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<{
    label: AddressLabel;
    receiverName: string;
    receiverPhone: string;
    address: string;
    city: string;
    pincode: string;
    isDefault: boolean;
  }>({
    label: "Home",
    receiverName: "",
    receiverPhone: "",
    address: "",
    city: "",
    pincode: "",
    isDefault: true,
  });
  const [addressFormError, setAddressFormError] = useState("");
  const [profileNameInput, setProfileNameInput] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [isAddingCheckoutAddress, setIsAddingCheckoutAddress] = useState(false);
  const [checkoutAddressLabel, setCheckoutAddressLabel] = useState<AddressLabel>("Home");
  const [saveNewAddressToBook, setSaveNewAddressToBook] = useState(true);

  // Return / Cancel Modal States
  const [cancelModalOrderId, setCancelModalOrderId] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [returnModalOrderId, setReturnModalOrderId] = useState<any | null>(null);
  const [returnReason, setReturnReason] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    paymentMethod: "cod",
  });

  useEffect(() => {
    let savedUserData: any = null;
    const savedUser = localStorage.getItem("trovella_customer");
    if (savedUser) {
      try {
        savedUserData = JSON.parse(savedUser);
        if (savedUserData?.phone) {
          const accountRaw = localStorage.getItem(
            getAccountStorageKey(savedUserData.phone)
          );
          if (accountRaw) {
            try {
              const acct = JSON.parse(accountRaw);
              savedUserData = { ...savedUserData, ...acct };
            } catch {}
          }
          setCustomerUser(savedUserData);
          setProfileNameInput(
            isPlaceholderName(savedUserData.name) ? "" : savedUserData.name || ""
          );
          setProfileEmail(savedUserData.email || "");
        }
      } catch {}
    }

    let initialAddresses: SavedAddress[] = [];
    if (savedUserData?.phone) {
      initialAddresses = readSavedAddressesFromStorage(
        savedUserData.phone,
        savedUserData
      );
      setSavedAddresses(initialAddresses);
    }

    const defaultAddr =
      initialAddresses.find((a) => a.isDefault) || initialAddresses[0] || null;
    if (defaultAddr) {
      setSelectedAddressId(defaultAddr.id);
    }

    let savedDelivery: { pincode: string; city: string; state: string } | null = null;
    const savedLocRaw = localStorage.getItem(DELIVERY_STORAGE_KEY);
    if (savedLocRaw) {
      try {
        const parsedLoc = JSON.parse(savedLocRaw);
        if (parsedLoc?.pincode && /^[1-9]\d{5}$/.test(String(parsedLoc.pincode))) {
          savedDelivery = {
            pincode: String(parsedLoc.pincode),
            city: String(parsedLoc.city || ""),
            state: String(parsedLoc.state || ""),
          };
          setDeliveryLocation(savedDelivery);
          setPincodeInput(savedDelivery.pincode);
          setPincodeResult("valid");
          setCheckoutPincodeStatus("valid");
        }
      } catch {}
    }

    if (savedUserData || savedDelivery || defaultAddr) {
      setCustomer((prev) => ({
        ...prev,
        name:
          defaultAddr?.receiverName ||
          (!isPlaceholderName(savedUserData?.name) ? savedUserData?.name : "") ||
          prev.name,
        phone:
          defaultAddr?.receiverPhone || savedUserData?.phone || prev.phone,
        address:
          defaultAddr?.address || savedUserData?.address || prev.address,
        city:
          defaultAddr?.city ||
          savedDelivery?.city ||
          savedUserData?.city ||
          prev.city,
        pincode:
          defaultAddr?.pincode ||
          savedDelivery?.pincode ||
          savedUserData?.pincode ||
          prev.pincode,
      }));
    }
  }, []);

  const toggleWishlist = (productId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const alreadySaved = safeWishlist.includes(productId);
    toggleWishlistStore(productId);
    showToast(
      alreadySaved ? "Removed from Saved Jewels" : "Saved to your Wishlist",
      "info"
    );
  };

  const fetchInitialData = async () => {
    setLoading(true);
    const { data: prodData } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });
    if (prodData) setProducts(prodData);

    const { data: coupData } = await supabase
      .from("coupons")
      .select("*")
      .eq("is_active", true)
      .order("id", { ascending: false });
    if (coupData) setAvailableCoupons(coupData);

    const { data: revData } = await supabase
      .from("reviews")
      .select("*")
      .order("id", { ascending: false });
    if (revData) setReviews(revData);

    const { data: banData } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("id", { ascending: false });

    if (banData && banData.length > 0) {
      setHeroBanners(banData);
    } else {
      setHeroBanners([
        {
          id: 1,
          title: "The Heirloom Gold Edit",
          subtitle:
            "Handcrafted 18K gold plated masterpieces on 316L surgical steel — 100% waterproof & anti-tarnish for everyday elegance.",
          tag: "FLAGSHIP COLLECTION",
          category_target: "All",
          image_url:
            "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1600&auto=format&fit=crop",
        },
      ]);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      const filtered = reviews.filter((r) => r.product_id === selectedProduct.id);
      setProductReviews(filtered);
      setActiveImageIndex(0);
    }
  }, [selectedProduct, reviews]);

  const fetchCustomerOrders = async (phone: string) => {
    setLoadingOrders(true);
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("phone", phone)
      .order("id", { ascending: false });
    if (data) setCustomerOrders(data);
    setLoadingOrders(false);
  };

  useEffect(() => {
    if (customerUser?.phone && isProfileModalOpen) {
      fetchCustomerOrders(customerUser.phone);
    }
  }, [customerUser, isProfileModalOpen]);

  const handleCustomerCancelOrder = async (orderId: any) => {
    if (!cancelReason.trim()) {
      showToast("Please provide a cancellation reason.", "error");
      return;
    }

    const { error } = await supabase
      .from("orders")
      .update({ status: "Cancelled", cancellation_reason: cancelReason.trim() })
      .eq("id", orderId);

    if (error) {
      showToast("Failed to cancel order: " + error.message, "error");
    } else {
      showToast("Order cancelled successfully.", "success");
      setCancelModalOrderId(null);
      setCancelReason("");
      if (customerUser?.phone) fetchCustomerOrders(customerUser.phone);
    }
  };

  const handleCustomerReturnOrder = async (orderId: any) => {
    if (!returnReason.trim()) {
      showToast("Please provide a return reason.", "error");
      return;
    }

    const { error } = await supabase
      .from("orders")
      .update({ status: "Return Requested", return_reason: returnReason.trim() })
      .eq("id", orderId);

    if (error) {
      showToast("Failed to request return: " + error.message, "error");
    } else {
      showToast(
        "Return request submitted. Our concierge will arrange doorstep pickup.",
        "success"
      );
      setReturnModalOrderId(null);
      setReturnReason("");
      if (customerUser?.phone) fetchCustomerOrders(customerUser.phone);
    }
  };

  const handleSendInstantOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");

    const cleanNumber = phoneNumber.replace(/\D/g, "");
    if (cleanNumber.length !== 10) {
      setOtpError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsSendingOtp(true);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);

    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanNumber, otp: code }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setOtpError(
          data.error || "SMS failed to deliver. Check Fast2SMS setup."
        );
      } else {
        setEnteredOtp("");
        setAuthStep("otp");
      }
    } catch (err: any) {
      setOtpError(err.message || "Failed to reach /api/send-otp endpoint");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const saveAddressesToPhone = (phone: string, list: SavedAddress[]) => {
    const normalized = normalizeSavedAddresses(list);
    setSavedAddresses(normalized);
    try {
      localStorage.setItem(
        getAddressesStorageKey(phone),
        JSON.stringify(normalized)
      );
    } catch {}
    return normalized;
  };

  const applyAddressToCheckoutForm = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    setIsAddingCheckoutAddress(false);
    setCustomer((prev) => ({
      ...prev,
      name: addr.receiverName || prev.name,
      phone: addr.receiverPhone || prev.phone,
      address: addr.address,
      city: addr.city,
      pincode: addr.pincode,
    }));
    if (/^[1-9]\d{5}$/.test(addr.pincode)) {
      void verifyAndSavePincode(addr.pincode, "checkout");
    }
  };

  const openAddressForm = (existing?: SavedAddress) => {
    setAddressFormError("");
    if (existing) {
      setEditingAddressId(existing.id);
      setAddressForm({
        label: existing.label,
        receiverName: existing.receiverName,
        receiverPhone: existing.receiverPhone,
        address: existing.address,
        city: existing.city,
        pincode: existing.pincode,
        isDefault: existing.isDefault,
      });
    } else {
      setEditingAddressId(null);
      setAddressForm({
        label: savedAddresses.length === 0 ? "Home" : "Office",
        receiverName: !isPlaceholderName(customerUser?.name)
          ? customerUser?.name || ""
          : "",
        receiverPhone: customerUser?.phone || "",
        address: "",
        city: deliveryLocation?.city || "",
        pincode: deliveryLocation?.pincode || "",
        isDefault: savedAddresses.length === 0,
      });
    }
    setIsAddressFormOpen(true);
  };

  const handleSaveAddressForm = (e: React.FormEvent) => {
    e.preventDefault();
    setAddressFormError("");
    if (!customerUser?.phone) return;

    const cleanRecPhone = addressForm.receiverPhone.replace(/\D/g, "");
    const cleanPin = addressForm.pincode.replace(/\D/g, "");

    if (!addressForm.receiverName.trim()) {
      setAddressFormError("Please enter the receiver's full name.");
      return;
    }
    if (cleanRecPhone.length !== 10) {
      setAddressFormError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!addressForm.address.trim()) {
      setAddressFormError("Please enter the full shipping address.");
      return;
    }
    if (!addressForm.city.trim()) {
      setAddressFormError("Please enter the city.");
      return;
    }
    if (!/^[1-9]\d{5}$/.test(cleanPin)) {
      setAddressFormError("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    const newItem: SavedAddress = {
      id: editingAddressId || `addr-${Date.now()}`,
      label: addressForm.label,
      receiverName: addressForm.receiverName.trim(),
      receiverPhone: cleanRecPhone,
      address: addressForm.address.trim(),
      city: addressForm.city.trim(),
      pincode: cleanPin,
      isDefault: addressForm.isDefault || savedAddresses.length === 0,
    };

    let updatedList: SavedAddress[];
    if (editingAddressId) {
      updatedList = savedAddresses.map((a) => {
        if (a.id === editingAddressId) return newItem;
        return newItem.isDefault ? { ...a, isDefault: false } : a;
      });
    } else {
      const base = newItem.isDefault
        ? savedAddresses.map((a) => ({ ...a, isDefault: false }))
        : savedAddresses;
      updatedList = [newItem, ...base];
    }

    const normalized = saveAddressesToPhone(customerUser.phone, updatedList);
    if (newItem.isDefault || !selectedAddressId) {
      setSelectedAddressId(newItem.id);
      setCustomer((prev) => ({
        ...prev,
        name: newItem.receiverName,
        phone: newItem.receiverPhone,
        address: newItem.address,
        city: newItem.city,
        pincode: newItem.pincode,
      }));
    }
    if (normalized.length > 0) {
      const def = normalized.find((a) => a.isDefault) || normalized[0];
      const updatedUser = {
        ...customerUser,
        address: def.address,
        city: def.city,
        pincode: def.pincode,
      };
      setCustomerUser(updatedUser);
      localStorage.setItem("trovella_customer", JSON.stringify(updatedUser));
      localStorage.setItem(
        getAccountStorageKey(customerUser.phone),
        JSON.stringify(updatedUser)
      );
    }

    setIsAddressFormOpen(false);
    setEditingAddressId(null);
    showToast(
      editingAddressId ? "Address updated!" : "New address saved!",
      "success"
    );
  };

  const handleSetDefaultAddress = (addrId: string) => {
    if (!customerUser?.phone) return;
    const updated = savedAddresses.map((a) => ({
      ...a,
      isDefault: a.id === addrId,
    }));
    const normalized = saveAddressesToPhone(customerUser.phone, updated);
    const chosen = normalized.find((a) => a.id === addrId);
    if (chosen) {
      setSelectedAddressId(chosen.id);
      setCustomer((prev) => ({
        ...prev,
        name: chosen.receiverName,
        phone: chosen.receiverPhone,
        address: chosen.address,
        city: chosen.city,
        pincode: chosen.pincode,
      }));
      const updatedUser = {
        ...customerUser,
        address: chosen.address,
        city: chosen.city,
        pincode: chosen.pincode,
      };
      setCustomerUser(updatedUser);
      localStorage.setItem("trovella_customer", JSON.stringify(updatedUser));
      localStorage.setItem(
        getAccountStorageKey(customerUser.phone),
        JSON.stringify(updatedUser)
      );
    }
    showToast("Default delivery address updated.", "success");
  };

  const handleDeleteAddress = (addrId: string) => {
    if (!customerUser?.phone) return;
    const remaining = savedAddresses.filter((a) => a.id !== addrId);
    const normalized = saveAddressesToPhone(customerUser.phone, remaining);
    if (selectedAddressId === addrId) {
      const nextDefault =
        normalized.find((a) => a.isDefault) || normalized[0] || null;
      setSelectedAddressId(nextDefault ? nextDefault.id : null);
    }
    showToast("Address removed.", "info");
  };

  const maybeSaveCheckoutAddressToBook = (targetUser: any) => {
    if (!targetUser?.phone) return;
    const cleanRecPhone = (customer.phone || targetUser.phone)
      .replace(/\D/g, "")
      .slice(0, 10);
    const cleanPin = customer.pincode.replace(/\D/g, "").slice(0, 6);
    if (
      !customer.name.trim() ||
      cleanRecPhone.length !== 10 ||
      !customer.address.trim() ||
      !customer.city.trim() ||
      !/^[1-9]\d{5}$/.test(cleanPin)
    ) {
      return;
    }

    const exists = savedAddresses.some(
      (a) =>
        a.address.trim().toLowerCase() === customer.address.trim().toLowerCase() &&
        a.pincode === cleanPin
    );
    if (exists) return;

    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: checkoutAddressLabel,
      receiverName: customer.name.trim(),
      receiverPhone: cleanRecPhone,
      address: customer.address.trim(),
      city: customer.city.trim(),
      pincode: cleanPin,
      isDefault: savedAddresses.length === 0,
    };
    const updated = saveAddressesToPhone(targetUser.phone, [
      newAddr,
      ...savedAddresses,
    ]);
    setSelectedAddressId(newAddr.id);
    setIsAddingCheckoutAddress(false);
    if (updated.length === 1) {
      const updatedProfile = {
        ...targetUser,
        address: newAddr.address,
        city: newAddr.city,
        pincode: newAddr.pincode,
      };
      setCustomerUser(updatedProfile);
      localStorage.setItem("trovella_customer", JSON.stringify(updatedProfile));
      localStorage.setItem(
        getAccountStorageKey(targetUser.phone),
        JSON.stringify(updatedProfile)
      );
    }
  };

  const openCheckoutModal = (
    loggedInProfile?: {
      name?: string;
      phone?: string;
      email?: string;
      address?: string;
      city?: string;
      pincode?: string;
    },
    overrideAddresses?: SavedAddress[]
  ) => {
    setCheckoutError("");
    const activeProfile = loggedInProfile || customerUser;
    const addrList = overrideAddresses ?? savedAddresses;
    const defaultAddr =
      addrList.find((a) => a.id === selectedAddressId) ||
      addrList.find((a) => a.isDefault) ||
      addrList[0] ||
      null;

    if (defaultAddr) {
      setSelectedAddressId(defaultAddr.id);
      setIsAddingCheckoutAddress(false);
      setCustomer((prev) => ({
        ...prev,
        name: defaultAddr.receiverName || activeProfile?.name || prev.name,
        phone: defaultAddr.receiverPhone || activeProfile?.phone || prev.phone,
        address: defaultAddr.address,
        city: defaultAddr.city,
        pincode: defaultAddr.pincode,
      }));
      if (/^[1-9]\d{5}$/.test(defaultAddr.pincode)) {
        void verifyAndSavePincode(defaultAddr.pincode, "checkout");
      }
    } else {
      setSelectedAddressId(null);
      setIsAddingCheckoutAddress(false);
      setCustomer((prev) => ({
        ...prev,
        name:
          prev.name ||
          (!isPlaceholderName(activeProfile?.name)
            ? activeProfile?.name || ""
            : ""),
        phone: activeProfile?.phone || prev.phone,
        address: prev.address || activeProfile?.address || "",
        city:
          deliveryLocation?.city || prev.city || activeProfile?.city || "",
        pincode:
          deliveryLocation?.pincode ||
          prev.pincode ||
          activeProfile?.pincode ||
          "",
      }));
      if (deliveryLocation) {
        setCheckoutPincodeStatus("valid");
      }
    }

    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");

    if (!enteredOtp || enteredOtp.trim() !== generatedOtp.trim()) {
      setOtpError("Invalid SMS verification code. Please check your messages.");
      return;
    }

    setIsVerifyingOtp(true);
    const cleanPhone = phoneNumber.replace(/\D/g, "");

    let storedAcct: any = null;
    try {
      const rawAcct = localStorage.getItem(getAccountStorageKey(cleanPhone));
      if (rawAcct) storedAcct = JSON.parse(rawAcct);
    } catch {}

    let loadedAddrs = readSavedAddressesFromStorage(cleanPhone, storedAcct);

    // Enrich returning customers from existing orders table if local profile/addresses are missing
    if (!storedAcct || isPlaceholderName(storedAcct.name) || loadedAddrs.length === 0) {
      try {
        const { data: pastOrders } = await supabase
          .from("orders")
          .select("customer_name,address,city,pincode")
          .eq("phone", cleanPhone)
          .order("id", { ascending: false })
          .limit(3);

        if (pastOrders && pastOrders.length > 0) {
          const validNamedOrder = pastOrders.find(
            (o) => !isPlaceholderName(o.customer_name)
          );
          if (validNamedOrder && (!storedAcct || isPlaceholderName(storedAcct.name))) {
            storedAcct = {
              ...(storedAcct || {}),
              phone: cleanPhone,
              name: validNamedOrder.customer_name,
              joinedAt: storedAcct?.joinedAt || new Date().toLocaleDateString(),
            };
          }
          if (loadedAddrs.length === 0) {
            const firstOrderWithAddr = pastOrders.find(
              (o) => o.address && o.city && o.pincode
            );
            if (firstOrderWithAddr) {
              loadedAddrs = saveAddressesToPhone(cleanPhone, [
                {
                  id: `addr-${Date.now()}`,
                  label: "Home",
                  receiverName: !isPlaceholderName(firstOrderWithAddr.customer_name)
                    ? firstOrderWithAddr.customer_name
                    : "",
                  receiverPhone: cleanPhone,
                  address: String(firstOrderWithAddr.address),
                  city: String(firstOrderWithAddr.city),
                  pincode: String(firstOrderWithAddr.pincode),
                  isDefault: true,
                },
              ]);
            }
          }
        }
      } catch {}
    }

    setSavedAddresses(loadedAddrs);
    setIsVerifyingOtp(false);

    if (!storedAcct || isPlaceholderName(storedAcct.name)) {
      setPendingAuthPhone(cleanPhone);
      setOnboardingName("");
      setOnboardingEmail(storedAcct?.email || "");
      setOnboardingError("");
      setEnteredOtp("");
      setAuthStep("onboarding");
      return;
    }

    const activeProfile = {
      ...storedAcct,
      phone: cleanPhone,
      name: storedAcct.name,
      email: storedAcct.email || "",
      joinedAt: storedAcct.joinedAt || new Date().toLocaleDateString(),
    };

    setCustomerUser(activeProfile);
    setProfileNameInput(activeProfile.name || "");
    setProfileEmail(activeProfile.email || "");
    localStorage.setItem("trovella_customer", JSON.stringify(activeProfile));
    localStorage.setItem(
      getAccountStorageKey(cleanPhone),
      JSON.stringify(activeProfile)
    );

    setIsAuthModalOpen(false);
    setAuthStep("phone");
    setEnteredOtp("");

    if (pendingCheckout) {
      setPendingCheckout(false);
      openCheckoutModal(activeProfile, loadedAddrs);
      showToast(`Welcome back, ${activeProfile.name}! Continuing to checkout.`, "success");
    } else {
      const defAddr =
        loadedAddrs.find((a) => a.isDefault) || loadedAddrs[0] || null;
      if (defAddr) setSelectedAddressId(defAddr.id);
      setCustomer((prev) => ({
        ...prev,
        phone: defAddr?.receiverPhone || cleanPhone,
        name: defAddr?.receiverName || activeProfile.name,
        address: defAddr?.address || prev.address,
        city: defAddr?.city || prev.city,
        pincode: defAddr?.pincode || prev.pincode,
      }));
      showToast(`Welcome back, ${activeProfile.name}!`, "success");
    }
  };

  const handleCompleteOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardingError("");

    const trimmedName = onboardingName.trim();
    const trimmedEmail = onboardingEmail.trim();

    if (trimmedName.length < 2 || isPlaceholderName(trimmedName)) {
      setOnboardingError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (trimmedEmail && !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setOnboardingError("Please enter a valid email address or leave it blank.");
      return;
    }

    const phone = pendingAuthPhone || phoneNumber.replace(/\D/g, "");
    const completedProfile = {
      phone,
      name: trimmedName,
      email: trimmedEmail,
      address: customer.address || "",
      city: customer.city || "",
      pincode: customer.pincode || "",
      joinedAt: new Date().toLocaleDateString(),
    };

    const existingAddrs = readSavedAddressesFromStorage(phone, completedProfile);
    setSavedAddresses(existingAddrs);
    setCustomerUser(completedProfile);
    setProfileNameInput(completedProfile.name);
    setProfileEmail(trimmedEmail);
    localStorage.setItem("trovella_customer", JSON.stringify(completedProfile));
    localStorage.setItem(
      getAccountStorageKey(phone),
      JSON.stringify(completedProfile)
    );

    setIsAuthModalOpen(false);
    setAuthStep("phone");
    setPendingAuthPhone("");
    setOnboardingName("");
    setOnboardingEmail("");

    if (pendingCheckout) {
      setPendingCheckout(false);
      openCheckoutModal(completedProfile, existingAddrs);
      showToast(
        `Welcome, ${completedProfile.name}! Continuing to checkout.`,
        "success"
      );
    } else {
      setCustomer((prev) => ({
        ...prev,
        phone,
        name: completedProfile.name,
      }));
      showToast(`Welcome to TROVELLA, ${completedProfile.name}!`, "success");
    }
  };

  const handleCustomerLogout = () => {
    localStorage.removeItem("trovella_customer");
    setCustomerUser(null);
    setSavedAddresses([]);
    setSelectedAddressId(null);
    setIsAddressFormOpen(false);
    setPendingCheckout(false);
    setIsCheckoutOpen(false);
    setIsProfileModalOpen(false);
    showToast("Signed out safely.", "info");
  };

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    if (showWishlistOnly) {
      result = result.filter((p) => safeWishlist.includes(p.id));
    }

    if (activeCategory !== "All") {
      result = result.filter(
        (p) => p.category?.toLowerCase() === activeCategory.toLowerCase()
      );
    }

    if (quickFilter === "Under ₹999") {
      result = result.filter((p) => Number(p.price) <= 999);
    } else if (quickFilter === "Bestsellers") {
      const best = result.filter((p) => {
        const meta = `${p.tag || ""} ${p.title || ""}`.toLowerCase();
        const hasReviews = reviews.some((r) => r.product_id === p.id);
        return (
          meta.includes("best") ||
          meta.includes("trend") ||
          meta.includes("signature") ||
          hasReviews
        );
      });
      result = best.length > 0 ? best : result.slice(0, 4);
    } else if (quickFilter === "Festive & Wedding") {
      const festive = result.filter((p) => {
        const meta = `${p.tag || ""} ${p.category || ""} ${p.title || ""} ${
          p.description || ""
        }`.toLowerCase();
        return (
          meta.includes("festive") ||
          meta.includes("wedding") ||
          meta.includes("royal") ||
          meta.includes("bridal") ||
          meta.includes("necklace") ||
          meta.includes("earring") ||
          Number(p.price) >= 900
        );
      });
      result = festive;
    } else if (quickFilter === "Daily Office") {
      const daily = result.filter((p) => {
        const meta = `${p.tag || ""} ${p.category || ""} ${p.title || ""} ${
          p.description || ""
        }`.toLowerCase();
        return (
          meta.includes("daily") ||
          meta.includes("office") ||
          meta.includes("minimal") ||
          meta.includes("ring") ||
          meta.includes("bracelet") ||
          meta.includes("anti-tarnish") ||
          meta.includes("waterproof")
        );
      });
      result = daily;
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.tag?.toLowerCase().includes(q)
      );
    }

    if (quickFilter === "New Arrivals" && sortBy === "featured") {
      result.sort((a, b) => Number(b.id) - Number(a.id));
    } else if (sortBy === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "newest") {
      result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    return result;
  }, [
    products,
    reviews,
    activeCategory,
    quickFilter,
    searchQuery,
    sortBy,
    showWishlistOnly,
    safeWishlist,
  ]);

  const shopTheLookItems = useMemo(() => {
    const inStock = products.filter(
      (p) => p.is_in_stock !== false && Number(p.stock ?? 10) > 0
    );
    return (inStock.length >= 2 ? inStock : products).slice(0, 3);
  }, [products]);

  const pairItWithItems = useMemo(() => {
    return products
      .filter(
        (p) =>
          p.is_in_stock !== false &&
          Number(p.stock ?? 10) > 0 &&
          !safeCart.some((c) => c.id === p.id)
      )
      .slice(0, 2);
  }, [products, safeCart]);

  const estimatedDeliveryWindow = useMemo(
    () => (hasMounted ? getEstimatedDeliveryWindow() : "3–4 Business Days"),
    [hasMounted]
  );

  const verifyAndSavePincode = async (
    rawPin: string,
    source: "quickview" | "checkout"
  ) => {
    const cleaned = rawPin.replace(/\D/g, "").slice(0, 6);
    if (!/^[1-9]\d{5}$/.test(cleaned)) {
      if (source === "quickview") {
        setPincodeResult("invalid");
        setPincodeErrorMsg("Please enter a valid 6-digit Indian pincode (e.g. 400001).");
      } else {
        setCheckoutPincodeStatus("invalid");
      }
      return;
    }

    if (source === "quickview") {
      setPincodeResult("loading");
      setPincodeErrorMsg("");
    } else {
      setCheckoutPincodeStatus("loading");
    }

    latestPinLookupRef.current = cleaned;
    let resolved: { city: string; state: string } | null = null;
    let explicitlyInvalid = false;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(`https://api.postalpincode.in/pincode/${cleaned}`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const entry = Array.isArray(data) ? data[0] : null;
        if (
          entry?.Status === "Success" &&
          Array.isArray(entry?.PostOffice) &&
          entry.PostOffice.length > 0
        ) {
          const po = entry.PostOffice[0];
          resolved = {
            city: String(po.District || po.Block || po.Name || "").trim(),
            state: String(po.State || "").trim(),
          };
        } else if (entry?.Status === "Error") {
          explicitlyInvalid = true;
        }
      }
    } catch {
      // Network/CORS/timeout fallback below
    }

    if (latestPinLookupRef.current !== cleaned) return;

    if (!resolved && !explicitlyInvalid) {
      resolved = getFallbackLocationForPincode(cleaned);
    }

    if (!resolved) {
      if (source === "quickview") {
        setPincodeResult("invalid");
        setPincodeErrorMsg("Could not service this pincode. Please check and try another Indian pincode.");
      } else {
        setCheckoutPincodeStatus("invalid");
      }
      return;
    }

    const savedObj = {
      pincode: cleaned,
      city: resolved.city,
      state: resolved.state,
    };

    setDeliveryLocation(savedObj);
    setPincodeInput(cleaned);
    setPincodeResult("valid");
    setCheckoutPincodeStatus("valid");
    setPincodeErrorMsg("");

    try {
      localStorage.setItem(DELIVERY_STORAGE_KEY, JSON.stringify(savedObj));
    } catch {}

    setCustomer((prev) => ({
      ...prev,
      pincode: cleaned,
      city: resolved.city || prev.city,
    }));
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyAndSavePincode(pincodeInput, "quickview");
  };

  const handleAddToCartAttempt = (product: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const res = addToCartStore(product);
    if (!res.ok) {
      showToast(res.message || "Unable to add item to bag.", "error");
      return;
    }
    showToast(`Added "${product.title}" to your bag`, "success");
    setIsCartOpen(true);
  };

  const updateQuantity = (id: number, delta: number) => {
    const targetProd = products.find((p) => p.id === id);
    const maxStock = Number(targetProd?.stock ?? 10);
    const res = updateQuantityStore(id, delta, maxStock);
    if (!res.ok && res.message) {
      showToast(res.message, "error");
    }
  };

  const removeFromCart = (id: number) => {
    removeFromCartStore(id);
    showToast("Item removed from bag.", "info");
  };

  const handleShareToWhatsApp = (prod: any) => {
    const text = `Hey! Look at this gorgeous ${prod.title} from TROVELLA ✨%0A• Price: ₹${prod.price}%0A• 18K Gold Plated & Lifetime Anti-Tarnish%0A%0ACheck it out here: ${window.location.origin}`;
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    showToast("Product link copied to clipboard", "success");
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleNativeShare = async (prod: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `TROVELLA - ${prod.title}`,
          text: `Check out ${prod.title} on TROVELLA! 18K Gold Plated Everyday Fine Jewellery.`,
          url: window.location.href,
        });
      } catch {}
    } else {
      handleCopyLink();
    }
  };

  const handleReviewPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (reviewPhotos.length >= 3) {
      showToast("You can attach up to 3 photos per review.", "error");
      return;
    }

    setUploadingReviewPhoto(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `review-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}.${fileExt}`;
      const filePath = `reviews/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      setReviewPhotos((prev) => [...prev, publicUrlData.publicUrl]);
    } catch (err: any) {
      showToast("Failed to upload review image: " + err.message, "error");
    } finally {
      setUploadingReviewPhoto(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerUser) {
      setPendingCheckout(false);
      setIsAuthModalOpen(true);
      return;
    }
    if (!selectedProduct) return;
    const reviewer =
      newReviewerName.trim() || customerUser?.name || "Verified Buyer";
    if (!newReviewComment.trim()) {
      showToast("Please write your review feedback.", "error");
      return;
    }

    setSubmittingReview(true);
    const { data, error } = await supabase
      .from("reviews")
      .insert([
        {
          product_id: selectedProduct.id,
          customer_name: reviewer,
          rating: newRating,
          comment: newReviewComment.trim(),
          image_urls: reviewPhotos,
          is_verified_purchase: true,
        },
      ])
      .select();

    setSubmittingReview(false);

    if (error) {
      showToast("Failed to post review: " + error.message, "error");
    } else if (data) {
      setReviews((prev) => [data[0], ...prev]);
      setNewReviewComment("");
      setNewReviewerName("");
      setReviewPhotos([]);
      showToast("Thank you! Your verified review is now live.", "success");
    }
  };

  const handleLikeReview = async (reviewId: number, currentLikes: number) => {
    const { error } = await supabase
      .from("reviews")
      .update({ helpful_count: (currentLikes || 0) + 1 })
      .eq("id", reviewId);

    if (!error) {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, helpful_count: (r.helpful_count || 0) + 1 }
            : r
        )
      );
    }
  };

  const rawSubtotal = safeCart.reduce(
    (acc, item) => acc + Number(item.price) * Number(item.quantity),
    0
  );

  const getMinOrderVal = (c: any) =>
    Number(
      c.min_order_amount ?? c.min_order_value ?? c.min_order ?? c.min_value ?? 0
    );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    const minReq = getMinOrderVal(appliedCoupon);
    if (rawSubtotal < minReq) return 0;

    const isPercent =
      appliedCoupon.discount_type === "percentage" ||
      appliedCoupon.discount_percent ||
      appliedCoupon.discount_type === "percent";
    const discVal = Number(
      appliedCoupon.discount_value ??
        appliedCoupon.discount_percent ??
        appliedCoupon.discount_amount ??
        appliedCoupon.discount ??
        0
    );

    if (isPercent) {
      return Math.round((rawSubtotal * discVal) / 100);
    } else {
      return Math.min(discVal, rawSubtotal);
    }
  }, [appliedCoupon, rawSubtotal]);

  const finalPayableAmount = Math.max(0, rawSubtotal - discountAmount);

  const applyCouponObject = (couponObj: any) => {
    setCouponError("");
    const minReq = getMinOrderVal(couponObj);
    if (rawSubtotal < minReq) {
      setCouponError(
        `Add items worth ${formatPrice(
          minReq - rawSubtotal,
          safeCurrency
        )} more to use code ${couponObj.code} (Min bag ${formatPrice(
          minReq,
          safeCurrency
        )}).`
      );
      return;
    }
    setAppliedCoupon(couponObj);
    setCouponInput("");
    showToast(`Coupon ${couponObj.code} applied!`, "success");
  };

  const handleApplyCouponFromInput = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    const codeToSearch = couponInput.trim().toUpperCase();
    if (!codeToSearch) return;

    setCouponLoading(true);
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", codeToSearch)
      .eq("is_active", true)
      .single();

    setCouponLoading(false);

    if (error || !data) {
      setCouponError("Invalid or expired coupon code.");
      return;
    }

    applyCouponObject(data);
  };

  const sendWhatsAppNotification = (orderData: any) => {
    const itemsList = orderData.items
      .map(
        (i: any) => `• ${i.title} (x${i.quantity}) - ₹${i.price * i.quantity}`
      )
      .join("%0A");
    const couponLine = orderData.coupon_applied
      ? `%0A*Coupon Applied:* ${orderData.coupon_applied} (-₹${orderData.discount_amount})`
      : "";
    const msg = `*✨ NEW ORDER RECEIVED - TROVELLA ✨*%0A%0A*Customer:* ${orderData.customer_name}%0A*Phone:* ${orderData.phone}%0A*Address:* ${orderData.address}, ${orderData.city} - ${orderData.pincode}%0A%0A*Items Ordered:*%0A${itemsList}${couponLine}%0A%0A*Final Amount Paid:* ₹${orderData.total_amount}%0A*Payment Mode:* ${orderData.payment_method}%0A%0A_Please confirm dispatch timeline._`;
    window.open(`https://wa.me/918707238011?text=${msg}`, "_blank");
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError("");

    if (!customerUser) {
      setCheckoutError("Please login to place your order.");
      setIsCheckoutOpen(false);
      setPendingCheckout(true);
      setOtpError("");
      setIsAuthModalOpen(true);
      showToast("Please login to continue to checkout.", "info");
      return;
    }

    const effectivePhone = (customerUser?.phone || customer.phone || "").replace(
      /\D/g,
      ""
    );

    if (
      !customer.name.trim() ||
      effectivePhone.length !== 10 ||
      !customer.address.trim() ||
      !customer.pincode.trim()
    ) {
      setCheckoutError(
        "Please fill all delivery details and a valid 10-digit mobile number."
      );
      return;
    }

    if (cart.length === 0) {
      setCheckoutError("Your shopping bag is empty.");
      return;
    }

    setIsProcessingPayment(true);

    try {
      const quoteRes = await fetch("/api/orders/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({ id: i.id, quantity: i.quantity })),
          couponCode: appliedCoupon ? appliedCoupon.code : null,
        }),
      });

      const quoteData = await quoteRes.json();

      if (!quoteRes.ok || quoteData.error) {
        setCheckoutError(quoteData.error || "Unable to verify order total.");
        setIsProcessingPayment(false);
        return;
      }

      const verifiedPayableAmount = Number(quoteData.total_amount);
      const verifiedItems = quoteData.items;
      const verifiedCoupon = quoteData.coupon_applied || null;
      const verifiedDiscount = Number(quoteData.discount_amount) || 0;

      const orderPayload = {
        customer_name: customer.name.trim(),
        phone: effectivePhone,
        address: customer.address.trim(),
        city: customer.city.trim(),
        pincode: customer.pincode.trim(),
        payment_method:
          customer.paymentMethod === "online"
            ? "Prepaid (Online)"
            : "Cash on Delivery",
        total_amount: verifiedPayableAmount,
        coupon_applied: verifiedCoupon,
        discount_amount: verifiedDiscount,
        items: verifiedItems,
        status: "Order Placed",
      };

      const deductStockInDatabase = async () => {
        for (const item of verifiedItems) {
          const prodInDb = products.find((p) => String(p.id) === String(item.id));
          if (prodInDb) {
            const newStock = Math.max(
              0,
              Number(prodInDb.stock ?? 10) - Number(item.quantity)
            );
            const isStillInStock = newStock > 0;

            await supabase
              .from("products")
              .update({
                stock: newStock,
                in_stock: isStillInStock,
                is_in_stock: isStillInStock,
              })
              .eq("id", prodInDb.id);
          }
        }
      };

      if (customer.paymentMethod === "online") {
        const res = await fetch("/api/razorpay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: verifiedPayableAmount }),
        });
        const orderData = await res.json();

        if (!res.ok || orderData.error) {
          setCheckoutError(
            "Payment gateway error: " + (orderData.error || "Failed")
          );
          setIsProcessingPayment(false);
          return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: "INR",
          name: "TROVELLA",
          description: "Everyday Fine Jewellery",
          order_id: orderData.id,
          prefill: {
            name: customer.name,
            contact: effectivePhone,
          },
          theme: { color: "#6E1630" },
          handler: async function (response: any) {
            try {
              const verifyRes = await fetch("/api/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });

              const verifyData = await verifyRes.json();

              if (!verifyRes.ok || !verifyData.verified) {
                setCheckoutError(
                  "Payment verification failed. Please contact support."
                );
                setIsProcessingPayment(false);
                return;
              }

              const { error } = await supabase
                .from("orders")
                .insert([orderPayload]);
              if (error) {
                setCheckoutError(
                  "Order saving failed after payment: " + error.message
                );
                setIsProcessingPayment(false);
                return;
              }

              await deductStockInDatabase();
              if ((isAddingCheckoutAddress || savedAddresses.length === 0) && saveNewAddressToBook) {
                maybeSaveCheckoutAddressToBook(customerUser);
              }
              setLastPlacedOrder(orderPayload);
              setOrderPlaced(true);
              clearCartStore();
              setAppliedCoupon(null);
              fetchInitialData();
              if (customerUser?.phone) fetchCustomerOrders(customerUser.phone);
            } catch (err: any) {
              setCheckoutError(
                "Error verifying payment: " + (err?.message || "Unknown error")
              );
            } finally {
              setIsProcessingPayment(false);
            }
          },
          modal: {
            ondismiss: function () {
              setIsProcessingPayment(false);
            },
          },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
      } else {
        const { error } = await supabase.from("orders").insert([orderPayload]);

        if (error) {
          setCheckoutError("Order placing failed: " + error.message);
        } else {
          await deductStockInDatabase();
          if ((isAddingCheckoutAddress || savedAddresses.length === 0) && saveNewAddressToBook) {
            maybeSaveCheckoutAddressToBook(customerUser);
          }
          setLastPlacedOrder(orderPayload);
          setOrderPlaced(true);
          clearCartStore();
          setAppliedCoupon(null);
          fetchInitialData();
          if (customerUser?.phone) fetchCustomerOrders(customerUser.phone);
        }
        setIsProcessingPayment(false);
      }
    } catch (err: any) {
      setCheckoutError(
        "Order processing failed: " + (err?.message || "Network error")
      );
      setIsProcessingPayment(false);
    }
  };

  const reviewStats = useMemo(() => {
    if (productReviews.length === 0)
      return { avg: "0.0", count: 0, breakdown: [0, 0, 0, 0, 0] };
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = (sum / productReviews.length).toFixed(1);
    const breakdown = [0, 0, 0, 0, 0];
    productReviews.forEach((r) => {
      if (r.rating >= 1 && r.rating <= 5) {
        breakdown[5 - r.rating]++;
      }
    });
    return { avg, count: productReviews.length, breakdown };
  }, [productReviews]);

  const allCustomerPhotos = useMemo(() => {
    const photos: string[] = [];
    productReviews.forEach((r) => {
      if (r.image_urls && Array.isArray(r.image_urls)) {
        photos.push(...r.image_urls);
      }
    });
    return photos;
  }, [productReviews]);

  const trackingStages = [
    { label: "Placed", match: "Order Placed" },
    { label: "Packed", match: "Packed & Ready" },
    { label: "In Transit", match: "Shipped / In Transit" },
    { label: "Out for Delivery", match: "Out for Delivery" },
    { label: "Delivered", match: "Delivered" },
  ];

  const getStageIndex = (status: string) => {
    const idx = trackingStages.findIndex((s) => s.match === status);
    return idx === -1 ? 0 : idx;
  };

  const categories = ["All", "Bracelets", "Rings", "Necklaces", "Earrings"];

  const categoryShowcaseItems = useMemo(() => {
    return CURATED_CATEGORY_SHOWCASE.map((fallback, idx) => {
      const b = heroBanners[idx];
      if (!b) return fallback;
      return {
        id: b.id || fallback.id,
        title: b.title || fallback.title,
        subtitle: b.tag || fallback.subtitle,
        category_target: b.category_target || fallback.category_target,
        image_url: b.image_url || fallback.image_url,
      };
    });
  }, [heroBanners]);

  const totalCartItems = safeCart.reduce((t, i) => t + i.quantity, 0);

  const selectCategoryAndScroll = (cat: string) => {
    setShowWishlistOnly(false);
    setActiveCategory(cat);
    const el = document.getElementById("catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FAF7F2] text-[#1C1815] font-sans antialiased">
      {/* Floating Luxury Toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 z-[70] max-w-[92vw] sm:max-w-sm animate-fadeIn pointer-events-auto"
        >
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-md text-xs font-semibold ${
              toast.type === "error"
                ? "bg-[#6E1630] text-white border-[#8E2444]"
                : toast.type === "success"
                ? "bg-[#1C1815] text-[#FAF7F2] border-[#C69C53]/50"
                : "bg-white text-[#1C1815] border-[#E7DFD1]"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-[#FCD34D] shrink-0" />
            ) : toast.type === "success" ? (
              <CheckCircle className="w-4 h-4 text-[#C69C53] shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#6E1630] shrink-0" />
            )}
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Announcement Ribbon */}
      <aside className="w-full bg-[#1C1815] text-[#E7D6B7] text-[10px] sm:text-xs py-2.5 px-3 text-center font-medium tracking-[0.06em] sm:tracking-[0.2em] flex justify-center items-center gap-2 border-b border-[#342C26]">
        <Sparkles className="w-3.5 h-3.5 text-[#C69C53] shrink-0 hidden sm:block" />
        <span className="leading-snug">
          Code{" "}
          <strong className="text-white font-bold underline underline-offset-4 decoration-[#C69C53]">
            FIRST10
          </strong>{" "}
          for 10% OFF <span className="hidden sm:inline">• 18K Gold Plated</span> • Free Insured Delivery
        </span>
      </aside>

      {/* Flagship Sticky Header */}
      <header className="sticky top-0 z-40 w-full bg-[#FAF7F2]/95 backdrop-blur-xl border-b border-[#E7DFD1] shadow-[0_4px_24px_rgba(28,24,21,0.04)]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Brand Wordmark */}
          <Link
            href="/"
            onClick={() => {
              setActiveCategory("All");
              setQuickFilter("All");
              setShowWishlistOnly(false);
              setSearchQuery("");
            }}
            className="flex flex-col shrink-0 group min-w-0"
          >
            <span className="font-serif text-[17px] sm:text-2xl lg:text-[26px] tracking-[0.14em] sm:tracking-[0.26em] font-bold uppercase text-[#1C1815] leading-none">
              TROVELLA<span className="text-[#6E1630]">.</span>
            </span>
            <span className="hidden sm:block text-[9px] tracking-[0.28em] uppercase text-[#8C6D46] font-semibold mt-1">
              Everyday Fine Jewellery
            </span>
          </Link>

          {/* Desktop Category Navigation */}
          <nav
            aria-label="Primary categories"
            className="hidden xl:flex items-center gap-6 text-[11px] uppercase tracking-[0.18em] font-bold text-[#5A5149]"
          >
            {categories.map((cat) => {
              const isActive = !showWishlistOnly && activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategoryAndScroll(cat)}
                  className={`min-h-[44px] flex items-center hover:text-[#6E1630] transition duration-200 cursor-pointer relative group ${
                    isActive ? "text-[#6E1630]" : "text-[#5A5149]"
                  }`}
                >
                  {cat === "All" ? "All Jewels" : cat}
                  <span
                    className={`absolute bottom-2 left-0 w-full h-[2px] bg-[#6E1630] transition-transform duration-300 origin-left ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Desktop Myntra-Style Inline Search */}
          <div className="hidden lg:flex items-center flex-1 max-w-xs relative">
            <Search className="w-4 h-4 absolute left-3.5 text-[#8C8177] pointer-events-none" />
            <input
              type="text"
              placeholder="Search necklaces, rings, 18k gold..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const el = document.getElementById("catalog-section");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="w-full h-11 bg-[#F3EDE2]/80 hover:bg-[#F3EDE2] focus:bg-white border border-[#E2D8C8] focus:border-[#B88A44] rounded-full pl-10 pr-9 text-xs font-medium text-[#1C1815] placeholder:text-[#8C8177] focus:outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-[#6B625A] hover:text-[#1C1815] hover:bg-[#E7DFD1]/60 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Utility Actions (44x44px+ Mobile Tap Targets) */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Multi-Currency Switcher (Vertically Centered + 44px Hit Target) */}
            <div className="relative flex items-center justify-center bg-white border border-[#E2D8C8] hover:border-[#B88A44] focus-within:border-[#6E1630] focus-within:ring-2 focus-within:ring-[#6E1630]/20 px-2.5 sm:px-3 h-11 min-w-[58px] sm:min-w-[78px] rounded-full text-xs font-bold text-[#1C1815] shadow-xs transition">
              <div className="pointer-events-none flex items-center justify-center gap-1 sm:gap-1.5 leading-none">
                <Globe className="w-3.5 h-3.5 text-[#8C6D46] shrink-0 hidden sm:block" />
                <span className="text-[11px] sm:text-xs font-bold tracking-tight text-[#1C1815] leading-none">
                  {safeCurrency}
                </span>
                <ChevronDown className="w-3 h-3 text-[#6B625A] shrink-0" />
              </div>
              <select
                aria-label="Select Currency"
                value={safeCurrency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              >
                {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code} className="bg-white text-[#1C1815]">
                    {code}
                  </option>
                ))}
              </select>
            </div>

            {/* Wishlist Quick Filter */}
            <button
              type="button"
              aria-label="Saved Wishlist"
              onClick={() => {
                setShowWishlistOnly((prev) => !prev);
                const el = document.getElementById("catalog-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className={`relative w-11 h-11 rounded-full border flex items-center justify-center transition cursor-pointer ${
                showWishlistOnly
                  ? "bg-[#6E1630] text-white border-[#6E1630] shadow-md"
                  : "bg-white text-[#1C1815] border-[#E2D8C8] hover:border-[#6E1630]"
              }`}
              title="Saved Wishlist"
            >
              <Heart
                className={`w-4 h-4 ${
                  showWishlistOnly ? "fill-white text-white" : "text-[#6E1630]"
                }`}
              />
              {safeWishlist.length > 0 && (
                <span
                  className={`absolute -top-0.5 -right-0.5 text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-bold shadow-sm ${
                    showWishlistOnly
                      ? "bg-[#C69C53] text-[#1C1815]"
                      : "bg-[#6E1630] text-white"
                  }`}
                >
                  {safeWishlist.length}
                </span>
              )}
            </button>

            {/* Account / Login */}
            {customerUser ? (
              <button
                type="button"
                aria-label="Open customer profile"
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center justify-center gap-2 text-xs font-bold bg-white border border-[#E2D8C8] hover:border-[#B88A44] text-[#1C1815] min-w-[44px] px-2 sm:px-3.5 h-11 rounded-full transition cursor-pointer shadow-xs"
              >
                <div className="w-6 h-6 rounded-full bg-[#6E1630] text-white flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span className="max-w-[78px] truncate hidden md:inline">
                  {customerUser.name || customerUser.phone}
                </span>
              </button>
            ) : (
              <button
                type="button"
                aria-label="Sign in"
                onClick={() => {
                  setPendingCheckout(false);
                  setOtpError("");
                  setIsAuthModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-bold tracking-wider uppercase bg-[#1C1815] hover:bg-[#6E1630] text-[#FAF7F2] min-w-[44px] px-2.5 sm:px-4 h-11 rounded-full transition cursor-pointer shadow-xs"
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Login</span>
              </button>
            )}

            {/* Shopping Bag Button */}
            <button
              type="button"
              aria-label="Open shopping bag"
              onClick={() => setIsCartOpen(true)}
              className="relative w-11 h-11 sm:w-auto sm:px-4 bg-[#6E1630] hover:bg-[#541024] text-white rounded-full flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-[#E7D6B7] shrink-0" />
              <span className="hidden sm:inline text-xs font-bold tracking-wider uppercase">
                Bag
              </span>
              {totalCartItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 sm:static bg-[#C69C53] text-[#1C1815] text-[10px] min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-5 px-1 rounded-full flex items-center justify-center font-extrabold">
                  {totalCartItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Thumb-Friendly Category Story Strip */}
        <div className="xl:hidden border-t border-[#EFE8DC] bg-[#FAF7F2]/90">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
            {categories.map((cat) => {
              const isActive = !showWishlistOnly && activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategoryAndScroll(cat)}
                  className={`min-h-[44px] px-4 rounded-full text-[11px] font-bold uppercase tracking-wider shrink-0 transition cursor-pointer border ${
                    isActive
                      ? "bg-[#6E1630] text-white border-[#6E1630] shadow-xs"
                      : "bg-white text-[#4A423B] border-[#E7DFD1] hover:border-[#B88A44]"
                  }`}
                >
                  {cat === "All" ? "All Jewels" : cat}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setShowWishlistOnly((prev) => !prev);
                const el = document.getElementById("catalog-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className={`min-h-[44px] px-4 rounded-full text-[11px] font-bold uppercase tracking-wider shrink-0 transition cursor-pointer border flex items-center gap-1.5 ${
                showWishlistOnly
                  ? "bg-[#6E1630] text-white border-[#6E1630]"
                  : "bg-white text-[#6E1630] border-[#E7DFD1]"
              }`}
            >
              <Heart className={`w-3 h-3 ${showWishlistOnly ? "fill-white" : ""}`} />
              Saved ({safeWishlist.length})
            </button>
          </div>
        </div>
      </header>

      {/* FLAGSHIP EDITORIAL HERO CAROUSEL */}
      <section className="relative w-full min-h-[460px] sm:min-h-[540px] lg:min-h-[600px] overflow-hidden bg-[#1D1613] group">
        {heroBanners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-all duration-700 ease-out flex items-center ${
              index === currentSlide
                ? "opacity-100 scale-100 z-10"
                : "opacity-0 scale-105 pointer-events-none z-0"
            }`}
          >
            <div className="absolute inset-0 z-0">
              <img
                src={
                  banner.image_url ||
                  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1600&auto=format&fit=crop"
                }
                alt={banner.title || "TROVELLA Fine Jewellery"}
                className="w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-[1.03]"
              />
              {/* Editorial luxury warm-espresso gradient scrim */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#16100D]/92 via-[#16100D]/72 to-[#16100D]/25 sm:via-[#16100D]/60" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16100D]/80 via-transparent to-[#16100D]/20" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10 lg:px-12 w-full py-12">
              <div className="max-w-xl space-y-5">
                <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-[0.28em] font-bold text-[#E7D6B7] bg-[#1C1815]/70 backdrop-blur-md px-4 py-2 rounded-full border border-[#C69C53]/40">
                  <Sparkles className="w-3.5 h-3.5 text-[#C69C53]" />
                  <span>{banner.tag || "FESTIVE SPECIAL"}</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#FAF7F2] tracking-tight leading-[1.1]">
                  {banner.title || "The Heirloom Gold Edit"}
                </h1>

                <p className="text-sm sm:text-base text-[#E6DDD1] font-normal leading-relaxed max-w-lg">
                  {banner.subtitle ||
                    "Handcrafted 18K gold plated masterpieces designed for effortless everyday luxury."}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      selectCategoryAndScroll(banner.category_target || "All")
                    }
                    className="min-h-[48px] bg-[#FAF7F2] text-[#1C1815] hover:bg-[#C69C53] hover:text-[#1C1815] transition-all duration-300 text-xs sm:text-sm font-extrabold uppercase tracking-[0.2em] px-7 sm:px-9 rounded-full shadow-xl cursor-pointer inline-flex items-center gap-2.5"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("newest");
                      selectCategoryAndScroll("All");
                    }}
                    className="min-h-[48px] bg-white/10 hover:bg-white/20 backdrop-blur-md text-[#FAF7F2] border border-white/25 transition text-xs font-bold uppercase tracking-[0.18em] px-6 rounded-full cursor-pointer"
                  >
                    New Arrivals
                  </button>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-[#D8CFC4]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C69C53]" />
                    Anti-Tarnish Warranty
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-[#C69C53]" />
                    100% Waterproof
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-[#C69C53]" />
                    Signature Gift Box
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {heroBanners.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous banner"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide((prev) =>
                  prev === 0 ? heroBanners.length - 1 : prev - 1
                );
              }}
              className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#1C1815]/60 backdrop-blur-md text-white border border-white/25 items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer hover:bg-[#FAF7F2] hover:text-[#1C1815]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              aria-label="Next banner"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide((prev) => (prev + 1) % heroBanners.length);
              }}
              className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#1C1815]/60 backdrop-blur-md text-white border border-white/25 items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer hover:bg-[#FAF7F2] hover:text-[#1C1815]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1">
              {heroBanners.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlide(idx);
                  }}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentSlide
                        ? "w-8 bg-[#C69C53]"
                        : "w-2.5 bg-white/45 hover:bg-white/80"
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {/* LUXURY CRAFT MARQUEE STRIP */}
      <section
        aria-label="TROVELLA craft promises"
        className="w-full overflow-hidden bg-gradient-to-r from-[#541024] via-[#6E1630] to-[#3B1C17] border-y border-[#C69C53]/30 py-3"
      >
        <div className="animate-marquee flex items-center">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="flex items-center shrink-0"
            >
              {MARQUEE_PROMISES.map((promise, idx) => (
                <div
                  key={`${dupIdx}-${idx}`}
                  className="flex items-center gap-5 px-5 sm:px-7 whitespace-nowrap"
                >
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#FAF7F2]">
                    {promise}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#E7D6B7] shrink-0" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* THE TROVELLA PROMISE (TANISHQ-INSPIRED TRUST BAR) */}
      <section className="bg-white border-b border-[#E7DFD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#FAF7F2] border border-[#EDE5D8]">
            <div className="w-10 h-10 rounded-xl bg-[#6E1630]/8 border border-[#6E1630]/15 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5 text-[#6E1630]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#1C1815]">
                100% Waterproof
              </h3>
              <p className="text-[11px] text-[#6B625A] mt-0.5">
                Shower, gym &amp; perfume safe
              </p>
            </div>
          </div>

          <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#FAF7F2] border border-[#EDE5D8]">
            <div className="w-10 h-10 rounded-xl bg-[#6E1630]/8 border border-[#6E1630]/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#6E1630]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#1C1815]">
                Lifetime Anti-Tarnish
              </h3>
              <p className="text-[11px] text-[#6B625A] mt-0.5">
                18K gold-plated 316L steel fashion jewellery
              </p>
            </div>
          </div>

          <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#FAF7F2] border border-[#EDE5D8]">
            <div className="w-10 h-10 rounded-xl bg-[#6E1630]/8 border border-[#6E1630]/15 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-[#6E1630]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#1C1815]">
                24-Hour Dispatch
              </h3>
              <p className="text-[11px] text-[#6B625A] mt-0.5">
                Insured express shipping
              </p>
            </div>
          </div>

          <div className="flex items-start sm:items-center gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#FAF7F2] border border-[#EDE5D8]">
            <div className="w-10 h-10 rounded-xl bg-[#6E1630]/8 border border-[#6E1630]/15 flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5 text-[#6E1630]" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#1C1815]">
                7-Day Easy Exchange
              </h3>
              <p className="text-[11px] text-[#6B625A] mt-0.5">
                Hassle-free door pickup
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY EDITORIAL GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-9">
          <div>
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#8C6D46]">
              CURATED FOR EVERY OCCASION
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#1C1815] mt-1">
              Shop By Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => selectCategoryAndScroll("All")}
            className="min-h-[44px] self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#6E1630] hover:text-[#1C1815] transition cursor-pointer"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {categoryShowcaseItems.map((catItem, idx) => (
            <button
              key={catItem.id || idx}
              type="button"
              onClick={() => selectCategoryAndScroll(catItem.category_target)}
              className="relative aspect-[4/5] rounded-2xl sm:rounded-3xl overflow-hidden group cursor-pointer border border-[#E7DFD1] shadow-sm hover:shadow-xl transition-all duration-500 text-left bg-[#1C1815]"
            >
              <img
                src={catItem.image_url}
                alt={catItem.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16100D]/90 via-[#16100D]/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold text-[#E7D6B7] uppercase tracking-[0.2em] block truncate">
                    {catItem.subtitle}
                  </span>
                  <h3 className="font-serif text-base sm:text-xl font-bold text-white mt-0.5 leading-snug">
                    {catItem.title}
                  </h3>
                </div>
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white group-hover:bg-[#C69C53] group-hover:text-[#1C1815] group-hover:border-[#C69C53] transition shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* EDITORIAL "SHOP THE LOOK" SPLIT SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="rounded-3xl border border-[#E7DFD1] bg-white overflow-hidden shadow-[0_12px_36px_rgba(28,24,21,0.05)] grid grid-cols-1 lg:grid-cols-12">
          {/* Left Editorial Visual */}
          <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[440px] lg:min-h-[540px] bg-[#1D1613] overflow-hidden group">
            <img
              src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=1200&auto=format&fit=crop"
              alt="The Royal Layered Edit — TROVELLA Editorial Styling"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 opacity-90"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallbackApplied) {
                  img.dataset.fallbackApplied = "1";
                  img.src = FALLBACK_JEWEL_IMAGE;
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#16100D]/90 via-[#16100D]/30 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-8 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#E7D6B7] bg-[#1C1815]/75 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-[#C69C53]/40">
                <Gem className="w-3.5 h-3.5 text-[#C69C53]" />
                SHOP THE LOOK
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#FAF7F2] leading-tight">
                The Royal Layered Edit
              </h2>
              <p className="text-xs sm:text-sm text-[#E6DDD1] max-w-md leading-relaxed">
                Curated 18K PVD gold silhouettes designed to pair effortlessly
                from desk hours to festive candlelight.
              </p>
            </div>
          </div>

          {/* Right Curated Matching Pieces */}
          <div className="lg:col-span-6 p-5 sm:p-7 lg:p-8 bg-[#FAF7F2]/60 flex flex-col gap-4">
            <div className="flex items-end justify-between gap-3 border-b border-[#E7DFD1] pb-3.5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8C6D46]">
                  STYLIST&apos;S PAIRING
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1C1815] mt-0.5">
                  Complete This Ensemble
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-[#6E1630] bg-[#6E1630]/8 px-3 py-1 rounded-full border border-[#6E1630]/15 shrink-0">
                {shopTheLookItems.length} Featured Pieces
              </span>
            </div>

            <div className="space-y-3 flex-1 flex flex-col justify-start">
              {loading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 rounded-2xl border border-[#E7DFD1] luxury-shimmer"
                  />
                ))
              ) : shopTheLookItems.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#6B625A] bg-white rounded-2xl border border-[#E7DFD1]">
                  Curated pairings will appear here once catalog pieces load.
                </div>
              ) : (
                shopTheLookItems.map((item) => {
                  const itemImg = item.image_url || item.image || FALLBACK_JEWEL_IMAGE;
                  const itemInStock =
                    item.is_in_stock !== false && Number(item.stock ?? 10) > 0;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-3 sm:p-3.5 rounded-2xl bg-white border border-[#E7DFD1] hover:border-[#C69C53] hover:shadow-md transition-all"
                    >
                      <div
                        onClick={() => setSelectedProduct(item)}
                        className="flex items-center gap-3.5 min-w-0 cursor-pointer flex-1"
                      >
                        <img
                          src={itemImg}
                          alt={item.title}
                          className="w-16 h-20 rounded-xl object-cover bg-[#F3EDE2] border border-[#EFE8DC] shrink-0"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallbackApplied) {
                              img.dataset.fallbackApplied = "1";
                              img.src = FALLBACK_JEWEL_IMAGE;
                            }
                          }}
                        />
                        <div className="min-w-0 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8C6D46] block truncate">
                            {item.category || "Fine Jewellery"}
                          </span>
                          <h4 className="font-semibold text-sm text-[#1C1815] truncate">
                            {item.title}
                          </h4>
                          <div className="flex items-baseline gap-2">
                            <span className="font-serif font-bold text-sm text-[#6E1630]">
                              {formatPrice(item.price, safeCurrency)}
                            </span>
                            {item.mrp && Number(item.mrp) > Number(item.price) && (
                              <span className="text-[11px] text-[#8D837A] line-through">
                                {formatPrice(item.mrp, safeCurrency)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(item)}
                          className="min-h-[44px] px-3.5 rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#1C1815] text-[11px] font-bold uppercase tracking-wider cursor-pointer transition flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#8C6D46]" />
                          <span>Quick View</span>
                        </button>
                        {itemInStock ? (
                          <button
                            type="button"
                            onClick={(e) => handleAddToCartAttempt(item, e)}
                            className="min-h-[44px] px-4 rounded-xl btn-luxury-shimmer text-[#FAF7F2] text-[11px] font-bold uppercase tracking-wider cursor-pointer transition flex items-center gap-1.5"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 text-[#E7D6B7]" />
                            <span>Add to Bag</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="min-h-[44px] px-4 rounded-xl bg-[#F3EDE2] text-[#8C8177] text-[11px] font-bold uppercase tracking-wider border border-[#E7DFD1] cursor-not-allowed"
                          >
                            Sold Out
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CATALOG SECTION */}
      <main
        id="catalog-section"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
      >
        {/* Flagship Catalog Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-5 mb-7 border-b border-[#E7DFD1] pb-6">
          <div>
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#8C6D46]">
              {showWishlistOnly ? "YOUR PERSONAL EDIT" : "THE FLAGSHIP EDIT"}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#1C1815] mt-1">
              {showWishlistOnly ? "Saved Fine Jewellery" : "Curated Fine Jewellery"}
            </h2>
            <p className="text-xs text-[#6B625A] mt-1.5 font-medium">
              Showing{" "}
              <strong className="text-[#1C1815]">
                {filteredAndSortedProducts.length}
              </strong>{" "}
              handcrafted {filteredAndSortedProducts.length === 1 ? "piece" : "pieces"}
              {activeCategory !== "All" && (
                <span>
                  {" "}
                  in <strong className="text-[#6E1630]">{activeCategory}</strong>
                </span>
              )}
            </p>
          </div>

          {/* Desktop Category Pills */}
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            {categories.map((cat) => {
              const isActive = !showWishlistOnly && activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setShowWishlistOnly(false);
                    setActiveCategory(cat);
                  }}
                  className={`min-h-[44px] text-xs px-5 rounded-full font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 border ${
                    isActive
                      ? "bg-[#6E1630] text-white border-[#6E1630] shadow-md"
                      : "bg-white text-[#4A423B] border-[#E7DFD1] hover:border-[#B88A44] hover:text-[#1C1815]"
                  }`}
                >
                  {cat === "All" ? "All Jewels" : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Myntra-Style Filter & Sort Bar */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-3.5 sm:p-4 rounded-2xl border border-[#E7DFD1] shadow-xs mb-5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#8C8177] pointer-events-none" />
            <input
              type="text"
              placeholder="Search necklaces, rings, bracelets, anti-tarnish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl pl-11 pr-10 py-2.5 text-sm font-medium text-[#1C1815] placeholder:text-[#8C8177] focus:outline-none focus:border-[#6E1630] transition"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#6B625A] hover:text-[#1C1815] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex-1 md:flex-initial flex items-center gap-2 bg-[#FAF7F2] border border-[#E7DFD1] px-4 min-h-[44px] rounded-xl text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6E1630] shrink-0" />
              <span className="text-[#6B625A] font-semibold shrink-0">
                Sort:
              </span>
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-transparent font-bold text-[#1C1815] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured Jewels</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest First</option>
              </select>
            </div>

            {(searchQuery ||
              activeCategory !== "All" ||
              quickFilter !== "All" ||
              sortBy !== "featured" ||
              showWishlistOnly) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All");
                  setQuickFilter("All");
                  setSearchQuery("");
                  setSortBy("featured");
                  setShowWishlistOnly(false);
                }}
                className="min-h-[44px] px-4 bg-[#F3EDE2] hover:bg-[#E7DFD1] text-[#1C1815] rounded-xl transition cursor-pointer border border-[#E2D8C8] flex items-center gap-1.5 text-xs font-bold shrink-0"
                title="Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Occasion & Budget Quick-Filter Pills */}
        <div
          aria-label="Occasion and budget filters"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6"
        >
          {QUICK_FILTER_TABS.map((tab) => {
            const isTabActive = quickFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setQuickFilter(tab)}
                className={`min-h-[44px] px-4 sm:px-5 rounded-full text-xs font-bold tracking-wide shrink-0 transition cursor-pointer border flex items-center gap-1.5 ${
                  isTabActive
                    ? "bg-[#1C1815] text-[#E7D6B7] border-[#1C1815] shadow-sm"
                    : "bg-[#F3EDE2]/70 text-[#4A423B] border-[#E2D8C8] hover:border-[#B88A44] hover:bg-white"
                }`}
              >
                {tab !== "All" && (
                  <Sparkles
                    className={`w-3 h-3 ${
                      isTabActive ? "text-[#C69C53]" : "text-[#6E1630]"
                    }`}
                  />
                )}
                <span>{tab}</span>
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#E7DFD1] p-3 sm:p-4 space-y-3"
              >
                <div className="aspect-[4/5] rounded-xl luxury-shimmer" />
                <div className="h-3 w-1/3 rounded luxury-shimmer" />
                <div className="h-4 w-4/5 rounded luxury-shimmer" />
                <div className="h-5 w-1/2 rounded luxury-shimmer" />
                <div className="h-11 w-full rounded-xl luxury-shimmer" />
              </div>
            ))}
          </div>
        ) : filteredAndSortedProducts.length === 0 ? (
          <div className="text-center py-16 sm:py-20 bg-white rounded-3xl border border-[#E7DFD1] p-8 max-w-md mx-auto shadow-xs space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#FAF7F2] border border-[#E7DFD1] flex items-center justify-center mx-auto">
              {showWishlistOnly ? (
                <Heart className="w-6 h-6 text-[#6E1630]" />
              ) : (
                <ShoppingBag className="w-6 h-6 text-[#8C6D46]" />
              )}
            </div>
            <h3 className="font-serif font-bold text-xl text-[#1C1815]">
              {showWishlistOnly
                ? "Your wishlist is empty"
                : "No matching jewellery found"}
            </h3>
            <p className="text-xs text-[#6B625A] leading-relaxed">
              {showWishlistOnly
                ? "Tap the heart icon on any piece to save your favourite TROVELLA designs here."
                : "Try adjusting your search keywords or clearing your category filters."}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setQuickFilter("All");
                setSearchQuery("");
                setSortBy("featured");
                setShowWishlistOnly(false);
              }}
              className="min-h-[44px] btn-luxury-shimmer text-[#FAF7F2] text-xs px-6 py-3 rounded-full font-bold uppercase tracking-[0.18em] cursor-pointer transition"
            >
              Explore All Jewellery
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
            {filteredAndSortedProducts.map((product) => {
              const prodReviews = reviews.filter(
                (r) => r.product_id === product.id
              );
              const avgRating =
                prodReviews.length > 0
                  ? (
                      prodReviews.reduce((sum, r) => sum + r.rating, 0) /
                      prodReviews.length
                    ).toFixed(1)
                  : null;

              const currentStock = Number(
                product.stock ?? (product.is_in_stock !== false ? 10 : 0)
              );
              const isInStock = product.is_in_stock !== false && currentStock > 0;
              const isLowStock = isInStock && currentStock <= 5;
              const isWishlisted = safeWishlist.includes(product.id);
              const inCartQty =
                safeCart.find((c) => c.id === product.id)?.quantity || 0;

              const primaryImg = product.image_url || product.image;
              const secondaryImg =
                product.images && product.images.length > 1
                  ? product.images[1]
                  : primaryImg;

              const discountPct =
                product.mrp && Number(product.mrp) > Number(product.price)
                  ? Math.round(
                      ((Number(product.mrp) - Number(product.price)) /
                        Number(product.mrp)) *
                        100
                    )
                  : 0;

              return (
                <article
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className={`group bg-white rounded-2xl sm:rounded-3xl border p-2.5 sm:p-3.5 flex flex-col justify-between transition-all duration-300 cursor-pointer relative hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(28,24,21,0.1)] hover:border-[#C69C53] ${
                    isInStock
                      ? "border-[#E7DFD1]"
                      : "border-[#E7DFD1] opacity-80"
                  }`}
                >
                  <div>
                    {/* Product Image Frame */}
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl sm:rounded-2xl bg-[#F3EDE2] mb-3 border border-[#EFE8DC]">
                      <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 right-[58px] z-10 pointer-events-none flex">
                        {!isInStock ? (
                          <span className="max-w-full truncate bg-[#1C1815] text-white text-[8px] sm:text-[9px] font-bold uppercase px-2 sm:px-2.5 py-1 rounded-full tracking-wider">
                            Sold Out
                          </span>
                        ) : isLowStock ? (
                          <span className="max-w-full overflow-hidden bg-[#B45309] text-white text-[8px] sm:text-[9px] font-bold uppercase px-2 sm:px-2.5 py-1 rounded-full tracking-wider inline-flex items-center gap-1 shadow-xs">
                            <AlertCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                            <span className="truncate min-w-0">
                              Only {currentStock} left
                            </span>
                          </span>
                        ) : (
                          <span className="max-w-full truncate bg-[#FAF7F2]/95 backdrop-blur-sm text-[8px] sm:text-[9px] font-bold uppercase px-2 sm:px-2.5 py-1 rounded-full border border-[#E7DFD1] tracking-wider text-[#6E1630]">
                            {product.tag || "18K Gold Plated"}
                          </span>
                        )}
                      </div>

                      {/* 44x44px Wishlist Tap Target */}
                      <button
                        type="button"
                        onClick={(e) => toggleWishlist(product.id, e)}
                        aria-label={
                          isWishlisted
                            ? `Remove ${product.title} from wishlist`
                            : `Save ${product.title} to wishlist`
                        }
                        className={`absolute top-1.5 right-1.5 z-20 w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                          isWishlisted
                            ? "bg-[#6E1630] text-white shadow-md"
                            : "bg-white/90 backdrop-blur-sm text-[#1C1815] hover:bg-white border border-[#E7DFD1]"
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isWishlisted ? "fill-white text-white" : ""
                          }`}
                        />
                      </button>

                      {/* Desktop Quick View Hover Pill */}
                      <div className="hidden sm:flex absolute inset-x-0 bottom-3 z-20 justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                        <span className="bg-[#1C1815]/90 backdrop-blur-md text-[#FAF7F2] text-[10px] font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
                          <Eye className="w-3 h-3 text-[#C69C53]" /> Quick View
                        </span>
                      </div>

                      {/* Myntra-Style Rating Pill */}
                      {avgRating && (
                        <span className="absolute bottom-2.5 left-2.5 z-10 bg-white/95 backdrop-blur-sm text-[#1C1815] text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs border border-[#E7DFD1]">
                          <span>{avgRating}</span>
                          <Star className="w-3 h-3 fill-[#D97706] text-[#D97706]" />
                          <span className="text-[#8C8177] font-medium">
                            | {prodReviews.length}
                          </span>
                        </span>
                      )}

                      <img
                        src={primaryImg || FALLBACK_JEWEL_IMAGE}
                        alt={product.title}
                        className={`absolute inset-0 w-full h-full object-cover object-center group-hover:opacity-0 group-hover:scale-105 transition-all duration-500 ${
                          !isInStock ? "grayscale contrast-75" : ""
                        }`}
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = "1";
                            img.src = FALLBACK_JEWEL_IMAGE;
                          }
                        }}
                      />

                      <img
                        src={secondaryImg || FALLBACK_JEWEL_IMAGE}
                        alt={`${product.title} alternate view`}
                        className={`absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 group-hover:scale-[1.07] transition-all duration-700 ${
                          !isInStock ? "grayscale contrast-75" : ""
                        }`}
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = "1";
                            img.src = FALLBACK_JEWEL_IMAGE;
                          }
                        }}
                      />
                    </div>

                    {/* Card Details */}
                    <div className="space-y-1 px-1">
                      <span className="block text-[10px] text-[#8C6D46] uppercase tracking-[0.18em] font-bold truncate">
                        {product.category || "Fine Jewellery"}
                      </span>

                      <h3 className="font-semibold text-[13px] sm:text-sm text-[#1C1815] line-clamp-1 group-hover:text-[#6E1630] transition">
                        {product.title}
                      </h3>

                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-0.5">
                        <span className="text-sm sm:text-base font-serif font-bold text-[#1C1815]">
                          {formatPrice(product.price, safeCurrency)}
                        </span>
                        {product.mrp && Number(product.mrp) > Number(product.price) && (
                          <>
                            <span className="text-[11px] sm:text-xs text-[#8D837A] line-through">
                              {formatPrice(product.mrp, safeCurrency)}
                            </span>
                            {discountPct > 0 && (
                              <span className="text-[10px] sm:text-[11px] font-extrabold text-[#A8432A]">
                                ({discountPct}% OFF)
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Primary Action CTA (Deep Maroon / Espresso Luxury Shimmer) */}
                  {isInStock ? (
                    <button
                      type="button"
                      onClick={(e) => handleAddToCartAttempt(product, e)}
                      className="mt-3.5 w-full min-h-[44px] btn-luxury-shimmer text-[#FAF7F2] py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#E7D6B7] shrink-0" />
                      <span>
                        {inCartQty > 0 ? `Add More (${inCartQty})` : "Add to Bag"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="mt-3.5 w-full min-h-[44px] bg-[#F3EDE2] text-[#8C8177] py-2.5 px-3 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider cursor-not-allowed flex items-center justify-center gap-1.5 border border-[#E7DFD1]"
                    >
                      <Ban className="w-3.5 h-3.5" /> Out of Stock
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* WHY TROVELLA? 2-COLUMN COMPARISON SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2">
          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#8C6D46]">
            THE CRAFT DIFFERENCE
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1C1815]">
            Why TROVELLA?
          </h2>
          <p className="text-xs sm:text-sm text-[#6B625A]">
            Engineered to outlast ordinary fashion jewellery while preserving the
            warm glow of 18K PVD gold-plated stainless steel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Ordinary Plated Jewellery */}
          <div className="rounded-3xl border border-[#E7DFD1] bg-[#F3EDE2]/65 p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2D8C8] pb-3.5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C8177]">
                  TYPICAL COSTUME JEWELLERY
                </span>
                <h3 className="font-serif text-xl font-bold text-[#4A423B] mt-0.5">
                  Ordinary Plated Jewellery
                </h3>
              </div>
              <span className="w-10 h-10 rounded-full bg-white border border-[#E2D8C8] flex items-center justify-center text-[#8C8177] shrink-0">
                <X className="w-4 h-4" />
              </span>
            </div>

            <ul className="space-y-3">
              {COMPARISON_ROWS.map((row) => (
                <li
                  key={`ord-${row.feature}`}
                  className="flex items-start gap-3 text-xs sm:text-sm text-[#6B625A]"
                >
                  <span className="w-5 h-5 rounded-full bg-[#E7DFD1] text-[#6B625A] flex items-center justify-center shrink-0 mt-0.5">
                    <X className="w-3 h-3" />
                  </span>
                  <div>
                    <strong className="text-[#4A423B] font-semibold">
                      {row.feature}:{" "}
                    </strong>
                    <span>{row.ordinary}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* TROVELLA 18K PVD on 316L Steel */}
          <div className="rounded-3xl border-2 border-[#C69C53] bg-gradient-to-br from-[#1C1815] via-[#261B18] to-[#3B1320] text-[#FAF7F2] p-5 sm:p-7 space-y-4 shadow-[0_18px_40px_rgba(28,24,21,0.16)] relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E7D6B7]">
                  FLAGSHIP FINE STANDARD
                </span>
                <h3 className="font-serif text-xl font-bold text-[#FAF7F2] mt-0.5">
                  TROVELLA 18K PVD on 316L Steel
                </h3>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#C69C53] text-[#1C1815] flex items-center justify-center shrink-0 shadow-md">
                <Award className="w-4 h-4" />
              </span>
            </div>

            <ul className="space-y-3">
              {COMPARISON_ROWS.map((row) => (
                <li
                  key={`trov-${row.feature}`}
                  className="flex items-start gap-3 text-xs sm:text-sm text-[#E6DDD1]"
                >
                  <span className="w-5 h-5 rounded-full bg-[#C69C53] text-[#1C1815] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                  <div>
                    <strong className="text-white font-semibold">
                      {row.feature}:{" "}
                    </strong>
                    <span>{row.trovella}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* LOVED BY CUSTOMERS VERIFIED REVIEWS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#8C6D46]">
              VERIFIED ACROSS INDIA
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#1C1815] mt-1">
              Loved by Customers
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 bg-white border border-[#E7DFD1] px-4 py-2 rounded-full text-xs font-bold text-[#1C1815] self-start sm:self-auto">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]"
                />
              ))}
            </div>
            <span>4.9 / 5 Average Rating</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CUSTOMER_CITY_STORIES.map((story) => (
            <div
              key={story.id}
              className="rounded-2xl bg-white border border-[#E7DFD1] p-5 flex flex-col justify-between gap-4 shadow-2xs hover:border-[#C69C53] transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: story.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]"
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#BBF7D0] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                    <BadgeCheck className="w-3 h-3" /> Verified
                  </span>
                </div>

                <p className="text-xs text-[#4A423B] leading-relaxed">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-[#EFE8DC] flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#1C1815]">{story.name}</p>
                  <p className="text-[10px] text-[#8C6D46] font-semibold">
                    {story.piece}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6B625A] bg-[#FAF7F2] px-2.5 py-1 rounded-full border border-[#E7DFD1] shrink-0">
                  <MapPin className="w-3 h-3 text-[#6E1630]" />
                  {story.city}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EDITORIAL LUXURY STORYTELLING & GIFTING SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="bg-gradient-to-br from-[#F3EDE2] via-[#FAF7F2] to-[#EFE5D4] rounded-3xl border border-[#E2D6C3] p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xs">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-[#6E1630]">
              <Award className="w-4 h-4 text-[#B88A44]" />
              THE TROVELLA CRAFT STANDARD
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1C1815] leading-snug">
              Heirloom Shine Without the Everyday Worry
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5149] leading-relaxed">
              Every TROVELLA creation is crafted in skin-friendly 316L stainless
              steel with multi-layer 18K PVD gold plating — everyday
              anti-tarnish, waterproof fashion jewellery (demi-fine accessories,
              not solid gold bullion or precious gems) delivered in our
              velvet-lined keepsake box.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => selectCategoryAndScroll("All")}
              className="min-h-[48px] px-7 rounded-full bg-[#6E1630] hover:bg-[#541024] text-white text-xs font-bold uppercase tracking-[0.18em] transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Shop Bestsellers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="https://wa.me/918707238011?text=Hi%20TROVELLA%2C%20I%20need%20help%20with%20my%20order"
              target="_blank"
              rel="noreferrer"
              className="min-h-[48px] px-6 rounded-full bg-white hover:bg-[#1C1815] text-[#1C1815] hover:text-white border border-[#D8CCB9] text-xs font-bold uppercase tracking-[0.16em] transition flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Style Concierge</span>
            </a>
          </div>
        </div>
      </section>

      {/* PRODUCT QUICK VIEW & REVIEWS MODAL */}
      {selectedProduct && (
        <div
          onClick={() => {
            setSelectedProduct(null);
            setReviewPhotos([]);
          }}
          className="fixed inset-0 z-50 bg-[#1C1815]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto overflow-x-hidden shadow-2xl relative flex flex-col md:flex-row border border-[#E7DFD1] text-[#1C1815]"
          >
            <button
              type="button"
              aria-label="Close product details"
              onClick={() => {
                setSelectedProduct(null);
                setReviewPhotos([]);
              }}
              className="absolute top-3.5 right-3.5 z-20 bg-white hover:bg-[#1C1815] text-[#1C1815] hover:text-white w-11 h-11 rounded-full flex items-center justify-center transition shadow-md cursor-pointer border border-[#E7DFD1]"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Column: Gallery & Details */}
            <div className="w-full md:w-1/2 p-4 sm:p-7 md:border-r border-[#E7DFD1] space-y-5 bg-white min-w-0">
              <div
                className="aspect-square rounded-2xl overflow-hidden bg-[#F3EDE2] border border-[#E7DFD1] relative group cursor-zoom-in"
                onClick={() => {
                  const currentImg =
                    selectedProduct.images && selectedProduct.images.length > 0
                      ? selectedProduct.images[activeImageIndex]
                      : selectedProduct.image_url;
                  setPreviewZoomImage(currentImg);
                }}
              >
                {selectedProduct.is_in_stock === false && (
                  <div className="absolute inset-0 bg-[#1C1815]/55 backdrop-blur-[2px] flex items-center justify-center z-10">
                    <span className="bg-[#6E1630] text-white font-bold text-xs uppercase px-5 py-2 rounded-full tracking-wider shadow-xl">
                      Currently Sold Out
                    </span>
                  </div>
                )}

                <img
                  src={
                    (selectedProduct.images && selectedProduct.images.length > 0
                      ? selectedProduct.images[activeImageIndex]
                      : selectedProduct.image_url) || FALLBACK_JEWEL_IMAGE
                  }
                  alt={selectedProduct.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = "1";
                      img.src = FALLBACK_JEWEL_IMAGE;
                    }
                  }}
                />

                <div className="absolute bottom-3 right-3 bg-[#1C1815]/85 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
                  <ZoomIn className="w-3.5 h-3.5 text-[#C69C53]" /> Tap to Zoom
                </div>
              </div>

              {selectedProduct.images && selectedProduct.images.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  {selectedProduct.images.map((imgUrl: string, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition shrink-0 bg-[#F3EDE2] cursor-pointer ${
                        activeImageIndex === idx
                          ? "border-[#6E1630] ring-2 ring-[#6E1630]/20"
                          : "border-[#E7DFD1] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgUrl || FALLBACK_JEWEL_IMAGE}
                        alt={`${selectedProduct.title} view ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = "1";
                            img.src = FALLBACK_JEWEL_IMAGE;
                          }
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#8C6D46] uppercase tracking-[0.22em] font-bold">
                    {selectedProduct.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="min-h-[44px] px-3 rounded-full bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E2D8C8] text-[#6E1630] text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide</span>
                  </button>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1815] leading-tight">
                  {selectedProduct.title}
                </h2>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1815]">
                    {formatPrice(selectedProduct.price, safeCurrency)}
                  </span>
                  {selectedProduct.mrp &&
                    Number(selectedProduct.mrp) > Number(selectedProduct.price) && (
                      <>
                        <span className="text-sm text-[#8D837A] line-through">
                          {formatPrice(selectedProduct.mrp, safeCurrency)}
                        </span>
                        <span className="text-xs font-extrabold text-[#A8432A]">
                          (
                          {Math.round(
                            ((Number(selectedProduct.mrp) -
                              Number(selectedProduct.price)) /
                              Number(selectedProduct.mrp)) *
                              100
                          )}
                          % OFF)
                        </span>
                      </>
                    )}
                </div>
                <p className="text-xs sm:text-sm text-[#5A5149] leading-relaxed">
                  {selectedProduct.description ||
                    "Anti-tarnish 18K gold-plated & 316L surgical stainless steel fashion jewellery — waterproof, hypoallergenic everyday demi-fine accessory."}
                </p>
              </div>

              {/* Pincode Delivery & COD Estimator */}
              <div className="p-3 sm:p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD1] space-y-2.5 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1C1815]">
                  <Truck className="w-3.5 h-3.5 text-[#6E1630] shrink-0" />
                  <span>Check Delivery &amp; COD Availability</span>
                </div>
                <form onSubmit={handleCheckPincode} className="flex gap-2 min-w-0 w-full">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    aria-label="Enter 6-digit Indian pincode"
                    placeholder="6-digit pincode (e.g. 400001)"
                    value={pincodeInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setPincodeInput(val);
                      if (pincodeResult !== "idle") {
                        setPincodeResult("idle");
                        setPincodeErrorMsg("");
                      }
                    }}
                    className="flex-1 min-w-0 w-full min-h-[44px] px-3 bg-white border border-[#E7DFD1] rounded-xl text-sm font-semibold text-[#1C1815] placeholder:text-[#8C8177] focus:outline-none focus:border-[#6E1630]"
                  />
                  <button
                    type="submit"
                    disabled={pincodeResult === "loading"}
                    className="min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-[#1C1815] hover:bg-[#6E1630] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider cursor-pointer transition shrink-0 inline-flex items-center gap-1.5 disabled:opacity-70"
                  >
                    {pincodeResult === "loading" ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Checking</span>
                      </>
                    ) : (
                      "Check"
                    )}
                  </button>
                </form>
                {pincodeResult === "valid" && deliveryLocation && (
                  <div className="text-[11px] font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#BBF7D0] px-3 py-2.5 rounded-xl flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="space-y-0.5 leading-snug">
                      <p className="font-bold text-[#14532D] flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>
                          Delivering to {deliveryLocation.city}
                          {deliveryLocation.state ? `, ${deliveryLocation.state}` : ""} ({deliveryLocation.pincode})
                        </span>
                      </p>
                      <p>
                        Est. Delivery by <strong>{estimatedDeliveryWindow}</strong> (+3–4 business days)
                      </p>
                      <p className="text-[10px] text-[#15803D]/90">
                        Free Insured Delivery &amp; COD Available
                      </p>
                    </div>
                  </div>
                )}
                {pincodeResult === "invalid" && (
                  <p className="text-[11px] font-semibold text-[#B91C1C]">
                    {pincodeErrorMsg ||
                      "Please enter a valid 6-digit Indian pincode (e.g. 400001)."}
                  </p>
                )}
              </div>

              {selectedProduct.is_in_stock !== false ? (
                <button
                  type="button"
                  onClick={(e) => handleAddToCartAttempt(selectedProduct, e)}
                  className="w-full min-h-[48px] btn-luxury-shimmer text-[#FAF7F2] py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.2em] transition flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99]"
                >
                  <ShoppingBag className="w-4 h-4 text-[#E7D6B7]" /> Add to
                  Shopping Bag
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[48px] bg-[#F3EDE2] text-[#8C8177] py-3.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-not-allowed flex items-center justify-center gap-2 border border-[#E7DFD1]"
                >
                  <Ban className="w-4 h-4" /> Out of Stock • Available Soon
                </button>
              )}

              <div className="pt-3 border-t border-[#EFE8DC] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#6B625A] uppercase tracking-wider">
                  Share Jewel:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShareToWhatsApp(selectedProduct)}
                    className="min-h-[44px] px-3.5 bg-[#ECFDF3] hover:bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0] rounded-xl transition cursor-pointer text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNativeShare(selectedProduct)}
                    className="min-h-[44px] px-3.5 bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#1C1815] border border-[#E7DFD1] rounded-xl transition cursor-pointer text-xs font-bold flex items-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="min-h-[44px] px-3.5 bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#1C1815] border border-[#E7DFD1] rounded-xl transition cursor-pointer text-xs font-bold flex items-center gap-1.5"
                  >
                    {linkCopied ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{linkCopied ? "Copied!" : "Copy"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Ratings & Customer Reviews */}
            <div className="w-full md:w-1/2 p-5 sm:p-7 space-y-6 flex flex-col justify-between bg-[#FAF7F2]">
              <div className="space-y-5">
                <div className="border-b border-[#E7DFD1] pb-4 pr-8">
                  <h3 className="font-serif font-bold text-xl text-[#1C1815]">
                    Ratings &amp; Customer Reviews
                  </h3>
                  <div className="flex items-center gap-5 mt-4">
                    <div className="text-center border-r border-[#E7DFD1] pr-5">
                      <div className="text-3xl sm:text-4xl font-serif font-bold text-[#1C1815] flex items-center justify-center gap-1">
                        {reviewStats.avg}
                        <Star className="w-5 h-5 fill-[#D97706] text-[#D97706] inline" />
                      </div>
                      <p className="text-[11px] text-[#6B625A] mt-1">
                        {reviewStats.count} Verified Reviews
                      </p>
                    </div>

                    <div className="flex-1 space-y-1.5 text-[11px]">
                      {[5, 4, 3, 2, 1].map((stars, idx) => {
                        const count = reviewStats.breakdown[idx];
                        const pct =
                          reviewStats.count > 0
                            ? (count / reviewStats.count) * 100
                            : 0;
                        return (
                          <div key={stars} className="flex items-center gap-2">
                            <span className="w-5 text-[#4A423B] font-bold">
                              {stars}★
                            </span>
                            <div className="flex-1 h-2 bg-[#E7DFD1] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#D97706] rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-[#6B625A] w-4 text-right font-medium">
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {allCustomerPhotos.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4A423B] flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#6E1630]" /> Customer
                      Wear Photos ({allCustomerPhotos.length})
                    </h4>
                    <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                      {allCustomerPhotos.map((photo, pIdx) => (
                        <img
                          key={pIdx}
                          src={photo}
                          alt="Customer wear"
                          onClick={() => setPreviewZoomImage(photo)}
                          className="w-16 h-16 rounded-xl object-cover border border-[#E7DFD1] cursor-pointer hover:scale-105 transition shrink-0 shadow-xs"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {productReviews.length === 0 ? (
                    <div className="text-center py-8 space-y-2 bg-white rounded-2xl border border-[#E7DFD1]">
                      <Camera className="w-7 h-7 text-[#8C6D46] mx-auto" />
                      <p className="text-xs font-semibold text-[#1C1815]">
                        No reviews yet for this piece
                      </p>
                      <p className="text-[11px] text-[#6B625A]">
                        Be the first to share your wear photos!
                      </p>
                    </div>
                  ) : (
                    productReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3.5 bg-white rounded-2xl border border-[#E7DFD1] space-y-2 text-xs shadow-2xs"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-[#1C1815]">
                                {rev.customer_name}
                              </span>
                              {rev.is_verified_purchase && (
                                <span className="text-[10px] text-[#15803D] font-semibold flex items-center gap-0.5 bg-[#ECFDF3] px-2 py-0.5 rounded-full border border-[#BBF7D0]">
                                  <BadgeCheck className="w-3 h-3" />
                                  Verified Buyer
                                </span>
                              )}
                            </div>
                            <div className="flex mt-1">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3 h-3 ${
                                    s <= rev.rating
                                      ? "fill-[#D97706] text-[#D97706]"
                                      : "text-[#DFD7CA]"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleLikeReview(rev.id, rev.helpful_count)
                            }
                            className="min-h-[36px] flex items-center gap-1 text-[11px] text-[#4A423B] hover:text-[#6E1630] cursor-pointer bg-[#FAF7F2] px-2.5 py-1 rounded-xl border border-[#E7DFD1]"
                          >
                            <ThumbsUp className="w-3 h-3 text-[#8C6D46]" />{" "}
                            {rev.helpful_count || 0}
                          </button>
                        </div>

                        <p className="text-[#4A423B] text-xs leading-relaxed">
                          {rev.comment}
                        </p>

                        {rev.image_urls && rev.image_urls.length > 0 && (
                          <div className="flex gap-2 pt-1">
                            {rev.image_urls.map((img: string, i: number) => (
                              <img
                                key={i}
                                src={img}
                                alt="Customer review"
                                onClick={() => setPreviewZoomImage(img)}
                                className="w-12 h-12 rounded-xl object-cover border border-[#E7DFD1] cursor-pointer hover:opacity-80 transition"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form
                onSubmit={handleAddReview}
                className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-3 text-xs shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1C1815]">
                    Rate this piece:
                  </span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        aria-label={`Rate ${num} stars`}
                        onClick={() => setNewRating(num)}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 transition ${
                            num <= newRating
                              ? "fill-[#D97706] text-[#D97706]"
                              : "text-[#DFD7CA]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {!customerUser && (
                  <input
                    type="text"
                    placeholder="Your Name (e.g. Pooja Verma)"
                    value={newReviewerName}
                    onChange={(e) => setNewReviewerName(e.target.value)}
                    className="w-full min-h-[44px] p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                  />
                )}

                <textarea
                  rows={2}
                  required
                  placeholder="How does it look? Describe shine, polish, and fit..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                />

                <div className="flex items-center justify-between gap-2">
                  <label className="min-h-[44px] flex items-center gap-2 px-3.5 py-2 bg-[#FAF7F2] border border-[#E7DFD1] hover:border-[#6E1630] rounded-xl text-[11px] font-bold text-[#1C1815] cursor-pointer transition">
                    <Camera className="w-4 h-4 text-[#6E1630]" />
                    <span>
                      {uploadingReviewPhoto ? "Uploading..." : "Add Wear Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReviewPhotoUpload}
                      className="hidden"
                      disabled={uploadingReviewPhoto}
                    />
                  </label>

                  <div className="flex gap-1.5">
                    {reviewPhotos.map((p, idx) => (
                      <div
                        key={idx}
                        className="relative w-10 h-10 rounded-xl overflow-hidden border border-[#E7DFD1]"
                      >
                        <img
                          src={p}
                          alt="upload"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setReviewPhotos(
                              reviewPhotos.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute top-0 right-0 bg-[#1C1815]/85 text-white text-[9px] px-1 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingReview || uploadingReviewPhoto}
                  className="w-full min-h-[44px] bg-[#1C1815] hover:bg-[#6E1630] text-[#FAF7F2] py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition cursor-pointer"
                >
                  {submittingReview ? "Submitting..." : "Post Customer Review"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* IMAGE ZOOM LIGHTBOX */}
      {previewZoomImage && (
        <div
          onClick={() => setPreviewZoomImage(null)}
          className="fixed inset-0 z-[60] bg-[#1C1815]/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <button
            type="button"
            aria-label="Close zoomed preview"
            onClick={() => setPreviewZoomImage(null)}
            className="absolute top-5 right-5 text-white bg-white/15 hover:bg-white hover:text-[#1C1815] w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition border border-white/20"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewZoomImage}
            alt="Zoom preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-white/20"
          />
        </div>
      )}

      {/* SHOPPING BAG DRAWER */}
      {isCartOpen && (
        <div
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-50 bg-[#1C1815]/60 backdrop-blur-xs flex justify-end animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FAF7F2] text-[#1C1815] h-full p-4 sm:p-6 flex flex-col shadow-2xl overflow-hidden border-l border-[#E7DFD1] animate-slideInRight"
          >
            <div className="shrink-0">
              <div className="flex justify-between items-center pb-3 border-b border-[#E7DFD1]">
                <div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#1C1815]">
                    Shopping Bag ({totalCartItems})
                  </h3>
                  <p className="text-[11px] text-[#6B625A]">
                    Complimentary signature gift box included
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close shopping bag"
                  onClick={() => setIsCartOpen(false)}
                  className="w-11 h-11 hover:bg-[#F3EDE2] rounded-full flex items-center justify-center cursor-pointer transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {safeCart.length > 0 && (
                <div className="mt-2.5 px-3 py-2 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] text-[#15803D] text-[11px] font-semibold flex items-center gap-2">
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>Unlocked: Free Insured Express Shipping &amp; Gift Box</span>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 mt-2 space-y-4">
              <div className="divide-y divide-[#E7DFD1]">
                {safeCart.length === 0 ? (
                  <div className="text-center py-16 space-y-4">
                    <div className="w-14 h-14 rounded-full bg-white border border-[#E7DFD1] flex items-center justify-center mx-auto">
                      <ShoppingBag className="w-6 h-6 text-[#8C6D46]" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-serif font-bold text-[#1C1815]">
                        Your shopping bag is empty
                      </p>
                      <p className="text-xs text-[#6B625A]">
                        Explore our 18K gold plated waterproof jewellery.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCartOpen(false)}
                      className="min-h-[44px] px-6 bg-[#1C1815] text-white rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Start Exploring
                    </button>
                  </div>
                ) : (
                  safeCart.map((item) => (
                    <div key={item.id} className="py-3.5 flex gap-3 items-center">
                      <img
                        src={item.image_url || item.image || FALLBACK_JEWEL_IMAGE}
                        alt={item.title}
                        className="w-16 h-20 rounded-xl object-cover border border-[#E7DFD1] bg-[#F3EDE2] shrink-0"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = "1";
                            img.src = FALLBACK_JEWEL_IMAGE;
                          }
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-xs sm:text-sm text-[#1C1815] truncate">
                          {item.title}
                        </h4>
                        <p className="text-xs font-serif font-bold text-[#6E1630] mt-0.5">
                          {formatPrice(item.price, safeCurrency)}
                        </p>
                        <div className="flex items-center gap-1.5 mt-2">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.title}`}
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-11 h-11 bg-white border border-[#E7DFD1] rounded-xl flex items-center justify-center hover:border-[#6E1630] cursor-pointer transition"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold px-2 min-w-[24px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.title}`}
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-11 h-11 bg-white border border-[#E7DFD1] rounded-xl flex items-center justify-center hover:border-[#6E1630] cursor-pointer transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => removeFromCart(item.id)}
                        className="w-11 h-11 text-[#8C8177] hover:text-[#6E1630] hover:bg-[#F3EDE2] rounded-full flex items-center justify-center cursor-pointer transition shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {safeCart.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#E7DFD1]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A423B] flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#6E1630]" /> Available
                      Offers
                    </span>
                  </div>

                  {availableCoupons.length > 0 && (
                    <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                      {availableCoupons.map((c) => {
                        const isThisApplied = appliedCoupon?.code === c.code;
                        const minReq = getMinOrderVal(c);

                        return (
                          <div
                            key={c.id}
                            className={`p-3 rounded-2xl border min-w-[185px] max-w-[205px] shrink-0 text-xs flex flex-col justify-between space-y-2 transition ${
                              isThisApplied
                                ? "bg-[#ECFDF3] border-[#86EFAC]"
                                : "bg-white border-[#E7DFD1]"
                            }`}
                          >
                            <div className="flex justify-between items-center gap-2">
                              <span className="font-mono font-bold text-[11px] bg-[#FAF7F2] px-2 py-0.5 rounded-md border border-[#E7DFD1] text-[#1C1815]">
                                {c.code}
                              </span>
                              <span className="text-[10px] font-extrabold text-[#6E1630]">
                                {c.discount_type === "percentage" ||
                                c.discount_percent
                                  ? `${
                                      c.discount_value || c.discount_percent
                                    }% OFF`
                                  : `${formatPrice(
                                      c.discount_value ||
                                        c.discount_amount ||
                                        c.discount ||
                                        0,
                                      safeCurrency
                                    )} OFF`}
                              </span>
                            </div>

                            <p className="text-[10px] text-[#6B625A] truncate leading-tight">
                              {c.description ||
                                `Min bag: ${formatPrice(minReq, safeCurrency)}`}
                            </p>

                            {isThisApplied ? (
                              <button
                                type="button"
                                onClick={() => setAppliedCoupon(null)}
                                className="w-full min-h-[44px] bg-[#15803D] text-white py-2 rounded-xl text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1"
                              >
                                <Check className="w-3 h-3" /> Applied (Remove)
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => applyCouponObject(c)}
                                className="w-full min-h-[44px] bg-[#1C1815] hover:bg-[#6E1630] text-white py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider cursor-pointer transition"
                              >
                                Apply Offer
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <form
                    onSubmit={handleApplyCouponFromInput}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      placeholder="Enter promo code..."
                      value={couponInput}
                      onChange={(e) =>
                        setCouponInput(e.target.value.toUpperCase())
                      }
                      className="flex-1 min-h-[44px] bg-white border border-[#E7DFD1] rounded-xl px-3.5 py-2 text-xs font-bold text-[#1C1815] uppercase focus:outline-none focus:border-[#6E1630]"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="min-h-[44px] bg-[#F3EDE2] hover:bg-[#E7DFD1] border border-[#E2D8C8] text-[#1C1815] text-xs px-5 rounded-xl font-bold uppercase tracking-wider cursor-pointer transition"
                    >
                      {couponLoading ? "..." : "Apply"}
                    </button>
                  </form>

                  {couponError && (
                    <p className="text-[11px] text-[#B91C1C] font-semibold">
                      {couponError}
                    </p>
                  )}
                </div>
              )}

              {/* Complimentary Gift Note */}
              {safeCart.length > 0 && (
                <div className="p-3 rounded-2xl bg-white border border-[#E7DFD1] space-y-2.5">
                  <button
                    type="button"
                    aria-expanded={hasGiftNote}
                    onClick={() => setHasGiftNote((prev) => !prev)}
                    className="w-full min-h-[44px] flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-xs font-bold text-[#1C1815]">
                      <Gift className="w-4 h-4 text-[#6E1630] shrink-0" />
                      <span>Add a Complimentary Gift Note</span>
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                        hasGiftNote
                          ? "bg-[#6E1630] text-white border-[#6E1630]"
                          : "bg-[#FAF7F2] text-[#6E1630] border-[#E7DFD1]"
                      }`}
                    >
                      {hasGiftNote ? "Added" : "Free"}
                    </span>
                  </button>

                  {hasGiftNote && (
                    <div className="space-y-1.5 pt-1">
                      <textarea
                        rows={2}
                        maxLength={150}
                        placeholder="Write a personal message for your velvet keepsake card..."
                        value={giftNoteText}
                        onChange={(e) => setGiftNoteText(e.target.value.slice(0, 150))}
                        className="w-full p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-xs text-[#1C1815] placeholder:text-[#8C8177] focus:outline-none focus:border-[#6E1630]"
                      />
                      <div className="flex justify-between text-[10px] text-[#6B625A]">
                        <span>Printed on gold-foil keepsake card</span>
                        <span>{giftNoteText.length}/150</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Pair It With Upsell */}
              {safeCart.length > 0 && pairItWithItems.length > 0 && (
                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A423B] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C69C53]" /> Pair It
                    With
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {pairItWithItems.map((upsell) => (
                      <div
                        key={upsell.id}
                        className="p-2.5 rounded-2xl bg-white border border-[#E7DFD1] flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={
                              upsell.image_url ||
                              upsell.image ||
                              FALLBACK_JEWEL_IMAGE
                            }
                            alt={upsell.title}
                            className="w-11 h-12 rounded-xl object-cover bg-[#F3EDE2] border border-[#EFE8DC] shrink-0"
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (!img.dataset.fallbackApplied) {
                                img.dataset.fallbackApplied = "1";
                                img.src = FALLBACK_JEWEL_IMAGE;
                              }
                            }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1C1815] truncate">
                              {upsell.title}
                            </p>
                            <p className="text-xs font-serif font-bold text-[#6E1630]">
                              {formatPrice(upsell.price, safeCurrency)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleAddToCartAttempt(upsell, e)}
                          className="min-h-[44px] px-3.5 rounded-xl bg-[#FAF7F2] hover:bg-[#6E1630] text-[#1C1815] hover:text-white border border-[#E2D8C8] hover:border-[#6E1630] text-[11px] font-bold uppercase tracking-wider cursor-pointer transition shrink-0"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {safeCart.length > 0 && (
              <div className="shrink-0 border-t border-[#E7DFD1] pt-3 mt-2 space-y-3 bg-[#FAF7F2]">
                <div className="space-y-1 text-xs text-[#6B625A]">
                  <div className="flex justify-between">
                    <span>Bag Total</span>
                    <span className="font-semibold text-[#1C1815]">
                      {formatPrice(rawSubtotal, safeCurrency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insured Shipping</span>
                    <span className="font-bold text-[#15803D]">FREE</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#15803D] font-bold">
                      <span>Coupon Discount ({appliedCoupon.code})</span>
                      <span>-{formatPrice(discountAmount, safeCurrency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-serif font-bold text-[#1C1815] pt-1.5 border-t border-[#E7DFD1]">
                    <span>Total Payable</span>
                    <span className="text-base text-[#6E1630]">
                      {formatPrice(finalPayableAmount, safeCurrency)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!customerUser) {
                      setIsCartOpen(false);
                      setPendingCheckout(true);
                      setOtpError("");
                      setIsAuthModalOpen(true);
                      return;
                    }
                    openCheckoutModal();
                  }}
                  className="w-full min-h-[48px] bg-[#6E1630] hover:bg-[#541024] text-white py-3.5 rounded-full font-bold text-xs uppercase tracking-[0.2em] transition flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL */}
      {isCheckoutOpen && (
        <div
          onClick={() => setIsCheckoutOpen(false)}
          className="fixed inset-0 z-50 bg-[#1C1815]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] text-[#1C1815] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl border border-[#E7DFD1]"
          >
            {orderPlaced ? (
              <div className="text-center py-6 space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#ECFDF3] border border-[#BBF7D0] flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10 text-[#15803D]" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#1C1815]">
                    Order Confirmed!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6B625A] mt-1.5">
                    Thank you for choosing TROVELLA. Your heirloom shine is being
                    prepared for dispatch.
                  </p>
                </div>

                {lastPlacedOrder && (
                  <button
                    type="button"
                    onClick={() => sendWhatsAppNotification(lastPlacedOrder)}
                    className="w-full min-h-[48px] bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" /> Connect on WhatsApp for
                    Dispatch Alert
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setOrderPlaced(false);
                    setIsCheckoutOpen(false);
                  }}
                  className="w-full min-h-[44px] bg-[#1C1815] hover:bg-[#6E1630] text-white text-xs py-3 rounded-full font-bold uppercase tracking-wider cursor-pointer transition"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs">
                <div className="flex justify-between items-center border-b border-[#E7DFD1] pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-xl text-[#1C1815]">
                      Delivery &amp; Secure Payment
                    </h3>
                    <p className="text-[11px] text-[#6B625A]">
                      256-bit SSL encrypted checkout
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close checkout"
                    onClick={() => setIsCheckoutOpen(false)}
                    className="w-11 h-11 hover:bg-[#F3EDE2] rounded-full flex items-center justify-center cursor-pointer transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* 1-Click Saved Addresses Selector */}
                {savedAddresses.length > 0 && (
                  <div className="space-y-2.5 bg-white p-3.5 rounded-2xl border border-[#E7DFD1]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#1C1815] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#6E1630]" />
                        Saved Addresses ({savedAddresses.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingCheckoutAddress(true);
                          setSelectedAddressId(null);
                          setCheckoutAddressLabel("Home");
                          setSaveNewAddressToBook(true);
                          setCustomer((prev) => ({
                            ...prev,
                            name: !isPlaceholderName(customerUser?.name)
                              ? customerUser?.name || ""
                              : "",
                            phone: customerUser?.phone || "",
                            address: "",
                            city: "",
                            pincode: "",
                          }));
                          setCheckoutPincodeStatus("idle");
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E2D8C8] text-[#6E1630] text-[11px] font-bold cursor-pointer transition inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add New Address
                      </button>
                    </div>

                    <div className="space-y-2 max-h-44 overflow-y-auto pr-0.5">
                      {savedAddresses.map((addr) => {
                        const isSelected =
                          !isAddingCheckoutAddress && selectedAddressId === addr.id;
                        return (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => applyAddressToCheckoutForm(addr)}
                            className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-start justify-between gap-2 ${
                              isSelected
                                ? "border-[#6E1630] bg-[#FAF7F2] ring-2 ring-[#6E1630]/15"
                                : "border-[#E7DFD1] bg-white hover:border-[#C69C53]"
                            }`}
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F3EDE2] text-[#1C1815]">
                                  {addr.label === "Home" ? (
                                    <HomeIcon className="w-3 h-3 text-[#6E1630]" />
                                  ) : addr.label === "Office" ? (
                                    <Briefcase className="w-3 h-3 text-[#6E1630]" />
                                  ) : (
                                    <MapPin className="w-3 h-3 text-[#6E1630]" />
                                  )}
                                  {addr.label}
                                </span>
                                {addr.isDefault && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#15803D] border border-[#BBF7D0]">
                                    Default
                                  </span>
                                )}
                                <span className="font-bold text-xs text-[#1C1815] truncate">
                                  {addr.receiverName}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#5A5149] leading-snug">
                                {addr.address}, {addr.city} – {addr.pincode}
                              </p>
                              <p className="text-[10px] text-[#8C6D46] font-semibold">
                                +91 {addr.receiverPhone}
                              </p>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                                isSelected
                                  ? "bg-[#6E1630] border-[#6E1630] text-white"
                                  : "border-[#D8CCB9] bg-white"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(isAddingCheckoutAddress || savedAddresses.length === 0) && (
                  <div className="p-3 rounded-2xl bg-[#F3EDE2]/60 border border-[#E2D8C8] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E1630]">
                        {savedAddresses.length > 0
                          ? "New Delivery Address"
                          : "Address Label"}
                      </span>
                      {isAddingCheckoutAddress && savedAddresses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const fallback =
                              savedAddresses.find((a) => a.isDefault) ||
                              savedAddresses[0];
                            if (fallback) applyAddressToCheckoutForm(fallback);
                          }}
                          className="text-[11px] font-bold text-[#6B625A] hover:text-[#1C1815] cursor-pointer"
                        >
                          Use Saved Instead
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {(["Home", "Office", "Other"] as AddressLabel[]).map(
                        (lbl) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => setCheckoutAddressLabel(lbl)}
                            className={`flex-1 min-h-[40px] rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                              checkoutAddressLabel === lbl
                                ? "bg-[#6E1630] text-white border-[#6E1630]"
                                : "bg-white text-[#4A423B] border-[#E7DFD1]"
                            }`}
                          >
                            {lbl}
                          </button>
                        )
                      )}
                    </div>
                    <label className="flex items-center gap-2 text-[11px] font-semibold text-[#4A423B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveNewAddressToBook}
                        onChange={(e) => setSaveNewAddressToBook(e.target.checked)}
                        className="accent-[#6E1630] w-4 h-4 rounded"
                      />
                      <span>Save this address to my Address Book</span>
                    </label>
                  </div>
                )}

                <div>
                  <label className="font-bold block mb-1 text-[#4A423B]">
                    Receiver Full Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Aditi Sharma"
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer({ ...customer, name: e.target.value })
                    }
                    className="w-full min-h-[44px] p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1 text-[#4A423B]">
                    WhatsApp Mobile Number
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={customer.phone || customerUser?.phone || ""}
                    onChange={(e) =>
                      setCustomer({ ...customer, phone: e.target.value })
                    }
                    className="w-full min-h-[44px] p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1 text-[#4A423B]">
                    Shipping Address
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Flat, Street, Landmark..."
                    value={customer.address}
                    onChange={(e) =>
                      setCustomer({ ...customer, address: e.target.value })
                    }
                    className="w-full p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold block mb-1 text-[#4A423B]">
                        City
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="City"
                        value={customer.city}
                        onChange={(e) =>
                          setCustomer({ ...customer, city: e.target.value })
                        }
                        className="w-full min-h-[44px] p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1 text-[#4A423B]">
                        Pincode
                      </label>
                      <input
                        required
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-digit Pincode"
                        value={customer.pincode}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                          setCustomer({ ...customer, pincode: val });
                          if (val.length === 6) {
                            void verifyAndSavePincode(val, "checkout");
                          } else {
                            latestPinLookupRef.current = val;
                            setCheckoutPincodeStatus("idle");
                          }
                        }}
                        className="w-full min-h-[44px] p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                      />
                    </div>
                  </div>

                  {checkoutPincodeStatus === "loading" && (
                    <p className="text-[11px] font-semibold text-[#6B625A] flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#6E1630]" />
                      <span>Detecting city &amp; delivery date...</span>
                    </p>
                  )}

                  {checkoutPincodeStatus === "valid" && deliveryLocation && (
                    <div className="text-[11px] font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#BBF7D0] px-3 py-2 rounded-xl flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>
                          {deliveryLocation.city}
                          {deliveryLocation.state ? `, ${deliveryLocation.state}` : ""}
                        </strong>{" "}
                        • Est. Delivery: <strong>{estimatedDeliveryWindow}</strong> •
                        Free Insured Delivery &amp; COD Available
                      </span>
                    </div>
                  )}

                  {checkoutPincodeStatus === "invalid" && (
                    <p className="text-[11px] font-semibold text-[#B91C1C]">
                      Could not verify this 6-digit Indian pincode. Please check or
                      enter city manually.
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E7DFD1]">
                  <label className="font-bold block text-[#1C1815]">
                    Select Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomer({ ...customer, paymentMethod: "online" })
                      }
                      className={`p-3.5 min-h-[68px] rounded-2xl border flex flex-col items-start gap-1 cursor-pointer transition text-left ${
                        customer.paymentMethod === "online"
                          ? "border-[#6E1630] bg-white ring-2 ring-[#6E1630]/15"
                          : "border-[#E7DFD1] bg-white/60 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs text-[#1C1815]">
                        <CreditCard className="w-4 h-4 text-[#6E1630]" />
                        <span>UPI / Cards</span>
                      </div>
                      <p className="text-[10px] text-[#6B625A]">
                        GPay, PhonePe, Cards
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setCustomer({ ...customer, paymentMethod: "cod" })
                      }
                      className={`p-3.5 min-h-[68px] rounded-2xl border flex flex-col items-start gap-1 cursor-pointer transition text-left ${
                        customer.paymentMethod === "cod"
                          ? "border-[#6E1630] bg-white ring-2 ring-[#6E1630]/15"
                          : "border-[#E7DFD1] bg-white/60 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs text-[#1C1815]">
                        <Banknote className="w-4 h-4 text-[#15803D]" />
                        <span>Cash On Delivery</span>
                      </div>
                      <p className="text-[10px] text-[#6B625A]">
                        Pay upon delivery
                      </p>
                    </button>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#6B625A]">
                    <span>Bag Total:</span>
                    <span className="font-semibold text-[#1C1815]">
                      {formatPrice(rawSubtotal, safeCurrency)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#15803D] font-bold">
                      <span>Discount ({appliedCoupon.code}):</span>
                      <span>-{formatPrice(discountAmount, safeCurrency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-serif font-bold text-[#1C1815] pt-2 border-t border-[#EFE8DC]">
                    <span>Total Amount:</span>
                    <span className="text-[#6E1630]">
                      {formatPrice(finalPayableAmount, safeCurrency)}
                    </span>
                  </div>
                </div>

                {checkoutError && (
                  <p className="text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-xl">
                    {checkoutError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isProcessingPayment}
                  className="w-full min-h-[48px] bg-[#6E1630] hover:bg-[#541024] text-white py-3.5 rounded-full font-bold transition mt-2 text-xs uppercase tracking-[0.2em] cursor-pointer shadow-lg"
                >
                  {isProcessingPayment
                    ? "Verifying & Connecting..."
                    : customer.paymentMethod === "online"
                    ? `Pay ${formatPrice(finalPayableAmount, safeCurrency)} via UPI / Card`
                    : `Place COD Order • ${formatPrice(finalPayableAmount, safeCurrency)}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* AUTH (OTP & ONBOARDING) MODAL */}
      {isAuthModalOpen && (
        <div
          onClick={() => {
            setIsAuthModalOpen(false);
            setPendingCheckout(false);
            setAuthStep("phone");
            setOtpError("");
            setOnboardingError("");
          }}
          className="fixed inset-0 z-50 bg-[#1C1815]/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] text-[#1C1815] rounded-3xl max-w-sm w-full p-6 sm:p-8 shadow-2xl relative space-y-5 border border-[#E7DFD1]"
          >
            <button
              type="button"
              aria-label="Close login modal"
              onClick={() => {
                setIsAuthModalOpen(false);
                setPendingCheckout(false);
                setAuthStep("phone");
                setOtpError("");
                setOnboardingError("");
              }}
              className="absolute top-4 right-4 text-[#6B625A] hover:text-[#1C1815] w-11 h-11 rounded-full hover:bg-[#F3EDE2] flex items-center justify-center cursor-pointer transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-white rounded-2xl border border-[#E7DFD1] flex items-center justify-center mx-auto text-[#6E1630] shadow-xs mb-1">
                {authStep === "onboarding" ? (
                  <User className="w-6 h-6" />
                ) : (
                  <Phone className="w-6 h-6" />
                )}
              </div>
              <h3 className="font-serif font-bold text-2xl text-[#1C1815]">
                {authStep === "onboarding"
                  ? "Complete Your Profile"
                  : "Welcome to Trovella"}
              </h3>
              <p className="text-xs text-[#6B625A]">
                {authStep === "onboarding"
                  ? `Verified +91 ${pendingAuthPhone || phoneNumber} • Enter your name to personalize your account`
                  : "Sign in with your mobile number for instant order tracking"}
              </p>
            </div>

            {pendingCheckout && (
              <div
                role="status"
                className="px-3.5 py-2.5 rounded-2xl bg-[#6E1630]/8 border border-[#6E1630]/25 text-[#6E1630] text-xs font-bold text-center flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Please login or create an account to continue to checkout
                </span>
              </div>
            )}

            {authStep === "phone" ? (
              <form onSubmit={handleSendInstantOtp} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold block mb-1 text-[#4A423B]">
                    Mobile Number
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3.5 bg-[#F3EDE2] border border-r-0 border-[#E7DFD1] rounded-l-xl text-[#1C1815] font-bold">
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      required
                      placeholder="9876543210"
                      value={phoneNumber}
                      onChange={(e) =>
                        setPhoneNumber(e.target.value.replace(/\D/g, ""))
                      }
                      className="w-full min-h-[44px] p-3 bg-white border border-[#E7DFD1] rounded-r-xl text-[#1C1815] focus:outline-none focus:border-[#6E1630] font-semibold text-sm"
                    />
                  </div>
                </div>

                {otpError && (
                  <p className="text-[11px] text-[#B91C1C] font-semibold">
                    {otpError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className="w-full min-h-[48px] bg-[#6E1630] hover:bg-[#541024] text-white py-3.5 rounded-full font-bold uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-md"
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Sending
                      SMS...
                    </>
                  ) : (
                    "Send Verification OTP"
                  )}
                </button>
              </form>
            ) : authStep === "otp" ? (
              <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
                <div className="bg-white border border-[#E7DFD1] p-3.5 rounded-2xl text-center space-y-1">
                  <div className="flex items-center justify-center gap-1.5 text-[#6E1630] font-bold text-xs">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>OTP Sent to +91 {phoneNumber}</span>
                  </div>
                  <p className="text-[10px] text-[#6B625A]">
                    Enter the 6-digit code received on your phone
                  </p>
                </div>

                <div>
                  <label className="font-bold block mb-1 text-[#4A423B]">
                    Enter SMS OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    placeholder="••••••"
                    value={enteredOtp}
                    onChange={(e) =>
                      setEnteredOtp(e.target.value.replace(/\D/g, ""))
                    }
                    className="w-full min-h-[48px] p-3 text-center text-xl font-mono tracking-[0.3em] bg-white border border-[#E7DFD1] rounded-xl text-[#1C1815] focus:outline-none focus:border-[#6E1630] font-bold"
                  />
                </div>

                {otpError && (
                  <p className="text-[11px] text-[#B91C1C] font-semibold">
                    {otpError}
                  </p>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthStep("phone");
                      setOtpError("");
                    }}
                    className="w-1/3 min-h-[44px] bg-white text-[#4A423B] py-3 rounded-full font-semibold hover:bg-[#F3EDE2] cursor-pointer transition border border-[#E7DFD1]"
                  >
                    Change
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifyingOtp}
                    className="w-2/3 min-h-[44px] bg-[#6E1630] hover:bg-[#541024] text-white py-3 rounded-full font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                  >
                    {isVerifyingOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />{" "}
                        Verifying...
                      </>
                    ) : (
                      "Verify & Sign In"
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCompleteOnboarding} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold block mb-1 text-[#4A423B]">
                    Full Name <span className="text-[#6E1630]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aditi Sharma"
                    value={onboardingName}
                    onChange={(e) => setOnboardingName(e.target.value)}
                    className="w-full min-h-[44px] p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1 text-[#4A423B]">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="aditi@example.com"
                    value={onboardingEmail}
                    onChange={(e) => setOnboardingEmail(e.target.value)}
                    className="w-full min-h-[44px] p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                  />
                </div>

                {onboardingError && (
                  <p className="text-[11px] text-[#B91C1C] font-semibold">
                    {onboardingError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] bg-[#6E1630] hover:bg-[#541024] text-white py-3.5 rounded-full font-bold uppercase tracking-wider transition cursor-pointer shadow-md"
                >
                  {pendingCheckout
                    ? "Save & Continue to Checkout"
                    : "Complete Profile"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* PROFILE & ORDER TRACKING MODAL */}
      {isProfileModalOpen && (
        <div
          onClick={() => setIsProfileModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#1C1815]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] text-[#1C1815] rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl relative space-y-5 max-h-[90vh] overflow-hidden flex flex-col border border-[#E7DFD1]"
          >
            <div className="flex justify-between items-center border-b border-[#E7DFD1] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#6E1630] text-white flex items-center justify-center shadow-xs">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-[#1C1815]">
                    {customerUser?.name || "Trovella Member"}
                  </h3>
                  <p className="text-[11px] text-[#6B625A]">
                    +91 {customerUser?.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close profile modal"
                onClick={() => setIsProfileModalOpen(false)}
                className="text-[#6B625A] hover:text-[#1C1815] cursor-pointer w-11 h-11 rounded-full hover:bg-[#F3EDE2] flex items-center justify-center transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex bg-[#F3EDE2] p-1 rounded-2xl border border-[#E7DFD1]">
              <button
                type="button"
                onClick={() => setProfileTab("details")}
                className={`flex-1 min-h-[44px] py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  profileTab === "details"
                    ? "bg-white text-[#1C1815] shadow-xs"
                    : "text-[#6B625A] hover:text-[#1C1815]"
                }`}
              >
                Delivery Address
              </button>
              <button
                type="button"
                onClick={() => setProfileTab("orders")}
                className={`flex-1 min-h-[44px] py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  profileTab === "orders"
                    ? "bg-white text-[#1C1815] shadow-xs"
                    : "text-[#6B625A] hover:text-[#1C1815]"
                }`}
              >
                <PackageCheck className="w-3.5 h-3.5 text-[#6E1630]" />
                <span>My Orders ({customerOrders.length})</span>
              </button>
            </div>

            {profileTab === "details" && (
              <div className="space-y-5 text-xs overflow-y-auto pr-1">
                {/* Account Profile Section */}
                <div className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#1C1815]">
                      Account Details
                    </h4>
                    <button
                      type="button"
                      onClick={handleCustomerLogout}
                      aria-label="Logout"
                      className="min-h-[44px] px-3.5 bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] rounded-full hover:bg-[#FEE2E2] inline-flex items-center gap-1.5 text-[11px] font-bold transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>

                  {isPlaceholderName(customerUser?.name) && (
                    <p className="text-[11px] font-semibold text-[#6E1630] bg-[#6E1630]/8 border border-[#6E1630]/20 px-3 py-2 rounded-xl">
                      Please enter your Full Name to complete your TROVELLA profile.
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold block mb-1 text-[#4A423B]">
                        Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="Your Full Name"
                        value={profileNameInput}
                        onChange={(e) => setProfileNameInput(e.target.value)}
                        className="w-full min-h-[44px] p-3 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1 text-[#4A423B]">
                        Email (Optional)
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-[#8C8177] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          placeholder="name@example.com"
                          value={profileEmail}
                          onChange={(e) => setProfileEmail(e.target.value)}
                          className="w-full min-h-[44px] pl-9 pr-3 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = profileNameInput.trim();
                      if (trimmed.length < 2 || isPlaceholderName(trimmed)) {
                        showToast("Please enter your real full name.", "error");
                        return;
                      }
                      if (
                        profileEmail.trim() &&
                        !/^\S+@\S+\.\S+$/.test(profileEmail.trim())
                      ) {
                        showToast("Please enter a valid email address.", "error");
                        return;
                      }
                      const updated = {
                        ...customerUser,
                        name: trimmed,
                        email: profileEmail.trim(),
                      };
                      setCustomerUser(updated);
                      localStorage.setItem(
                        "trovella_customer",
                        JSON.stringify(updated)
                      );
                      if (customerUser?.phone) {
                        localStorage.setItem(
                          getAccountStorageKey(customerUser.phone),
                          JSON.stringify(updated)
                        );
                      }
                      showToast("Profile updated successfully!", "success");
                    }}
                    className="w-full min-h-[44px] bg-[#1C1815] hover:bg-[#6E1630] text-white py-2.5 rounded-full font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    Save Profile
                  </button>
                </div>

                {/* Multi-Address Book Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wider text-[#1C1815]">
                        Address Book ({savedAddresses.length})
                      </h4>
                      <p className="text-[11px] text-[#6B625A]">
                        Save Home, Office &amp; Gifting addresses for 1-click checkout
                      </p>
                    </div>
                    {!isAddressFormOpen && (
                      <button
                        type="button"
                        onClick={() => openAddressForm()}
                        className="min-h-[44px] px-3.5 rounded-full bg-[#6E1630] hover:bg-[#541024] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition inline-flex items-center gap-1.5 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Address
                      </button>
                    )}
                  </div>

                  {isAddressFormOpen && (
                    <form
                      onSubmit={handleSaveAddressForm}
                      className="bg-white p-4 rounded-2xl border-2 border-[#C69C53] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#6E1630] uppercase tracking-wider">
                          {editingAddressId ? "Edit Address" : "Add New Address"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddressFormOpen(false);
                            setEditingAddressId(null);
                            setAddressFormError("");
                          }}
                          className="text-xs font-bold text-[#6B625A] hover:text-[#1C1815] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="flex gap-2">
                        {(["Home", "Office", "Other"] as AddressLabel[]).map(
                          (lbl) => (
                            <button
                              key={lbl}
                              type="button"
                              onClick={() =>
                                setAddressForm({ ...addressForm, label: lbl })
                              }
                              className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold border transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                                addressForm.label === lbl
                                  ? "bg-[#6E1630] text-white border-[#6E1630]"
                                  : "bg-[#FAF7F2] text-[#4A423B] border-[#E7DFD1]"
                              }`}
                            >
                              {lbl === "Home" ? (
                                <HomeIcon className="w-3.5 h-3.5" />
                              ) : lbl === "Office" ? (
                                <Briefcase className="w-3.5 h-3.5" />
                              ) : (
                                <MapPin className="w-3.5 h-3.5" />
                              )}
                              <span>{lbl}</span>
                            </button>
                          )
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold block mb-1 text-[#4A423B]">
                            Receiver Full Name
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Receiver Name"
                            value={addressForm.receiverName}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                receiverName: e.target.value,
                              })
                            }
                            className="w-full min-h-[44px] p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1 text-[#4A423B]">
                            Receiver Phone
                          </label>
                          <input
                            type="tel"
                            maxLength={10}
                            required
                            placeholder="10-digit mobile"
                            value={addressForm.receiverPhone}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                receiverPhone: e.target.value.replace(/\D/g, ""),
                              })
                            }
                            className="w-full min-h-[44px] p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="font-bold block mb-1 text-[#4A423B]">
                          Full Address
                        </label>
                        <textarea
                          rows={2}
                          required
                          placeholder="Flat, Building, Street, Landmark..."
                          value={addressForm.address}
                          onChange={(e) =>
                            setAddressForm({
                              ...addressForm,
                              address: e.target.value,
                            })
                          }
                          className="w-full p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold block mb-1 text-[#4A423B]">
                            Pincode
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            required
                            placeholder="6-digit Pincode"
                            value={addressForm.pincode}
                            onChange={async (e) => {
                              const val = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6);
                              setAddressForm((prev) => ({
                                ...prev,
                                pincode: val,
                              }));
                              if (/^[1-9]\d{5}$/.test(val)) {
                                let foundCity = "";
                                try {
                                  const res = await fetch(
                                    `https://api.postalpincode.in/pincode/${val}`
                                  );
                                  if (res.ok) {
                                    const data = await res.json();
                                    const po = data?.[0]?.PostOffice?.[0];
                                    if (po) {
                                      foundCity = String(
                                        po.District || po.Block || po.Name || ""
                                      ).trim();
                                    }
                                  }
                                } catch {}
                                if (!foundCity) {
                                  foundCity =
                                    getFallbackLocationForPincode(val)?.city || "";
                                }
                                if (foundCity) {
                                  setAddressForm((prev) =>
                                    prev.pincode === val
                                      ? { ...prev, city: foundCity }
                                      : prev
                                  );
                                }
                              }
                            }}
                            className="w-full min-h-[44px] p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-1 text-[#4A423B]">
                            City
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="City"
                            value={addressForm.city}
                            onChange={(e) =>
                              setAddressForm({
                                ...addressForm,
                                city: e.target.value,
                              })
                            }
                            className="w-full min-h-[44px] p-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2 text-xs font-semibold text-[#4A423B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addressForm.isDefault}
                          onChange={(e) =>
                            setAddressForm({
                              ...addressForm,
                              isDefault: e.target.checked,
                            })
                          }
                          className="accent-[#6E1630] w-4 h-4 rounded"
                        />
                        <span>Set as Default delivery address</span>
                      </label>

                      {addressFormError && (
                        <p className="text-[11px] text-[#B91C1C] font-semibold">
                          {addressFormError}
                        </p>
                      )}

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddressFormOpen(false);
                            setEditingAddressId(null);
                            setAddressFormError("");
                          }}
                          className="w-1/3 min-h-[44px] bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#4A423B] border border-[#E7DFD1] rounded-full font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="w-2/3 min-h-[44px] bg-[#6E1630] hover:bg-[#541024] text-white rounded-full font-bold uppercase tracking-wider cursor-pointer transition"
                        >
                          {editingAddressId ? "Update Address" : "Save Address"}
                        </button>
                      </div>
                    </form>
                  )}

                  {savedAddresses.length === 0 && !isAddressFormOpen ? (
                    <div className="text-center py-8 px-4 bg-white rounded-2xl border border-[#E7DFD1] space-y-2.5">
                      <MapPin className="w-7 h-7 text-[#8C6D46] mx-auto" />
                      <p className="text-xs font-bold text-[#1C1815]">
                        No saved addresses yet
                      </p>
                      <p className="text-[11px] text-[#6B625A]">
                        Add your Home or Office address for effortless 1-click checkout.
                      </p>
                      <button
                        type="button"
                        onClick={() => openAddressForm()}
                        className="min-h-[44px] px-5 bg-[#1C1815] hover:bg-[#6E1630] text-white rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition"
                      >
                        + Add Your First Address
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {savedAddresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`p-3.5 rounded-2xl border bg-white space-y-2.5 ${
                            addr.isDefault
                              ? "border-[#C69C53] ring-1 ring-[#C69C53]/30"
                              : "border-[#E7DFD1]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#F3EDE2] text-[#1C1815]">
                                  {addr.label === "Home" ? (
                                    <HomeIcon className="w-3 h-3 text-[#6E1630]" />
                                  ) : addr.label === "Office" ? (
                                    <Briefcase className="w-3 h-3 text-[#6E1630]" />
                                  ) : (
                                    <MapPin className="w-3 h-3 text-[#6E1630]" />
                                  )}
                                  {addr.label}
                                </span>
                                {addr.isDefault && (
                                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF3] text-[#15803D] border border-[#BBF7D0]">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="font-bold text-xs text-[#1C1815]">
                                {addr.receiverName} • +91 {addr.receiverPhone}
                              </p>
                              <p className="text-[11px] text-[#5A5149] leading-relaxed">
                                {addr.address}, {addr.city} – {addr.pincode}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#EFE8DC]">
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={() => handleSetDefaultAddress(addr.id)}
                                className="min-h-[44px] px-3 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] text-[11px] font-bold text-[#1C1815] cursor-pointer transition"
                              >
                                Set as Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openAddressForm(addr)}
                              className="min-h-[44px] px-3 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] text-[11px] font-bold text-[#6E1630] cursor-pointer transition inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="min-h-[44px] px-3 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[11px] font-bold text-[#B91C1C] cursor-pointer transition inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {profileTab === "orders" && (
              <div className="space-y-4 overflow-y-auto max-h-[380px] pr-1">
                {loadingOrders ? (
                  <div className="text-center py-16 text-xs text-[#6B625A] font-semibold">
                    <Clock className="w-6 h-6 mx-auto mb-2 animate-spin text-[#6E1630]" />
                    Fetching your orders...
                  </div>
                ) : customerOrders.length === 0 ? (
                  <div className="text-center py-14 space-y-2 bg-white rounded-2xl border border-[#E7DFD1]">
                    <ShoppingBag className="w-10 h-10 text-[#8C6D46] mx-auto" />
                    <p className="text-xs font-semibold text-[#1C1815]">
                      No orders placed yet
                    </p>
                    <p className="text-[11px] text-[#6B625A]">
                      Your purchased jewels will appear here.
                    </p>
                  </div>
                ) : (
                  customerOrders.map((ord) => {
                    const currentStageIdx = getStageIndex(
                      ord.status || "Order Placed"
                    );
                    const isCancellable = [
                      "Order Placed",
                      "Pending",
                      "Processing",
                    ].includes(ord.status);
                    const isReturnable = ord.status === "Delivered";
                    const trackingCode = ord.tracking_awb || ord.tracking_number;

                    return (
                      <div
                        key={ord.id}
                        className="p-4 bg-white rounded-2xl border border-[#E7DFD1] space-y-3.5 text-xs shadow-2xs"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-mono text-[#6B625A] font-bold">
                              Order ID #{ord.id}
                            </span>
                            <h4 className="font-bold text-[#1C1815] mt-0.5">
                              {formatPrice(ord.total_amount, safeCurrency)} •{" "}
                              {ord.payment_method}
                            </h4>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                              ord.status === "Delivered"
                                ? "bg-[#ECFDF3] text-[#15803D] border border-[#BBF7D0]"
                                : ord.status === "Shipped / In Transit"
                                ? "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]"
                                : ord.status === "Cancelled"
                                ? "bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]"
                                : "bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]"
                            }`}
                          >
                            {ord.status || "Order Placed"}
                          </span>
                        </div>

                        {ord.status !== "Cancelled" &&
                          ord.status !== "Return Requested" && (
                            <div className="bg-[#FAF7F2] p-3.5 rounded-xl border border-[#E7DFD1]">
                              <div className="flex items-center justify-between relative">
                                <div className="absolute left-2 right-2 top-3 h-0.5 bg-[#E7DFD1] z-0" />
                                <div
                                  className="absolute left-2 top-3 h-0.5 bg-[#15803D] z-0 transition-all duration-500"
                                  style={{
                                    width: `${
                                      (currentStageIdx /
                                        (trackingStages.length - 1)) *
                                      95
                                    }%`,
                                  }}
                                />

                                {trackingStages.map((stg, sIdx) => {
                                  const isCompleted = sIdx <= currentStageIdx;
                                  return (
                                    <div
                                      key={sIdx}
                                      className="flex flex-col items-center z-10 space-y-1"
                                    >
                                      <div
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                                          isCompleted
                                            ? "bg-[#15803D] text-white"
                                            : "bg-white text-[#8C8177] border border-[#E7DFD1]"
                                        }`}
                                      >
                                        {isCompleted ? (
                                          <Check className="w-3.5 h-3.5" />
                                        ) : (
                                          sIdx + 1
                                        )}
                                      </div>
                                      <span
                                        className={`text-[9px] text-center font-medium ${
                                          isCompleted
                                            ? "text-[#1C1815] font-bold"
                                            : "text-[#8C8177]"
                                        }`}
                                      >
                                        {stg.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                        {trackingCode && (
                          <div className="bg-[#EFF6FF] border border-[#BFDBFE] p-3 rounded-xl flex items-center justify-between gap-2">
                            <div className="text-[11px] text-[#1E3A8A]">
                              <span className="font-bold">
                                Courier:{" "}
                                {ord.courier_name || "BlueDart / Delhivery"}
                              </span>
                              <p className="text-[10px] text-[#1D4ED8] font-mono">
                                AWB: {trackingCode}
                              </p>
                            </div>
                            {ord.tracking_url && (
                              <a
                                href={ord.tracking_url}
                                target="_blank"
                                rel="noreferrer"
                                className="min-h-[36px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-3.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shrink-0 transition"
                              >
                                Live Map <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        )}

                        <div className="divide-y divide-[#EFE8DC] bg-[#FAF7F2] p-3 rounded-xl border border-[#E7DFD1]">
                          {ord.items?.map(
                            (item: any, idx: number) =>
                              item.title && (
                                <div
                                  key={idx}
                                  className="py-1.5 flex items-center justify-between text-[11px]"
                                >
                                  <span className="font-medium text-[#1C1815] truncate max-w-[200px]">
                                    {item.title}
                                  </span>
                                  <span className="text-[#6B625A] shrink-0 font-medium">
                                    x{item.quantity} (
                                    {formatPrice(
                                      item.price * item.quantity,
                                      safeCurrency
                                    )}
                                    )
                                  </span>
                                </div>
                              )
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <p className="text-[10px] text-[#6B625A] truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#6E1630] shrink-0" />{" "}
                            {ord.address}, {ord.city}
                          </p>

                          <div className="flex gap-2">
                            {isCancellable && (
                              <button
                                type="button"
                                onClick={() => setCancelModalOrderId(ord.id)}
                                className="min-h-[36px] px-3 py-1.5 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] rounded-xl text-[10px] font-bold uppercase cursor-pointer transition"
                              >
                                Cancel Order
                              </button>
                            )}

                            {isReturnable && (
                              <button
                                type="button"
                                onClick={() => setReturnModalOrderId(ord.id)}
                                className="min-h-[36px] px-3 py-1.5 bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] rounded-xl text-[10px] font-bold uppercase cursor-pointer transition flex items-center gap-1"
                              >
                                <ReturnIcon className="w-3 h-3" /> Return Order
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CANCEL REASON MODAL */}
      {cancelModalOrderId && (
        <div
          onClick={() => setCancelModalOrderId(null)}
          className="fixed inset-0 z-[60] bg-[#1C1815]/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] text-[#1C1815] rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E7DFD1] space-y-4"
          >
            <h3 className="font-serif font-bold text-xl text-[#1C1815]">
              Cancel Order
            </h3>
            <p className="text-xs text-[#6B625A]">
              Please let us know why you are cancelling this order:
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Ordered by mistake, delivery address change..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOrderId(null)}
                className="flex-1 min-h-[44px] bg-white hover:bg-[#F3EDE2] text-[#1C1815] border border-[#E7DFD1] py-2.5 rounded-full text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleCustomerCancelOrder(cancelModalOrderId)}
                className="flex-1 min-h-[44px] bg-[#B91C1C] hover:bg-[#991B1B] text-white py-2.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RETURN REASON MODAL */}
      {returnModalOrderId && (
        <div
          onClick={() => setReturnModalOrderId(null)}
          className="fixed inset-0 z-[60] bg-[#1C1815]/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] text-[#1C1815] rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E7DFD1] space-y-4"
          >
            <h3 className="font-serif font-bold text-xl text-[#1C1815]">
              Return Order
            </h3>
            <p className="text-xs text-[#6B625A]">
              Please provide a reason for returning this item:
            </p>
            <textarea
              rows={3}
              placeholder="e.g. Size issue, damaged item, exchange preferred..."
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full p-3 bg-white border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReturnModalOrderId(null)}
                className="flex-1 min-h-[44px] bg-white hover:bg-[#F3EDE2] text-[#1C1815] border border-[#E7DFD1] py-2.5 rounded-full text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleCustomerReturnOrder(returnModalOrderId)}
                className="flex-1 min-h-[44px] bg-[#6E1630] hover:bg-[#541024] text-white py-2.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Submit Return
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE SIZE GUIDE MODAL */}
      {isSizeGuideOpen && (
        <div
          onClick={() => setIsSizeGuideOpen(false)}
          className="fixed inset-0 z-[65] bg-[#1C1815]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Jewellery Size Guide"
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] text-[#1C1815] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl border border-[#E7DFD1] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#E7DFD1] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#6E1630]/10 border border-[#6E1630]/20 flex items-center justify-center text-[#6E1630]">
                  <Ruler className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-xl text-[#1C1815]">
                    Jewellery Size Guide
                  </h3>
                  <p className="text-[11px] text-[#6B625A]">
                    Precision fit measurements in mm &amp; cm
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close size guide"
                onClick={() => setIsSizeGuideOpen(false)}
                className="w-11 h-11 rounded-full hover:bg-[#F3EDE2] text-[#6B625A] hover:text-[#1C1815] flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex bg-[#F3EDE2] p-1 rounded-2xl border border-[#E7DFD1]">
              <button
                type="button"
                onClick={() => setSizeGuideTab("rings")}
                className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold transition cursor-pointer ${
                  sizeGuideTab === "rings"
                    ? "bg-white text-[#1C1815] shadow-xs"
                    : "text-[#6B625A] hover:text-[#1C1815]"
                }`}
              >
                Ring Sizes
              </button>
              <button
                type="button"
                onClick={() => setSizeGuideTab("bracelets")}
                className={`flex-1 min-h-[44px] rounded-xl text-xs font-bold transition cursor-pointer ${
                  sizeGuideTab === "bracelets"
                    ? "bg-white text-[#1C1815] shadow-xs"
                    : "text-[#6B625A] hover:text-[#1C1815]"
                }`}
              >
                Bracelets &amp; Cuffs
              </button>
            </div>

            {sizeGuideTab === "rings" ? (
              <div className="overflow-x-auto rounded-2xl border border-[#E7DFD1] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F3EDE2] text-[#1C1815] uppercase tracking-wider text-[10px] font-bold">
                    <tr>
                      <th className="px-4 py-3">India / US</th>
                      <th className="px-4 py-3">Diameter (mm)</th>
                      <th className="px-4 py-3">Circumference (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE8DC] text-[#4A423B]">
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#1C1815]">12 / US 6</td>
                      <td className="px-4 py-2.5">16.5 mm</td>
                      <td className="px-4 py-2.5">5.19 cm</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#1C1815]">14 / US 7</td>
                      <td className="px-4 py-2.5">17.3 mm</td>
                      <td className="px-4 py-2.5">5.44 cm</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#1C1815]">16 / US 8</td>
                      <td className="px-4 py-2.5">18.1 mm</td>
                      <td className="px-4 py-2.5">5.70 cm</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#1C1815]">18 / US 9</td>
                      <td className="px-4 py-2.5">19.0 mm</td>
                      <td className="px-4 py-2.5">5.95 cm</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#E7DFD1] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F3EDE2] text-[#1C1815] uppercase tracking-wider text-[10px] font-bold">
                    <tr>
                      <th className="px-4 py-3">Fit Size</th>
                      <th className="px-4 py-3">Wrist (cm)</th>
                      <th className="px-4 py-3">Length / Dia (mm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE8DC] text-[#4A423B]">
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#1C1815]">Small (S)</td>
                      <td className="px-4 py-2.5">14.0 – 15.2 cm</td>
                      <td className="px-4 py-2.5">160 mm / 54 mm cuff</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#1C1815]">Medium (M)</td>
                      <td className="px-4 py-2.5">15.3 – 16.5 cm</td>
                      <td className="px-4 py-2.5">175 mm / 58 mm cuff</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-bold text-[#1C1815]">Large (L)</td>
                      <td className="px-4 py-2.5">16.6 – 18.0 cm</td>
                      <td className="px-4 py-2.5">190 mm / 62 mm cuff</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-[#F3EDE2]/75 border border-[#E2D8C8] text-xs text-[#4A423B] space-y-1">
              <p className="font-bold text-[#1C1815] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#6E1630]" />
                At-Home Measurement Tip
              </p>
              <p className="leading-relaxed text-[11px]">
                Wrap a thin strip of paper snugly around your finger or wrist,
                mark where the ends meet, and measure against a ruler in mm or
                cm. Between two sizes? Choose the larger fit for all-day comfort.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(false)}
              className="w-full min-h-[44px] bg-[#1C1815] hover:bg-[#6E1630] text-[#FAF7F2] rounded-full text-xs font-bold uppercase tracking-[0.18em] cursor-pointer transition"
            >
              Got It
            </button>
          </div>
        </div>
      )}

      {/* SUBTLE FLOATING WHATSAPP CONCIERGE */}
      {!isCartOpen &&
        !isCheckoutOpen &&
        !selectedProduct &&
        !isAuthModalOpen &&
        !isProfileModalOpen &&
        !isSizeGuideOpen && (
          <a
            href="https://wa.me/918707238011?text=Hi%20TROVELLA%2C%20I%20need%20help%20with%20my%20order"
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with TROVELLA WhatsApp Concierge"
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 h-12 w-12 sm:w-auto sm:px-4 rounded-full bg-[#1C1815] hover:bg-[#6E1630] text-[#FAF7F2] border border-[#C69C53]/60 shadow-[0_10px_28px_rgba(28,24,21,0.22)] flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5"
          >
            <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0" />
            <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider">
              Concierge
            </span>
          </a>
        )}

      {/* LUXURY FOOTER */}
      <Footer onSelectCategory={(cat) => selectCategoryAndScroll(cat)} />
    </div>
  );
}
