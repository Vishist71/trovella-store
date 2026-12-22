"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  ShoppingBag,
  Gem,
  Tag,
  Image as ImageIcon,
  Menu,
  X,
  RefreshCw,
  ExternalLink,
  LogOut,
  Search,
  Download,
  Printer,
  MessageCircle,
  Truck,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Plus,
  Minus,
  Edit3,
  Trash2,
  Copy,
  Check,
  Package,
  IndianRupee,
  Clock,
  TrendingUp,
  ChevronRight,
  Lock,
  Sparkles,
  Camera,
  MapPin,
  Gift,
  CreditCard,
} from "lucide-react";

// 🔐 Authorized Admin Emails List
const ALLOWED_ADMIN_EMAILS = ["vishistagrahari379@gmail.com"];

function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.toLowerCase().trim();
  return ALLOWED_ADMIN_EMAILS.some(
    (adm) => adm.toLowerCase().trim() === normalized
  );
}

const COURIER_PARTNERS = [
  "Delhivery",
  "Shiprocket",
  "BlueDart",
  "India Post",
  "Other",
] as const;

const ORDER_STATUSES = [
  "Order Placed",
  "Packed & Ready",
  "Shipped / In Transit",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Return Requested",
  "Returned",
] as const;

const DEFAULT_JEWEL_IMAGE =
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80";

type RecordId = string | number;

interface AdminOrder {
  id: RecordId;
  created_at?: string | null;
  customer_name?: string | null;
  phone?: string | null;
  customer_phone?: string | null;
  address?: string | null;
  shipping_address?: string | null;
  city?: string | null;
  pincode?: string | null;
  payment_method?: string | null;
  total_amount?: number | string | null;
  total?: number | string | null;
  items?: unknown;
  status?: string | null;
  tracking_number?: string | null;
  tracking_awb?: string | null;
  courier_name?: string | null;
  tracking_url?: string | null;
  coupon_applied?: string | null;
  discount_amount?: number | string | null;
  return_reason?: string | null;
  cancellation_reason?: string | null;
  gift_note?: string | null;
  giftNote?: string | null;
  note?: string | null;
}

interface AdminProduct {
  id: RecordId;
  name?: string | null;
  title?: string | null;
  price: number;
  mrp?: number | null;
  original_price?: number | null;
  stock?: number | null;
  in_stock?: boolean | null;
  is_in_stock?: boolean | null;
  category?: string | null;
  image?: string | null;
  image_url?: string | null;
  description?: string | null;
}

interface AdminCoupon {
  id: RecordId;
  code: string;
  discount_type?: string | null;
  discount_value?: number | null;
  discount_percent?: number | null;
  discount_amount?: number | null;
  discount?: number | null;
  min_order_amount?: number | null;
  min_order_value?: number | null;
  is_active?: boolean | null;
}

interface AdminBanner {
  id: RecordId;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  tag?: string | null;
  category_target?: string | null;
  image_url: string;
  is_active?: boolean | null;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  return "Unknown error";
}

function formatOrderDate(
  createdAt?: string | null,
  includeTime = true
): string {
  if (!createdAt) return "Recent";
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return "Recent";
  if (includeTime) {
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

interface OrderItemParsed {
  id?: string | number;
  product_id?: string | number;
  title: string;
  price: number;
  quantity: number;
  image_url?: string;
}

function parseOrderItems(rawItems: unknown): OrderItemParsed[] {
  if (!rawItems) return [];
  let list: unknown = rawItems;
  if (typeof rawItems === "string") {
    try {
      list = JSON.parse(rawItems);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
    .map((entry) => {
      const candidateImg = [
        entry.image_url,
        entry.image,
        entry.img,
        entry.thumbnail,
      ].find((val) => typeof val === "string" && val.trim().length > 0);
      return {
        id: (entry.id as string | number | undefined) ?? undefined,
        product_id:
          (entry.product_id as string | number | undefined) ?? undefined,
        title: String(entry.title || entry.name || "Fine Jewellery Piece"),
        price: Number(entry.price) || 0,
        quantity: Math.max(1, Number(entry.quantity) || 1),
        image_url:
          typeof candidateImg === "string" ? candidateImg.trim() : undefined,
      };
    });
}

function getSafeImageUrl(url?: string | null): string | null {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  ) {
    return trimmed;
  }
  return null;
}

function resolveOrderItemImage(
  item: OrderItemParsed,
  catalogProducts: AdminProduct[]
): string {
  const directImg = getSafeImageUrl(item.image_url);
  if (directImg) return directImg;

  const itemId = item.product_id ?? item.id;
  if (itemId !== undefined && itemId !== null && String(itemId).trim() !== "") {
    const idMatch = catalogProducts.find(
      (p) => String(p.id) === String(itemId)
    );
    const idImg = getSafeImageUrl(idMatch?.image_url || idMatch?.image);
    if (idImg) return idImg;
  }

  const normalizedTitle = item.title.trim().toLowerCase();
  if (normalizedTitle) {
    const exactMatch = catalogProducts.find((p) => {
      const pName = String(p.name || p.title || "")
        .trim()
        .toLowerCase();
      return pName === normalizedTitle;
    });
    const exactImg = getSafeImageUrl(exactMatch?.image_url || exactMatch?.image);
    if (exactImg) return exactImg;

    if (normalizedTitle.length >= 4) {
      const partialMatch = catalogProducts.find((p) => {
        const pName = String(p.name || p.title || "")
          .trim()
          .toLowerCase();
        return (
          pName.length >= 4 &&
          (pName.includes(normalizedTitle) || normalizedTitle.includes(pName))
        );
      });
      const partialImg = getSafeImageUrl(
        partialMatch?.image_url || partialMatch?.image
      );
      if (partialImg) return partialImg;
    }
  }

  return DEFAULT_JEWEL_IMAGE;
}

function isPrepaidOrder(paymentMethod?: string | null): boolean {
  const pm = String(paymentMethod || "").toLowerCase();
  if (!pm) return false;
  if (pm.includes("cod") || pm.includes("cash on delivery")) return false;
  return (
    pm.includes("prepaid") ||
    pm.includes("online") ||
    pm.includes("upi") ||
    pm.includes("card") ||
    pm.includes("razorpay")
  );
}

function getStatusBadgeClasses(status?: string | null): string {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Shipped / In Transit":
    case "Out for Delivery":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "Packed & Ready":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Cancelled":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "Return Requested":
    case "Returned":
      return "bg-amber-50 text-amber-800 border-amber-200";
    default:
      return "bg-[#FAF7F2] text-[#6E1630] border-[#E2D6C3]";
  }
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AdminDashboard() {
  // Auth & Access Gate State
  const [authChecking, setAuthChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  // Login Form States
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard Layout, Tab & Filter States
  const [activeTab, setActiveTab] = useState<
    "orders" | "catalog" | "coupons" | "banners"
  >("orders");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState<string>("All");
  const [paymentFilter, setPaymentFilter] = useState<"All" | "Prepaid" | "COD">(
    "All"
  );
  const [dateFilter, setDateFilter] = useState<
    "All" | "Today" | "7Days" | "30Days"
  >("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Toast Feedback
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

  // Confirmation Modal State (for Delete Actions)
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: "product" | "coupon" | "banner";
    id: RecordId;
    label: string;
  } | null>(null);
  const [isDeletingItem, setIsDeletingItem] = useState(false);

  // Order Details Drawer & Print Slip Modal States
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [printOrder, setPrintOrder] = useState<AdminOrder | null>(null);

  // Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null
  );
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pOriginalPrice, setPOriginalPrice] = useState("");
  const [pStock, setPStock] = useState("10");
  const [pCategory, setPCategory] = useState("Necklaces");
  const [pImage, setPImage] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pImageError, setPImageError] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isUploadingProductImage, setIsUploadingProductImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Catalog Search, Filters & Inline Stock Loading
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState("All");
  const [stockStatusFilter, setStockStatusFilter] = useState<
    "All" | "InStock" | "LowStock" | "OutOfStock"
  >("All");
  const [updatingStockId, setUpdatingStockId] = useState<RecordId | null>(null);

  // Coupon Modal State
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<AdminCoupon | null>(null);
  const [cCode, setCCode] = useState("");
  const [cDiscount, setCDiscount] = useState("");
  const [cMinOrder, setCMinOrder] = useState("");
  const [cType, setCType] = useState<"percent" | "flat">("percent");
  const [isSavingCoupon, setIsSavingCoupon] = useState(false);
  const [copiedCouponId, setCopiedCouponId] = useState<RecordId | null>(null);

  // Banner Modal State
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<AdminBanner | null>(null);
  const [bTitle, setBTitle] = useState("");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bDescription, setBDescription] = useState("");
  const [bTag, setBTag] = useState("Festive Special");
  const [bCategoryTarget, setBCategoryTarget] = useState("Necklaces");
  const [bImageUrl, setBImageUrl] = useState("");
  const [bImageError, setBImageError] = useState(false);
  const [isSavingBanner, setIsSavingBanner] = useState(false);
  const [isUploadingBannerImage, setIsUploadingBannerImage] = useState(false);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  // Tracking AWB & Courier State
  const [editingAwbOrderId, setEditingAwbOrderId] = useState<RecordId | null>(
    null
  );
  const [awbInput, setAwbInput] = useState("");
  const [courierInput, setCourierInput] = useState<string>("Delhivery");

  // Fetch Admin Data
  const fetchData = async () => {
    setLoading(true);
    setIsSyncing(true);
    try {
      const { data: oData } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (oData) {
        const typedOrders = oData as AdminOrder[];
        setOrders(typedOrders);
        setSelectedOrder((prev) =>
          prev ? typedOrders.find((o) => o.id === prev.id) || prev : null
        );
      }

      const { data: pData } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: false });
      if (pData) setProducts(pData);

      const { data: cData } = await supabase
        .from("coupons")
        .select("*")
        .order("id", { ascending: false });
      if (cData) setCoupons(cData);

      const { data: bData } = await supabase
        .from("banners")
        .select("*")
        .order("id", { ascending: false });
      if (bData) setBanners(bData);
    } catch (err) {
      console.error("Admin Fetch Error:", err);
      showToast("Failed to sync some records from database.", "error");
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  };

  // 1. Check Authentication & Whitelist Verification on Load
  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      setAuthChecking(true);
      setLoginError("");
      try {
        const sessionResult = await Promise.race([
          supabase.auth.getSession(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
        ]);
        if (!active) return;
        const user = sessionResult?.data?.session?.user;

        if (user) {
          if (isAuthorizedAdminEmail(user.email)) {
            setCurrentUserEmail(user.email || null);
            setIsAdmin(true);
            setAuthChecking(false);
            await fetchData();
          } else {
            await supabase.auth.signOut();
            if (!active) return;
            setCurrentUserEmail(null);
            setIsAdmin(false);
            setLoginError("Unauthorized admin account");
          }
        } else {
          setCurrentUserEmail(null);
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("Auth check error:", err);
        if (active) setIsAdmin(false);
      } finally {
        if (active) setAuthChecking(false);
      }
    };

    void verifySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      const sessionUser = session?.user;
      if (sessionUser) {
        if (isAuthorizedAdminEmail(sessionUser.email)) {
          setCurrentUserEmail(sessionUser.email || null);
          setIsAdmin(true);
          setLoginError("");
        } else {
          await supabase.auth.signOut();
          if (!active) return;
          setCurrentUserEmail(null);
          setIsAdmin(false);
          setLoginError("Unauthorized admin account");
        }
      } else {
        setCurrentUserEmail(null);
        setIsAdmin(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);

    const cleanEmail = emailInput.trim().toLowerCase();

    if (!isAuthorizedAdminEmail(cleanEmail)) {
      setLoginError("Unauthorized admin account");
      setIsLoggingIn(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: passwordInput,
      });

      if (error) {
        setLoginError(error.message || "Invalid Email or Password");
      } else if (data?.user) {
        if (!isAuthorizedAdminEmail(data.user.email)) {
          await supabase.auth.signOut();
          setIsAdmin(false);
          setCurrentUserEmail(null);
          setLoginError("Unauthorized admin account");
          return;
        }
        setCurrentUserEmail(data.user.email || cleanEmail);
        setIsAdmin(true);
        await fetchData();
      }
    } catch (err: unknown) {
      setLoginError(getErrorMessage(err) || "An error occurred during login.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setCurrentUserEmail(null);
    setEmailInput("");
    setPasswordInput("");
    setSelectedOrder(null);
    setPrintOrder(null);
  };

  // 2. Upload Images to Supabase Storage (product-images bucket)
  const uploadToSupabaseStorage = async (
    file: File,
    folder: "products" | "banners"
  ) => {
    const fileExt = file.name.split(".").pop() || "jpg";
    const fileName = `${folder}-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(filePath, file, { cacheControl: "3600", upsert: false });

    if (error) {
      showToast("Image upload failed: " + error.message, "error");
      return null;
    }

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingProductImage(true);
    try {
      const url = await uploadToSupabaseStorage(file, "products");
      if (url) {
        setPImage(url);
        setPImageError(false);
        showToast("Product photo uploaded.", "success");
      }
    } finally {
      setIsUploadingProductImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleBannerImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingBannerImage(true);
    try {
      const url = await uploadToSupabaseStorage(file, "banners");
      if (url) {
        setBImageUrl(url);
        setBImageError(false);
        showToast("Banner image uploaded.", "success");
      }
    } finally {
      setIsUploadingBannerImage(false);
      if (bannerFileInputRef.current) bannerFileInputRef.current.value = "";
    }
  };

  const handleOpenProductModal = (prod: AdminProduct | null = null) => {
    setPImageError(false);
    if (prod) {
      setEditingProduct(prod);
      setPName(prod.name || prod.title || "");
      setPPrice(prod.price?.toString() || "");
      setPOriginalPrice(
        (prod.mrp || prod.original_price || prod.price)?.toString() || ""
      );
      setPStock((prod.stock ?? (prod.in_stock ? 10 : 0)).toString());
      setPCategory(prod.category || "Necklaces");
      setPImage(prod.image_url || prod.image || "");
      setPDescription(prod.description || "");
    } else {
      setEditingProduct(null);
      setPName("");
      setPPrice("");
      setPOriginalPrice("");
      setPStock("10");
      setPCategory("Necklaces");
      setPImage("");
      setPDescription("");
    }
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice) {
      showToast("Please fill Product Name and Price.", "error");
      return;
    }

    setIsSavingProduct(true);
    const stockVal = Number(pStock) || 0;
    const isAvail = stockVal > 0;
    const finalImage = pImage.trim() || DEFAULT_JEWEL_IMAGE;
    const priceNum = Number(pPrice) || 0;
    const mrpNum = Number(pOriginalPrice) || priceNum;

    const payload = {
      name: pName.trim(),
      title: pName.trim(),
      price: priceNum,
      mrp: mrpNum,
      original_price: mrpNum,
      stock: stockVal,
      in_stock: isAvail,
      is_in_stock: isAvail,
      category: pCategory || "Necklaces",
      image: finalImage,
      image_url: finalImage,
      description: pDescription.trim(),
    };

    try {
      if (editingProduct?.id) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === editingProduct.id ? { ...p, ...payload } : p
          )
        );
        setIsProductModalOpen(false);

        const { error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingProduct.id);

        if (error) {
          showToast("Update error: " + error.message, "error");
          fetchData();
        } else {
          showToast("Product updated live on storefront.", "success");
        }
      } else {
        const { data, error } = await supabase
          .from("products")
          .insert([payload])
          .select();

        if (error) {
          showToast("Database insert failed: " + error.message, "error");
        } else if (data && data[0]) {
          setProducts((prev) => [data[0], ...prev]);
          setIsProductModalOpen(false);
          showToast("New product published to storefront!", "success");
        } else {
          await fetchData();
          setIsProductModalOpen(false);
          showToast("New product published to storefront!", "success");
        }
      }
    } catch (err: unknown) {
      showToast("Error saving product: " + getErrorMessage(err), "error");
    } finally {
      setIsSavingProduct(false);
    }
  };

  const toggleStockStatus = async (prod: AdminProduct) => {
    const isCurrentlyIn =
      prod.in_stock === true ||
      prod.is_in_stock === true ||
      Number(prod.stock) > 0;

    const newStock = isCurrentlyIn ? 0 : 10;
    const newInStock = !isCurrentlyIn;

    setProducts((prev) =>
      prev.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              stock: newStock,
              in_stock: newInStock,
              is_in_stock: newInStock,
            }
          : p
      )
    );

    const { error } = await supabase
      .from("products")
      .update({
        stock: newStock,
        in_stock: newInStock,
        is_in_stock: newInStock,
      })
      .eq("id", prod.id);

    if (error) {
      showToast("Failed to update stock: " + error.message, "error");
      fetchData();
    } else {
      showToast(
        newInStock ? "Marked In Stock." : "Marked Out of Stock.",
        "info"
      );
    }
  };

  const adjustProductStock = async (prod: AdminProduct, delta: number) => {
    const isCurrentlyIn =
      prod.in_stock === true ||
      prod.is_in_stock === true ||
      (prod.stock !== undefined &&
        prod.stock !== null &&
        Number(prod.stock) > 0);
    const currentStock = isCurrentlyIn ? Number(prod.stock ?? 10) : 0;
    const newStock = Math.max(0, currentStock + delta);
    if (newStock === currentStock) return;
    const newInStock = newStock > 0;

    setUpdatingStockId(prod.id);
    setProducts((prev) =>
      prev.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              stock: newStock,
              in_stock: newInStock,
              is_in_stock: newInStock,
            }
          : p
      )
    );

    try {
      const { error } = await supabase
        .from("products")
        .update({
          stock: newStock,
          in_stock: newInStock,
          is_in_stock: newInStock,
        })
        .eq("id", prod.id);

      if (error) {
        showToast("Failed to update stock: " + error.message, "error");
        fetchData();
      } else {
        showToast(
          `${prod.name || prod.title || "Product"} stock → ${newStock}`,
          "success"
        );
      }
    } finally {
      setUpdatingStockId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setIsDeletingItem(true);

    try {
      if (confirmDelete.kind === "product") {
        const { error } = await supabase
          .from("products")
          .delete()
          .eq("id", confirmDelete.id);
        if (error) throw error;
        setProducts((prev) => prev.filter((p) => p.id !== confirmDelete.id));
        showToast("Product deleted.", "info");
      } else if (confirmDelete.kind === "coupon") {
        const { error } = await supabase
          .from("coupons")
          .delete()
          .eq("id", confirmDelete.id);
        if (error) throw error;
        setCoupons((prev) => prev.filter((c) => c.id !== confirmDelete.id));
        showToast("Coupon deleted.", "info");
      } else if (confirmDelete.kind === "banner") {
        const { error } = await supabase
          .from("banners")
          .delete()
          .eq("id", confirmDelete.id);
        if (error) throw error;
        setBanners((prev) => prev.filter((b) => b.id !== confirmDelete.id));
        showToast("Banner deleted.", "info");
      }
      setConfirmDelete(null);
    } catch (err: unknown) {
      showToast("Delete failed: " + getErrorMessage(err), "error");
    } finally {
      setIsDeletingItem(false);
    }
  };

  const generateRandomCouponCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "TROV";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCCode(code);
  };

  const handleCopyCouponCode = async (coupon: AdminCoupon) => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopiedCouponId(coupon.id);
      showToast(`Copied ${coupon.code} to clipboard.`, "success");
      setTimeout(() => {
        setCopiedCouponId((prev) => (prev === coupon.id ? null : prev));
      }, 1800);
    } catch {
      showToast("Could not copy coupon code.", "error");
    }
  };

  const handleOpenCouponModal = (coupon: AdminCoupon | null = null) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setCCode(coupon.code || "");
      const isPercent =
        coupon.discount_type === "percentage" ||
        coupon.discount_type === "percent" ||
        Number(coupon.discount_percent || 0) > 0;
      setCType(isPercent ? "percent" : "flat");
      const val =
        coupon.discount_value ??
        coupon.discount_percent ??
        coupon.discount_amount ??
        coupon.discount ??
        "";
      setCDiscount(val !== null && val !== undefined ? String(val) : "");
      const minOrd = coupon.min_order_amount ?? coupon.min_order_value ?? 0;
      setCMinOrder(Number(minOrd) > 0 ? String(minOrd) : "");
    } else {
      setEditingCoupon(null);
      setCCode("");
      setCType("percent");
      setCDiscount("");
      setCMinOrder("");
    }
    setIsCouponModalOpen(true);
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = cCode.trim().toUpperCase();
    const discountVal = Number(cDiscount);

    if (!cleanCode || !discountVal) return;

    setIsSavingCoupon(true);
    const isPercent = cType === "percent";
    const payload: Record<string, unknown> = {
      code: cleanCode,
      discount_type: isPercent ? "percentage" : "fixed",
      discount_value: discountVal,
      discount_percent: isPercent ? discountVal : null,
      discount_amount: !isPercent ? discountVal : null,
      discount: discountVal,
      min_order_amount: Number(cMinOrder) || 0,
      min_order_value: Number(cMinOrder) || 0,
      is_active: true,
    };

    try {
      if (editingCoupon?.id) {
        setCoupons((prev) =>
          prev.map((c) =>
            c.id === editingCoupon.id ? ({ ...c, ...payload } as AdminCoupon) : c
          )
        );
        const { error } = await supabase
          .from("coupons")
          .update(payload)
          .eq("id", editingCoupon.id);

        if (error) {
          showToast("Coupon update failed: " + error.message, "error");
          fetchData();
        } else {
          setIsCouponModalOpen(false);
          setEditingCoupon(null);
          setCCode("");
          setCDiscount("");
          setCMinOrder("");
          showToast(`Coupon ${cleanCode} updated!`, "success");
        }
      } else {
        const { data, error } = await supabase
          .from("coupons")
          .insert([payload])
          .select();

        if (error) {
          showToast("Coupon creation failed: " + error.message, "error");
        } else if (data && data[0]) {
          setCoupons((prev) => [data[0], ...prev]);
          setIsCouponModalOpen(false);
          setCCode("");
          setCDiscount("");
          setCMinOrder("");
          showToast(`Coupon ${cleanCode} created!`, "success");
        } else {
          await fetchData();
          setIsCouponModalOpen(false);
          showToast(`Coupon ${cleanCode} created!`, "success");
        }
      }
    } catch (err: unknown) {
      showToast("Error saving coupon: " + getErrorMessage(err), "error");
    } finally {
      setIsSavingCoupon(false);
    }
  };

  const handleOpenBannerModal = (banner: AdminBanner | null = null) => {
    setBImageError(false);
    if (banner) {
      setEditingBanner(banner);
      setBTitle(banner.title || "");
      setBSubtitle(banner.subtitle || "");
      setBDescription(banner.description || "");
      setBTag(banner.tag || "Festive Special");
      setBCategoryTarget(banner.category_target || "Necklaces");
      setBImageUrl(banner.image_url || "");
    } else {
      setEditingBanner(null);
      setBTitle("");
      setBSubtitle("");
      setBDescription("");
      setBTag("Festive Special");
      setBCategoryTarget("Necklaces");
      setBImageUrl("");
    }
    setIsBannerModalOpen(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bImageUrl.trim()) {
      showToast("Please provide a Title and Image URL for the banner.", "error");
      return;
    }

    setIsSavingBanner(true);
    const payload = {
      title: bTitle.trim(),
      subtitle: bSubtitle.trim(),
      description: bDescription.trim(),
      tag: bTag.trim(),
      category_target: bCategoryTarget,
      image_url: bImageUrl.trim(),
      is_active: true,
    };

    try {
      if (editingBanner?.id) {
        setBanners((prev) =>
          prev.map((b) =>
            b.id === editingBanner.id ? ({ ...b, ...payload } as AdminBanner) : b
          )
        );
        const { error } = await supabase
          .from("banners")
          .update(payload)
          .eq("id", editingBanner.id);

        if (error) {
          showToast("Banner update failed: " + error.message, "error");
          fetchData();
        } else {
          setIsBannerModalOpen(false);
          setEditingBanner(null);
          setBTitle("");
          setBSubtitle("");
          setBDescription("");
          setBImageUrl("");
          showToast("Hero banner updated!", "success");
        }
      } else {
        const { data, error } = await supabase
          .from("banners")
          .insert([payload])
          .select();
        if (error) {
          showToast("Banner creation failed: " + error.message, "error");
        } else if (data && data[0]) {
          setBanners((prev) => [data[0], ...prev]);
          setIsBannerModalOpen(false);
          setBTitle("");
          setBSubtitle("");
          setBDescription("");
          setBImageUrl("");
          showToast("Hero banner published!", "success");
        } else {
          await fetchData();
          setIsBannerModalOpen(false);
          showToast("Hero banner published!", "success");
        }
      }
    } catch (err: unknown) {
      showToast("Error saving banner: " + getErrorMessage(err), "error");
    } finally {
      setIsSavingBanner(false);
    }
  };

  const updateOrderStatus = async (orderId: RecordId, status: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    setSelectedOrder((prev) =>
      prev && prev.id === orderId ? { ...prev, status } : prev
    );

    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (error) {
      showToast("Failed to update status: " + error.message, "error");
      fetchData();
    } else {
      showToast(`Order #${String(orderId).slice(0, 8)} → ${status}`, "success");
    }
  };

  const startEditingAwb = (order: AdminOrder) => {
    setEditingAwbOrderId(order.id);
    setAwbInput(order.tracking_awb || order.tracking_number || "");
    const existingCourier = String(order.courier_name || "").trim();
    if (
      COURIER_PARTNERS.some(
        (c) => c.toLowerCase() === existingCourier.toLowerCase()
      )
    ) {
      setCourierInput(existingCourier);
    } else if (existingCourier) {
      setCourierInput("Other");
    } else {
      setCourierInput("Delhivery");
    }
  };

  const saveTrackingAwb = async (orderId: RecordId) => {
    const cleanAwb = awbInput.trim();
    const cleanCourier = courierInput.trim();

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              tracking_number: cleanAwb,
              tracking_awb: cleanAwb,
              courier_name: cleanCourier,
            }
          : o
      )
    );
    setSelectedOrder((prev) =>
      prev && prev.id === orderId
        ? {
            ...prev,
            tracking_number: cleanAwb,
            tracking_awb: cleanAwb,
            courier_name: cleanCourier,
          }
        : prev
    );
    setEditingAwbOrderId(null);

    // Write to existing orders columns (`tracking_number`, `courier_name`), with safe fallback if schema uses `tracking_awb`
    const { error } = await supabase
      .from("orders")
      .update({
        tracking_number: cleanAwb,
        courier_name: cleanCourier || null,
      })
      .eq("id", orderId);

    if (error) {
      const { error: fallbackErr } = await supabase
        .from("orders")
        .update({ tracking_awb: cleanAwb })
        .eq("id", orderId);

      if (fallbackErr) {
        showToast("Failed to save tracking AWB: " + fallbackErr.message, "error");
        fetchData();
        return;
      }
    }

    setAwbInput("");
    showToast("Tracking AWB & courier synced!", "success");
  };

  const buildWhatsAppCustomerLink = (order: AdminOrder): string | null => {
    const rawPhone = String(order.phone || order.customer_phone || "").replace(
      /\D/g,
      ""
    );
    if (rawPhone.length < 10) return null;
    const tenDigit = rawPhone.slice(-10);
    const name = order.customer_name || "there";
    const status = order.status || "Order Placed";
    const awb = order.tracking_awb || order.tracking_number;
    const courier = order.courier_name ? ` via ${order.courier_name}` : "";
    const awbLine = awb ? `\nTracking AWB: ${awb}${courier}` : "";
    const text = `Hi ${name}, update on your TROVELLA Order #${order.id}:\nStatus: ${status}${awbLine}\n\nThank you for choosing TROVELLA Fine Jewellery!`;
    return `https://wa.me/91${tenDigit}?text=${encodeURIComponent(text)}`;
  };

  // Accurate Operational KPIs
  const orderMetrics = useMemo(() => {
    let deliveredRevenue = 0;
    let pendingRevenue = 0;
    let cancelledReturnedRevenue = 0;
    let nonCancelledCount = 0;
    let activeDispatchCount = 0;
    let returnActionCount = 0;

    for (const o of orders) {
      const amt = Number(o.total_amount) || Number(o.total) || 0;
      const st = String(o.status || "Order Placed");

      if (st === "Cancelled" || st === "Returned") {
        cancelledReturnedRevenue += amt;
      } else if (st === "Return Requested") {
        cancelledReturnedRevenue += amt;
        returnActionCount += 1;
      } else if (st === "Delivered") {
        deliveredRevenue += amt;
        nonCancelledCount += 1;
      } else {
        pendingRevenue += amt;
        nonCancelledCount += 1;
        activeDispatchCount += 1;
      }
    }

    const netRevenue = deliveredRevenue + pendingRevenue;
    const aov =
      nonCancelledCount > 0 ? Math.round(netRevenue / nonCancelledCount) : 0;
    const actionNeededCount = activeDispatchCount + returnActionCount;

    return {
      netRevenue,
      deliveredRevenue,
      pendingRevenue,
      cancelledReturnedRevenue,
      actionNeededCount,
      activeDispatchCount,
      returnActionCount,
      aov,
      nonCancelledCount,
    };
  }, [orders]);

  // Low Stock Alerts (stock <= 5) & Out of Stock Breakdown
  const outOfStockProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.in_stock === false ||
          p.is_in_stock === false ||
          Number(p.stock) === 0
      ),
    [products]
  );

  const lowStockAlertProducts = useMemo(
    () =>
      products.filter((p) => {
        const isOut =
          p.in_stock === false ||
          p.is_in_stock === false ||
          Number(p.stock) === 0;
        if (isOut) return true;
        const stockQty = Number(p.stock ?? 10);
        return stockQty <= 5;
      }),
    [products]
  );

  // Filtered Orders (Status + Payment Type + Date + Search)
  const filteredOrders = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const msPerDay = 24 * 60 * 60 * 1000;

    return orders.filter((order) => {
      const matchesStatus =
        orderFilter === "All" ||
        order.status?.toLowerCase() === orderFilter.toLowerCase();

      const prepaid = isPrepaidOrder(order.payment_method);
      const matchesPayment =
        paymentFilter === "All" ||
        (paymentFilter === "Prepaid" && prepaid) ||
        (paymentFilter === "COD" && !prepaid);

      let matchesDate = true;
      if (dateFilter !== "All") {
        const createdMs = order.created_at
          ? new Date(order.created_at).getTime()
          : NaN;
        if (Number.isNaN(createdMs)) {
          matchesDate = false;
        } else if (dateFilter === "Today") {
          matchesDate = createdMs >= startOfToday;
        } else if (dateFilter === "7Days") {
          matchesDate = now.getTime() - createdMs <= 7 * msPerDay;
        } else if (dateFilter === "30Days") {
          matchesDate = now.getTime() - createdMs <= 30 * msPerDay;
        }
      }

      const searchLower = searchQuery.toLowerCase().trim();
      const awbVal = String(order.tracking_awb || order.tracking_number || "");
      const matchesSearch =
        !searchLower ||
        order.customer_name?.toLowerCase().includes(searchLower) ||
        order.phone?.toLowerCase().includes(searchLower) ||
        order.customer_phone?.toLowerCase().includes(searchLower) ||
        order.id?.toString().toLowerCase().includes(searchLower) ||
        order.address?.toLowerCase().includes(searchLower) ||
        order.shipping_address?.toLowerCase().includes(searchLower) ||
        awbVal.toLowerCase().includes(searchLower);

      return matchesStatus && matchesPayment && matchesDate && matchesSearch;
    });
  }, [orders, orderFilter, paymentFilter, dateFilter, searchQuery]);

  // Filtered Catalog Products (Search + Category + Stock Status)
  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      const title = String(p.name || p.title || "").toLowerCase();
      const cat = String(p.category || "").toLowerCase();
      const desc = String(p.description || "").toLowerCase();
      const matchesSearch =
        !q || title.includes(q) || cat.includes(q) || desc.includes(q);

      const matchesCategory =
        catalogCategoryFilter === "All" ||
        cat === catalogCategoryFilter.toLowerCase();

      const isCurrentlyIn =
        p.in_stock === true ||
        p.is_in_stock === true ||
        (p.stock !== undefined && p.stock !== null && Number(p.stock) > 0);
      const stockCount = isCurrentlyIn ? Number(p.stock ?? 10) : 0;

      let matchesStock = true;
      if (stockStatusFilter === "InStock") {
        matchesStock = isCurrentlyIn && stockCount > 0;
      } else if (stockStatusFilter === "LowStock") {
        matchesStock = stockCount <= 5;
      } else if (stockStatusFilter === "OutOfStock") {
        matchesStock = !isCurrentlyIn || stockCount === 0;
      }

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, catalogSearch, catalogCategoryFilter, stockStatusFilter]);

  const handleExportCsv = () => {
    if (filteredOrders.length === 0) {
      showToast("No orders in current filter to export.", "error");
      return;
    }

    const headers = [
      "Order ID",
      "Date",
      "Customer Name",
      "Phone",
      "Address",
      "City",
      "Pincode",
      "Payment Method",
      "Status",
      "Coupon",
      "Discount (INR)",
      "Total Amount (INR)",
      "Courier",
      "AWB",
      "Items",
    ];

    const rows = filteredOrders.map((o) => {
      const itemsSummary = parseOrderItems(o.items)
        .map((i) => `${i.title} x${i.quantity} (₹${i.price})`)
        .join(" | ");
      return [
        escapeCsvCell(o.id),
        escapeCsvCell(
          o.created_at
            ? new Date(o.created_at).toLocaleString("en-IN")
            : ""
        ),
        escapeCsvCell(o.customer_name || ""),
        escapeCsvCell(o.phone || o.customer_phone || ""),
        escapeCsvCell(o.address || o.shipping_address || ""),
        escapeCsvCell(o.city || ""),
        escapeCsvCell(o.pincode || ""),
        escapeCsvCell(o.payment_method || ""),
        escapeCsvCell(o.status || "Order Placed"),
        escapeCsvCell(o.coupon_applied || ""),
        escapeCsvCell(Number(o.discount_amount) || 0),
        escapeCsvCell(Number(o.total_amount) || Number(o.total) || 0),
        escapeCsvCell(o.courier_name || ""),
        escapeCsvCell(o.tracking_awb || o.tracking_number || ""),
        escapeCsvCell(itemsSummary),
      ].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `trovella-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredOrders.length} orders to CSV.`, "success");
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#161210] text-[#FAF7F2] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#C69C53] border-t-transparent rounded-full animate-spin" />
          <p className="font-mono text-xs tracking-[0.25em] text-[#D8CFC4]">
            VERIFYING ADMIN ACCESS...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1C1815] flex items-center justify-center p-4">
        <div className="bg-white border border-[#E7DFD1] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-xl space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#6E1630]/10 border border-[#6E1630]/20 flex items-center justify-center mx-auto text-[#6E1630]">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-serif tracking-[0.22em] uppercase font-bold text-[#1C1815]">
              TROVELLA<span className="text-[#6E1630]">.</span>
            </h1>
            <p className="text-[11px] font-bold tracking-[0.24em] text-[#8C6D46] uppercase">
              Operations Command Center
            </p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3.5 rounded-2xl leading-relaxed flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#4A423B] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                placeholder="admin@trovella.in"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A423B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full min-h-[48px] py-3 bg-[#6E1630] hover:bg-[#541024] text-white font-bold rounded-full text-xs uppercase tracking-[0.18em] transition shadow-md disabled:opacity-50 cursor-pointer"
            >
              {isLoggingIn ? "Authenticating..." : "Unlock Operations Center"}
            </button>
          </form>

          <div className="pt-4 border-t border-[#EFE8DC] text-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center min-h-[44px] px-4 text-xs font-bold text-[#6B625A] hover:text-[#6E1630] transition"
            >
              ← Return to Main Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: "orders" | "catalog" | "coupons" | "banners";
    label: string;
    count: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: "orders",
      label: "Orders & Sales",
      count: orders.length,
      icon: <ShoppingBag className="w-4 h-4" />,
    },
    {
      id: "catalog",
      label: "Catalog & Stock",
      count: products.length,
      icon: <Gem className="w-4 h-4" />,
    },
    {
      id: "coupons",
      label: "Coupons",
      count: coupons.length,
      icon: <Tag className="w-4 h-4" />,
    },
    {
      id: "banners",
      label: "Hero Banners",
      count: banners.length,
      icon: <ImageIcon className="w-4 h-4" />,
    },
  ];

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div className="flex flex-col justify-between h-full p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#E7DFD1] pb-4">
          <div>
            <span className="font-serif text-xl tracking-[0.22em] font-bold uppercase text-[#1C1815]">
              TROVELLA<span className="text-[#6E1630]">.</span>
            </span>
            <p className="text-[10px] font-bold tracking-[0.22em] text-[#8C6D46] uppercase mt-0.5">
              Command Center
            </p>
          </div>
          {isMobileDrawer && (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="w-11 h-11 rounded-full hover:bg-[#F3EDE2] flex items-center justify-center text-[#4A423B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav aria-label="Admin sections" className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (isMobileDrawer) setIsMobileSidebarOpen(false);
                }}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                  isActive
                    ? "bg-[#6E1630] text-white shadow-sm"
                    : "text-[#4A423B] hover:bg-[#F3EDE2] hover:text-[#1C1815]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={isActive ? "text-[#E7D6B7]" : "text-[#8C6D46]"}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                    isActive
                      ? "bg-white/15 text-[#FAF7F2]"
                      : "bg-[#FAF7F2] text-[#6B625A] border border-[#E7DFD1]"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-5 border-t border-[#E7DFD1]">
        <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD1] space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Admin Session</span>
          </div>
          <p className="text-[11px] font-semibold text-[#1C1815] truncate">
            {currentUserEmail}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[44px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FAF7F2] text-[#1C1815] font-sans flex flex-col lg:flex-row">
      {/* Floating Toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-4 right-4 z-[80] max-w-[90vw] sm:max-w-sm print:hidden"
        >
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold ${
              toast.type === "error"
                ? "bg-[#6E1630] text-white border-[#8E2444]"
                : toast.type === "success"
                ? "bg-[#1C1815] text-[#FAF7F2] border-[#C69C53]/50"
                : "bg-white text-[#1C1815] border-[#E7DFD1]"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" />
            ) : toast.type === "success" ? (
              <CheckCircle className="w-4 h-4 text-[#C69C53] shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#6E1630] shrink-0" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
              className="p-1 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-white border-r border-[#E7DFD1] sticky top-0 h-screen print:hidden">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Collapsible Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-[#1C1815]/60 backdrop-blur-xs flex lg:hidden print:hidden"
        >
          <aside
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] bg-white h-full border-r border-[#E7DFD1] shadow-2xl"
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col print:hidden">
        {/* Top Mobile & Operations Header */}
        <header className="bg-white/95 backdrop-blur-md border-b border-[#E7DFD1] sticky top-0 z-30 px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden w-11 h-11 rounded-xl bg-[#FAF7F2] border border-[#E7DFD1] flex items-center justify-center text-[#1C1815] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-base sm:text-xl font-bold text-[#1C1815] truncate">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="text-[10px] text-[#8C6D46] font-bold uppercase tracking-wider hidden sm:block">
                Live synced with TROVELLA Storefront
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={fetchData}
              className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] text-xs font-bold text-[#1C1815] flex items-center gap-1.5 cursor-pointer transition"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#6E1630] ${
                  isSyncing ? "animate-spin" : ""
                }`}
              />
              <span className="hidden sm:inline">
                {isSyncing ? "Syncing..." : "Refresh"}
              </span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] text-xs font-bold text-[#1C1815] flex items-center gap-1.5 transition"
            >
              <span>Store</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#8C6D46]" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden min-h-[44px] px-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
          {/* Low Stock & Out of Stock Alert Banner */}
          {lowStockAlertProducts.length > 0 && (
            <div className="bg-gradient-to-r from-[#541024] via-[#6E1630] to-[#3B1C17] text-[#FAF7F2] p-4 sm:p-5 rounded-3xl shadow-md border border-[#C69C53]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#C69C53]/20 border border-[#C69C53]/40 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[#E7D6B7]" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Inventory Attention Needed</h4>
                  <p className="text-xs text-[#E6DDD1]">
                    {outOfStockProducts.length} product(s) Out of Stock and{" "}
                    {Math.max(
                      0,
                      lowStockAlertProducts.length - outOfStockProducts.length
                    )}{" "}
                    product(s) at 5 units or below.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (activeTab === "catalog") {
                    setStockStatusFilter((prev) =>
                      prev === "LowStock" ? "All" : "LowStock"
                    );
                    setCatalogCategoryFilter("All");
                  } else {
                    setActiveTab("catalog");
                  }
                }}
                className="min-h-[44px] bg-[#FAF7F2] hover:bg-[#C69C53] text-[#1C1815] text-xs font-bold uppercase tracking-wider px-5 rounded-full shadow transition shrink-0 cursor-pointer"
              >
                {activeTab === "catalog"
                  ? stockStatusFilter === "LowStock"
                    ? "Show All Stock"
                    : "Filter Low Stock"
                  : "Manage Catalog →"}
              </button>
            </div>
          )}

          {/* Accurate Operational KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
            {/* 1. Net Revenue */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E7DFD1] shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-[#8C6D46] uppercase">
                  Net Revenue
                </span>
                <span className="w-8 h-8 rounded-xl bg-[#6E1630]/8 flex items-center justify-center text-[#6E1630]">
                  <IndianRupee className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-[#1C1815]">
                ₹{orderMetrics.netRevenue.toLocaleString("en-IN")}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] pt-1 border-t border-[#EFE8DC]">
                <span className="text-emerald-700 font-semibold">
                  ₹{orderMetrics.deliveredRevenue.toLocaleString("en-IN")}{" "}
                  Delivered
                </span>
                <span className="text-amber-700 font-semibold">
                  ₹{orderMetrics.pendingRevenue.toLocaleString("en-IN")} Pending
                </span>
                <span className="text-rose-700 font-medium">
                  ₹
                  {orderMetrics.cancelledReturnedRevenue.toLocaleString("en-IN")}{" "}
                  Cancelled/Ret.
                </span>
              </div>
            </div>

            {/* 2. Action Needed / Pending Dispatch */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E7DFD1] shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-[#8C6D46] uppercase">
                  Action Needed
                </span>
                <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <Clock className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-[#1C1815]">
                {orderMetrics.actionNeededCount}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-[#EFE8DC]">
                <span className="text-[#5A5149] font-medium">
                  {orderMetrics.activeDispatchCount} pending dispatch •{" "}
                  {orderMetrics.returnActionCount} return req.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("orders");
                    setOrderFilter("Order Placed");
                  }}
                  className="text-[#6E1630] font-bold hover:underline cursor-pointer"
                >
                  View Queue
                </button>
              </div>
            </div>

            {/* 3. Average Order Value (Excluding Cancelled) */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E7DFD1] shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-[#8C6D46] uppercase">
                  Average Order (AOV)
                </span>
                <span className="w-8 h-8 rounded-xl bg-[#FAF7F2] border border-[#E7DFD1] flex items-center justify-center text-[#8C6D46]">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-[#1C1815]">
                ₹{orderMetrics.aov.toLocaleString("en-IN")}
              </div>
              <p className="text-[11px] text-[#6B625A] pt-1 border-t border-[#EFE8DC]">
                Across {orderMetrics.nonCancelledCount} active/delivered orders
                (excl. cancelled)
              </p>
            </div>

            {/* 4. Low Stock Alerts */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E7DFD1] shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wider text-[#8C6D46] uppercase">
                  Low Stock Alerts
                </span>
                <span className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
                  <Package className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-[#1C1815]">
                {lowStockAlertProducts.length}
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#EFE8DC]">
                <span className="text-[#5A5149] font-medium">
                  {outOfStockProducts.length} out of stock • stock ≤ 5
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("catalog");
                    setStockStatusFilter("LowStock");
                    setCatalogCategoryFilter("All");
                  }}
                  className="text-[#6E1630] font-bold hover:underline cursor-pointer"
                >
                  Restock
                </button>
              </div>
            </div>
          </section>

          {/* TAB 1: ORDERS & SALES COMMAND CENTER */}
          {activeTab === "orders" && (
            <section className="space-y-5">
              {/* Status Pills + Payment + Date + Search + CSV Export */}
              <div className="bg-white rounded-3xl border border-[#E7DFD1] p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {["All", ...ORDER_STATUSES].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`min-h-[44px] px-4 rounded-full text-xs font-bold whitespace-nowrap transition border cursor-pointer shrink-0 ${
                        orderFilter === st
                          ? "bg-[#6E1630] text-white border-[#6E1630] shadow-xs"
                          : "bg-[#FAF7F2] text-[#4A423B] border-[#E7DFD1] hover:border-[#C69C53]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
                  <div className="md:col-span-5 relative">
                    <Search className="w-4 h-4 text-[#8C8177] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search name, phone, order ID, AWB..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <select
                      aria-label="Filter by payment type"
                      value={paymentFilter}
                      onChange={(e) =>
                        setPaymentFilter(
                          e.target.value as "All" | "Prepaid" | "COD"
                        )
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-xs font-bold bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-[#1C1815] focus:outline-none focus:border-[#6E1630] cursor-pointer"
                    >
                      <option value="All">Payment: All</option>
                      <option value="Prepaid">Prepaid (Online)</option>
                      <option value="COD">Cash on Delivery</option>
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <select
                      aria-label="Filter by date range"
                      value={dateFilter}
                      onChange={(e) =>
                        setDateFilter(
                          e.target.value as "All" | "Today" | "7Days" | "30Days"
                        )
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-xs font-bold bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-[#1C1815] focus:outline-none focus:border-[#6E1630] cursor-pointer"
                    >
                      <option value="All">Date: All Time</option>
                      <option value="Today">Today</option>
                      <option value="7Days">Last 7 Days</option>
                      <option value="30Days">Last 30 Days</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1C1815] hover:bg-[#6E1630] text-[#FAF7F2] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                    >
                      <Download className="w-3.5 h-3.5 text-[#E7D6B7]" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#6B625A]">
                  <span>
                    Showing{" "}
                    <strong className="text-[#1C1815]">
                      {filteredOrders.length}
                    </strong>{" "}
                    of {orders.length} orders
                  </span>
                  {(orderFilter !== "All" ||
                    paymentFilter !== "All" ||
                    dateFilter !== "All" ||
                    searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setOrderFilter("All");
                        setPaymentFilter("All");
                        setDateFilter("All");
                        setSearchQuery("");
                      }}
                      className="text-[#6E1630] font-bold hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className="text-center py-16 text-[#6B625A] font-medium text-sm bg-white rounded-3xl border border-[#E7DFD1]">
                  Loading orders command center...
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E7DFD1] p-12 text-center text-[#6B625A] text-sm">
                  No orders found matching your current filters.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredOrders.map((order) => {
                    const awbCode = order.tracking_awb || order.tracking_number;
                    const parsedItems = parseOrderItems(order.items);
                    const waLink = buildWhatsAppCustomerLink(order);
                    const hasBothReasons = Boolean(
                      order.cancellation_reason && order.return_reason
                    );

                    return (
                      <div
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className="bg-white rounded-2xl border border-[#E7DFD1] hover:border-[#C69C53] p-4 sm:p-5 shadow-2xs transition cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#1C1815] bg-[#F3EDE2] px-2.5 py-1 rounded-lg border border-[#E2D8C8]">
                              #{order.id.toString().slice(0, 8)}
                            </span>
                            <span className="text-xs text-[#6B625A]">
                              {formatOrderDate(order.created_at, true)}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                isPrepaidOrder(order.payment_method)
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              {order.payment_method || "Online"}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClasses(
                                order.status
                              )}`}
                            >
                              {order.status || "Order Placed"}
                            </span>
                          </div>

                          <div className="text-sm font-bold text-[#1C1815] flex flex-wrap items-center gap-x-2">
                            <span>{order.customer_name || "Customer"}</span>
                            <span className="text-[#8C8177] font-normal">
                              · {order.phone || order.customer_phone || "No phone"}
                            </span>
                            {parsedItems.length > 0 && (
                              <span className="text-xs font-semibold text-[#8C6D46]">
                                · {parsedItems.reduce((s, i) => s + i.quantity, 0)}{" "}
                                item(s)
                              </span>
                            )}
                          </div>

                          {/* Product Thumbnails & Primary Item Preview */}
                          {parsedItems.length > 0 && (
                            <div className="flex items-center gap-2.5 pt-0.5">
                              <div className="flex items-center -space-x-2 shrink-0">
                                {parsedItems.slice(0, 3).map((item, idx) => (
                                  <img
                                    key={`${order.id}-thumb-${idx}`}
                                    src={resolveOrderItemImage(item, products)}
                                    alt={item.title}
                                    onError={(e) => {
                                      if (
                                        e.currentTarget.src !==
                                        DEFAULT_JEWEL_IMAGE
                                      ) {
                                        e.currentTarget.src =
                                          DEFAULT_JEWEL_IMAGE;
                                      }
                                    }}
                                    className="w-10 h-10 rounded-xl object-cover border-2 border-white ring-1 ring-[#E7DFD1] bg-[#F3EDE2]"
                                  />
                                ))}
                                {parsedItems.length > 3 && (
                                  <span className="w-10 h-10 rounded-xl bg-[#F3EDE2] text-[#6E1630] border-2 border-white ring-1 ring-[#E7DFD1] text-[11px] font-bold flex items-center justify-center">
                                    +{parsedItems.length - 3}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#1C1815] truncate">
                                  {parsedItems[0].title}
                                  {parsedItems.length > 1
                                    ? ` + ${parsedItems.length - 1} more`
                                    : ""}
                                </p>
                                <p className="text-[11px] text-[#6B625A]">
                                  Qty {parsedItems[0].quantity} · ₹
                                  {parsedItems[0].price.toLocaleString("en-IN")}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="text-xs text-[#5A5149] leading-relaxed truncate max-w-2xl">
                            {order.address
                              ? `${order.address}${
                                  order.city ? `, ${order.city}` : ""
                                }${order.pincode ? ` - ${order.pincode}` : ""}`
                              : order.shipping_address || "No address provided"}
                          </div>

                          {/* Cleanly labeled Cancellation / Return notes without conflicting alerts */}
                          {(order.cancellation_reason || order.return_reason) && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {order.cancellation_reason && (
                                <div className="bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl text-[11px] text-rose-800">
                                  <strong>
                                    {hasBothReasons
                                      ? "Cancellation Note:"
                                      : "Cancellation Reason:"}
                                  </strong>{" "}
                                  {order.cancellation_reason}
                                </div>
                              )}
                              {order.return_reason && (
                                <div className="bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-[11px] text-amber-900">
                                  <strong>
                                    {hasBothReasons
                                      ? "Return Request Note:"
                                      : "Return Reason:"}
                                  </strong>{" "}
                                  {order.return_reason}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Inline Tracking AWB & Quick Actions */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="pt-1 flex flex-wrap items-center gap-2"
                          >
                            {editingAwbOrderId === order.id ? (
                              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                                <select
                                  aria-label="Courier partner"
                                  value={courierInput}
                                  onChange={(e) =>
                                    setCourierInput(e.target.value)
                                  }
                                  className="min-h-[44px] px-2.5 py-1.5 text-xs font-semibold bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-[#1C1815]"
                                >
                                  {COURIER_PARTNERS.map((cp) => (
                                    <option key={cp} value={cp}>
                                      {cp}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  placeholder="Enter AWB #"
                                  value={awbInput}
                                  onChange={(e) => setAwbInput(e.target.value)}
                                  className="min-h-[44px] px-3 py-1.5 text-xs bg-white border border-[#E7DFD1] rounded-xl w-36 focus:outline-none focus:border-[#6E1630]"
                                />
                                <button
                                  type="button"
                                  onClick={() => saveTrackingAwb(order.id)}
                                  className="min-h-[44px] px-4 text-xs bg-[#6E1630] text-white rounded-xl font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingAwbOrderId(null)}
                                  className="min-h-[44px] px-3 text-xs text-[#6B625A] font-semibold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startEditingAwb(order)}
                                className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] text-xs font-bold text-[#6E1630] flex items-center gap-1.5 cursor-pointer transition"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>
                                  {awbCode
                                    ? `${
                                        order.courier_name
                                          ? `${order.courier_name}: `
                                          : "AWB: "
                                      }${awbCode}`
                                    : "+ Add Tracking AWB"}
                                </span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setPrintOrder(order)}
                              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] text-xs font-bold text-[#1C1815] flex items-center gap-1.5 cursor-pointer transition"
                            >
                              <Printer className="w-3.5 h-3.5 text-[#8C6D46]" />
                              <span>Packing Slip</span>
                            </button>

                            {waLink && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noreferrer"
                                className="min-h-[36px] px-3 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold text-emerald-700 flex items-center gap-1.5 transition"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            )}
                          </div>
                        </div>

                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex flex-row lg:flex-col items-center lg:items-end justify-between border-t lg:border-t-0 border-[#EFE8DC] pt-3 lg:pt-0 gap-3 shrink-0"
                        >
                          <div className="text-lg sm:text-xl font-bold font-serif text-[#1C1815]">
                            ₹
                            {Number(
                              order.total_amount || order.total || 0
                            ).toLocaleString("en-IN")}
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Order ${order.id} status`}
                              value={order.status || "Order Placed"}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value)
                              }
                              className="min-h-[44px] text-xs font-bold px-3 py-2 rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] hover:bg-white transition focus:outline-none focus:border-[#6E1630] cursor-pointer"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              aria-label="Open order details"
                              onClick={() => setSelectedOrder(order)}
                              className="w-11 h-11 rounded-xl bg-[#FAF7F2] hover:bg-[#6E1630] text-[#1C1815] hover:text-white border border-[#E7DFD1] flex items-center justify-center cursor-pointer transition"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* TAB 2: CATALOG & STOCK */}
          {activeTab === "catalog" && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-serif font-bold text-[#1C1815]">
                    Products Catalog
                  </h2>
                  <p className="text-xs text-[#6B625A]">
                    Live inventory control &amp; direct Supabase image upload
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenProductModal()}
                  className="min-h-[44px] bg-[#6E1630] hover:bg-[#541024] text-white px-5 rounded-full text-xs sm:text-sm font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#E7D6B7]" />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Catalog Search, Category & Stock Status Filters */}
              <div className="bg-white rounded-3xl border border-[#E7DFD1] p-4 sm:p-5 space-y-3.5 shadow-2xs">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-[#8C8177] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search product name, category, description..."
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-[#1C1815] focus:outline-none focus:border-[#6E1630]"
                    />
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {(
                      [
                        { id: "All", label: "All Stock" },
                        { id: "InStock", label: "In Stock" },
                        { id: "LowStock", label: "Low Stock ≤ 5" },
                        { id: "OutOfStock", label: "Out of Stock" },
                      ] as const
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStockStatusFilter(st.id)}
                        className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition border cursor-pointer shrink-0 ${
                          stockStatusFilter === st.id
                            ? "bg-[#1C1815] text-[#FAF7F2] border-[#1C1815]"
                            : "bg-[#FAF7F2] text-[#4A423B] border-[#E7DFD1] hover:border-[#C69C53]"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {["All", "Necklaces", "Rings", "Bracelets", "Earrings"].map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCatalogCategoryFilter(cat)}
                          className={`min-h-[40px] px-4 rounded-full text-xs font-bold whitespace-nowrap transition border cursor-pointer shrink-0 ${
                            catalogCategoryFilter === cat
                              ? "bg-[#6E1630] text-white border-[#6E1630] shadow-xs"
                              : "bg-[#FAF7F2] text-[#4A423B] border-[#E7DFD1] hover:border-[#C69C53]"
                          }`}
                        >
                          {cat}
                        </button>
                      )
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#6B625A]">
                    <span>
                      Showing{" "}
                      <strong className="text-[#1C1815]">
                        {filteredProducts.length}
                      </strong>{" "}
                      of {products.length} products
                    </span>
                    {(catalogSearch ||
                      catalogCategoryFilter !== "All" ||
                      stockStatusFilter !== "All") && (
                      <button
                        type="button"
                        onClick={() => {
                          setCatalogSearch("");
                          setCatalogCategoryFilter("All");
                          setStockStatusFilter("All");
                        }}
                        className="text-[#6E1630] font-bold hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E7DFD1] p-12 text-center text-[#6B625A] text-sm space-y-3">
                  <p>No jewellery pieces match your current catalog filters.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogSearch("");
                      setCatalogCategoryFilter("All");
                      setStockStatusFilter("All");
                    }}
                    className="min-h-[44px] px-5 rounded-full bg-[#FAF7F2] border border-[#E7DFD1] text-xs font-bold text-[#6E1630] cursor-pointer"
                  >
                    Show All Products
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((p) => {
                    const isCurrentlyIn =
                      p.in_stock === true ||
                      p.is_in_stock === true ||
                      (p.stock !== undefined &&
                        p.stock !== null &&
                        Number(p.stock) > 0);
                    const stockCount = isCurrentlyIn ? Number(p.stock ?? 10) : 0;
                    const isUpdatingThis = updatingStockId === p.id;
                    const productTitle = p.name || p.title || "Jewellery";

                    return (
                      <div
                        key={p.id}
                        className="bg-white rounded-2xl border border-[#E7DFD1] p-4 shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="w-full h-48 bg-[#F3EDE2] rounded-xl overflow-hidden mb-3 relative group border border-[#EFE8DC]">
                            <img
                              src={
                                getSafeImageUrl(p.image_url || p.image) ||
                                DEFAULT_JEWEL_IMAGE
                              }
                              alt={productTitle}
                              onError={(e) => {
                                if (e.currentTarget.src !== DEFAULT_JEWEL_IMAGE) {
                                  e.currentTarget.src = DEFAULT_JEWEL_IMAGE;
                                }
                              }}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                            <span className="absolute top-2 left-2 bg-white/95 backdrop-blur-xs text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase text-[#6E1630] border border-[#E7DFD1]">
                              {p.category || "Jewellery"}
                            </span>
                            <span
                              className={`absolute top-2 right-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs ${
                                isCurrentlyIn
                                  ? stockCount <= 5
                                    ? "bg-amber-600 text-white"
                                    : "bg-emerald-600 text-white"
                                  : "bg-rose-600 text-white"
                              }`}
                            >
                              {isCurrentlyIn
                                ? stockCount <= 5
                                  ? `LOW (${stockCount})`
                                  : "IN STOCK"
                                : "OUT OF STOCK"}
                            </span>
                          </div>

                          <h3 className="font-semibold text-sm text-[#1C1815] line-clamp-1">
                            {productTitle}
                          </h3>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="font-serif font-bold text-base text-[#1C1815]">
                              ₹{p.price}
                            </span>
                            {(Number(p.mrp || 0) > Number(p.price) ||
                              Number(p.original_price || 0) > Number(p.price)) && (
                              <span className="text-xs text-[#8D837A] line-through">
                                ₹{p.mrp || p.original_price}
                              </span>
                            )}
                          </div>

                          {/* Inline Quick Stock Controls (- / +) + Toggle */}
                          <div className="mt-3 flex items-center justify-between gap-2 bg-[#FAF7F2] px-2.5 py-2 rounded-xl border border-[#EFE8DC]">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label={`Decrease stock for ${productTitle}`}
                                disabled={isUpdatingThis || stockCount <= 0}
                                onClick={() => adjustProductStock(p, -1)}
                                className="w-9 h-9 rounded-lg bg-white hover:bg-[#F3EDE2] border border-[#E2D8C8] flex items-center justify-center text-[#1C1815] disabled:opacity-40 cursor-pointer transition"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[42px] text-center text-xs font-bold text-[#1C1815]">
                                {isUpdatingThis ? "..." : stockCount}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase stock for ${productTitle}`}
                                disabled={isUpdatingThis}
                                onClick={() => adjustProductStock(p, 1)}
                                className="w-9 h-9 rounded-lg bg-white hover:bg-[#F3EDE2] border border-[#E2D8C8] flex items-center justify-center text-[#1C1815] disabled:opacity-40 cursor-pointer transition"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              disabled={isUpdatingThis}
                              onClick={() => toggleStockStatus(p)}
                              className={`min-h-[36px] text-[11px] font-bold px-2.5 py-1 rounded-lg transition cursor-pointer disabled:opacity-50 ${
                                isCurrentlyIn
                                  ? "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                              }`}
                            >
                              {isCurrentlyIn ? "Mark Out" : "Mark In"}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#EFE8DC]">
                          <button
                            type="button"
                            onClick={() => handleOpenProductModal(p)}
                            className="flex-1 min-h-[44px] py-1.5 text-xs font-bold bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#1C1815] border border-[#E7DFD1] rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#8C6D46]" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                kind: "product",
                                id: p.id,
                                label: p.name || p.title || "this product",
                              })
                            }
                            className="min-h-[44px] py-1.5 px-3.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* TAB 3: COUPONS */}
          {activeTab === "coupons" && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-serif font-bold text-[#1C1815]">
                    Discount Coupons
                  </h2>
                  <p className="text-xs text-[#6B625A]">
                    Create promotional promo codes synced with Cart &amp;
                    /api/orders/quote
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenCouponModal(null)}
                  className="min-h-[44px] bg-[#6E1630] hover:bg-[#541024] text-white px-5 rounded-full text-xs sm:text-sm font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#E7D6B7]" />
                  <span>Create Coupon</span>
                </button>
              </div>

              {coupons.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E7DFD1] p-12 text-center text-[#6B625A] text-sm">
                  No active coupons found. Click <strong>Create Coupon</strong>{" "}
                  to create one.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {coupons.map((c) => {
                    const isPct =
                      c.discount_type === "percentage" ||
                      c.discount_type === "percent" ||
                      Number(c.discount_percent || 0) > 0;
                    const displayVal =
                      c.discount_value ??
                      c.discount_percent ??
                      c.discount_amount ??
                      c.discount ??
                      0;
                    const minOrderVal = Number(
                      c.min_order_amount ?? c.min_order_value ?? 0
                    );
                    const isCopied = copiedCouponId === c.id;

                    return (
                      <div
                        key={c.id}
                        className="bg-white rounded-2xl border border-[#E7DFD1] p-5 shadow-2xs flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono text-base font-bold bg-[#FAF7F2] text-[#6E1630] border border-[#E2D6C3] px-3 py-1 rounded-xl truncate">
                                {c.code}
                              </span>
                              <button
                                type="button"
                                aria-label={`Copy coupon ${c.code}`}
                                onClick={() => handleCopyCouponCode(c)}
                                className="min-h-[36px] px-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] text-[11px] font-bold text-[#1C1815] inline-flex items-center gap-1 cursor-pointer transition shrink-0"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span className="text-emerald-700">
                                      Copied
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-[#8C6D46]" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <span className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                              Active
                            </span>
                          </div>

                          <p className="text-lg font-serif font-bold text-[#1C1815] mt-3">
                            {isPct
                              ? `${displayVal}% OFF`
                              : `₹${displayVal} Flat OFF`}
                          </p>

                          {minOrderVal > 0 && (
                            <p className="text-xs text-[#6B625A] mt-1">
                              Min. order: ₹{minOrderVal.toLocaleString("en-IN")}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#EFE8DC] flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#8C8177]">
                            ID: #{c.id?.toString().slice(0, 6)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenCouponModal(c)}
                              className="min-h-[44px] text-xs font-bold text-[#1C1815] bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] px-3 rounded-xl transition cursor-pointer inline-flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-[#8C6D46]" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  kind: "coupon",
                                  id: c.id,
                                  label: `coupon ${c.code}`,
                                })
                              }
                              className="min-h-[44px] text-xs font-bold text-rose-700 hover:bg-rose-50 px-3 rounded-xl transition cursor-pointer inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* TAB 4: HERO BANNERS */}
          {activeTab === "banners" && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-serif font-bold text-[#1C1815]">
                    Hero Banners Slider
                  </h2>
                  <p className="text-xs text-[#6B625A]">
                    Manage TROVELLA flagship storefront slider banners
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenBannerModal(null)}
                  className="min-h-[44px] bg-[#6E1630] hover:bg-[#541024] text-white px-5 rounded-full text-xs sm:text-sm font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#E7D6B7]" />
                  <span>Add New Banner</span>
                </button>
              </div>

              {banners.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E7DFD1] p-12 text-center text-[#6B625A] text-sm">
                  No banners found. Click <strong>Add New Banner</strong> to set
                  up your storefront slider.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {banners.map((b) => (
                    <div
                      key={b.id}
                      className="bg-white rounded-2xl border border-[#E7DFD1] p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center gap-4"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <img
                          src={
                            getSafeImageUrl(b.image_url) || DEFAULT_JEWEL_IMAGE
                          }
                          alt={b.title}
                          onError={(e) => {
                            if (e.currentTarget.src !== DEFAULT_JEWEL_IMAGE) {
                              e.currentTarget.src = DEFAULT_JEWEL_IMAGE;
                            }
                          }}
                          className="w-24 h-24 rounded-xl object-cover border border-[#E7DFD1] shrink-0 bg-[#F3EDE2]"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold bg-[#FAF7F2] text-[#6E1630] border border-[#E7DFD1] px-2.5 py-0.5 rounded-full uppercase">
                            {b.tag || "Banner"}
                          </span>
                          <h4 className="font-serif font-bold text-base text-[#1C1815] truncate mt-1">
                            {b.title}
                          </h4>
                          <p className="text-xs font-semibold text-[#8C6D46] truncate">
                            {b.subtitle}
                          </p>
                          <p className="text-[11px] text-[#6B625A] truncate">
                            Target: {b.category_target}
                          </p>
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#EFE8DC]">
                        <button
                          type="button"
                          onClick={() => handleOpenBannerModal(b)}
                          className="flex-1 sm:w-full min-h-[44px] px-3.5 text-xs font-bold text-[#1C1815] bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD1] rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#8C6D46]" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: "banner",
                              id: b.id,
                              label: `banner "${b.title}"`,
                            })
                          }
                          className="flex-1 sm:w-full min-h-[44px] px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-xl transition cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* ORDER DETAILS DRAWER */}
      {selectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          className="fixed inset-0 z-50 bg-[#1C1815]/60 backdrop-blur-xs flex justify-end print:hidden"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Order Details"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FAF7F2] text-[#1C1815] h-full flex flex-col shadow-2xl border-l border-[#E7DFD1] overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="p-5 bg-white border-b border-[#E7DFD1] flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif font-bold text-xl text-[#1C1815]">
                    Order #{selectedOrder.id.toString().slice(0, 8)}
                  </h3>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClasses(
                      selectedOrder.status
                    )}`}
                  >
                    {selectedOrder.status || "Order Placed"}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B625A] mt-0.5">
                  {formatOrderDate(selectedOrder.created_at, true)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close order details"
                onClick={() => setSelectedOrder(null)}
                className="w-11 h-11 rounded-full hover:bg-[#F3EDE2] flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Quick Actions: Print Packing Slip & WhatsApp Customer */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPrintOrder(selectedOrder)}
                  className="min-h-[44px] px-3 rounded-xl bg-white hover:bg-[#F3EDE2] border border-[#E2D8C8] text-[#1C1815] font-bold flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <Printer className="w-4 h-4 text-[#6E1630]" />
                  <span>Print Packing Slip</span>
                </button>
                {buildWhatsAppCustomerLink(selectedOrder) ? (
                  <a
                    href={buildWhatsAppCustomerLink(selectedOrder) || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-2 transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Customer</span>
                  </a>
                ) : (
                  <span className="min-h-[44px] px-3 rounded-xl bg-gray-100 text-gray-400 font-semibold flex items-center justify-center">
                    No WhatsApp Phone
                  </span>
                )}
              </div>

              {/* Status Updater */}
              <div className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-2">
                <label className="font-bold uppercase tracking-wider text-[11px] text-[#8C6D46] block">
                  Order Fulfillment Status
                </label>
                <select
                  aria-label="Update order fulfillment status"
                  value={selectedOrder.status || "Order Placed"}
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder.id, e.target.value)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-sm font-bold text-[#1C1815] focus:outline-none focus:border-[#6E1630] cursor-pointer"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Customer & Shipping Address */}
              <div className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-2">
                <h4 className="font-bold uppercase tracking-wider text-[11px] text-[#8C6D46] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#6E1630]" />
                  <span>Customer &amp; Shipping Address</span>
                </h4>
                <p className="text-sm font-bold text-[#1C1815]">
                  {selectedOrder.customer_name || "Customer"}
                </p>
                <p className="text-xs font-semibold text-[#6E1630]">
                  +91{" "}
                  {selectedOrder.phone ||
                    selectedOrder.customer_phone ||
                    "Not provided"}
                </p>
                <p className="text-xs text-[#4A423B] leading-relaxed">
                  {selectedOrder.address
                    ? `${selectedOrder.address}${
                        selectedOrder.city ? `, ${selectedOrder.city}` : ""
                      }${
                        selectedOrder.pincode ? ` - ${selectedOrder.pincode}` : ""
                      }`
                    : selectedOrder.shipping_address || "No address provided"}
                </p>
              </div>

              {/* Clean Cancellation & Return Reason Cards */}
              {(selectedOrder.cancellation_reason ||
                selectedOrder.return_reason) && (
                <div className="space-y-2">
                  {selectedOrder.cancellation_reason && (
                    <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl text-xs text-rose-900 space-y-1">
                      <span className="font-bold uppercase tracking-wider text-[10px] text-rose-700 block">
                        Cancellation Note
                      </span>
                      <p>{selectedOrder.cancellation_reason}</p>
                    </div>
                  )}
                  {selectedOrder.return_reason && (
                    <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl text-xs text-amber-900 space-y-1">
                      <span className="font-bold uppercase tracking-wider text-[10px] text-amber-800 block">
                        Return Request Note
                      </span>
                      <p>{selectedOrder.return_reason}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Gift Note (Defensive optional field check) */}
              {(selectedOrder.gift_note ||
                selectedOrder.giftNote ||
                selectedOrder.note) && (
                <div className="bg-[#FAF7F2] border border-[#C69C53]/50 p-3.5 rounded-2xl space-y-1">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-[#6E1630] flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5" /> Complimentary Gift Note
                  </span>
                  <p className="text-xs text-[#1C1815] italic">
                    &ldquo;
                    {selectedOrder.gift_note ||
                      selectedOrder.giftNote ||
                      selectedOrder.note}
                    &rdquo;
                  </p>
                </div>
              )}

              {/* Ordered Items */}
              <div className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-3">
                <h4 className="font-bold uppercase tracking-wider text-[11px] text-[#8C6D46] flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#6E1630]" />
                  <span>Ordered Items</span>
                </h4>
                {parseOrderItems(selectedOrder.items).length === 0 ? (
                  <p className="text-xs text-[#6B625A] py-2">
                    Itemized line items were not recorded on this legacy order.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFE8DC]">
                    {parseOrderItems(selectedOrder.items).map((item, idx) => (
                      <div
                        key={idx}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={resolveOrderItemImage(item, products)}
                            alt={item.title}
                            onError={(e) => {
                              if (e.currentTarget.src !== DEFAULT_JEWEL_IMAGE) {
                                e.currentTarget.src = DEFAULT_JEWEL_IMAGE;
                              }
                            }}
                            className="w-12 h-12 rounded-xl object-cover border border-[#E7DFD1] shrink-0 bg-[#F3EDE2]"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[#1C1815] truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#6B625A]">
                              Qty: {item.quantity} × ₹
                              {item.price.toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                        <span className="font-serif font-bold text-sm text-[#1C1815] shrink-0">
                          ₹
                          {(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Summary */}
              <div className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-2">
                <h4 className="font-bold uppercase tracking-wider text-[11px] text-[#8C6D46] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#6E1630]" />
                  <span>Payment Summary</span>
                </h4>
                <div className="flex justify-between text-[#5A5149]">
                  <span>Payment Method</span>
                  <span className="font-bold text-[#1C1815]">
                    {selectedOrder.payment_method || "Online"}
                  </span>
                </div>
                {selectedOrder.coupon_applied && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon ({selectedOrder.coupon_applied})</span>
                    <span>
                      -₹
                      {(
                        Number(selectedOrder.discount_amount) || 0
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-serif font-bold text-[#1C1815] pt-2 border-t border-[#EFE8DC]">
                  <span>Total Amount</span>
                  <span className="text-[#6E1630]">
                    ₹
                    {Number(
                      selectedOrder.total_amount || selectedOrder.total || 0
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Tracking AWB & Courier Editor inside Drawer */}
              <div className="bg-white p-4 rounded-2xl border border-[#E7DFD1] space-y-3">
                <h4 className="font-bold uppercase tracking-wider text-[11px] text-[#8C6D46] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#6E1630]" />
                  <span>Courier &amp; AWB Tracking</span>
                </h4>
                {editingAwbOrderId === selectedOrder.id ? (
                  <div className="space-y-2.5">
                    <select
                      aria-label="Courier partner in drawer"
                      value={courierInput}
                      onChange={(e) => setCourierInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-xs font-bold bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl text-[#1C1815]"
                    >
                      {COURIER_PARTNERS.map((cp) => (
                        <option key={cp} value={cp}>
                          {cp}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Enter Tracking AWB Number"
                      value={awbInput}
                      onChange={(e) => setAwbInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:outline-none focus:border-[#6E1630]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingAwbOrderId(null)}
                        className="flex-1 min-h-[44px] rounded-full border border-[#E7DFD1] text-xs font-bold text-[#6B625A] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveTrackingAwb(selectedOrder.id)}
                        className="flex-1 min-h-[44px] rounded-full bg-[#6E1630] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Save Tracking
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#1C1815]">
                        {selectedOrder.courier_name || "Courier not assigned"}
                      </p>
                      <p className="text-xs font-mono text-[#6B625A]">
                        AWB:{" "}
                        {selectedOrder.tracking_awb ||
                          selectedOrder.tracking_number ||
                          "Not added yet"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEditingAwb(selectedOrder)}
                      className="min-h-[44px] px-4 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E2D8C8] text-xs font-bold text-[#6E1630] cursor-pointer transition shrink-0"
                    >
                      {selectedOrder.tracking_awb ||
                      selectedOrder.tracking_number
                        ? "Edit AWB"
                        : "+ Add Tracking AWB"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PACKING SLIP / INVOICE PRINT MODAL */}
      {printOrder && (
        <div
          onClick={() => setPrintOrder(null)}
          className="fixed inset-0 z-[70] bg-[#1C1815]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:static print:bg-white print:p-0 print:block"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Packing Slip Preview"
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-[#1C1815] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#E7DFD1] space-y-6 print:max-w-none print:max-h-none print:shadow-none print:border-none print:rounded-none print:p-4"
          >
            <div className="flex items-center justify-between border-b border-[#E7DFD1] pb-4 print:hidden">
              <h3 className="font-serif font-bold text-lg text-[#1C1815]">
                Packing Slip &amp; Tax Invoice
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[44px] px-4 rounded-full bg-[#6E1630] hover:bg-[#541024] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print Slip
                </button>
                <button
                  type="button"
                  aria-label="Close packing slip"
                  onClick={() => setPrintOrder(null)}
                  className="w-11 h-11 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Sheet */}
            <div className="space-y-6 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E7DFD1] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold tracking-[0.22em] uppercase text-[#1C1815]">
                    TROVELLA<span className="text-[#6E1630]">.</span>
                  </h2>
                  <p className="text-[11px] text-[#6B625A] mt-0.5">
                    Everyday Fine Jewellery • 18K PVD Gold on 316L Steel
                  </p>
                  <p className="text-[11px] text-[#6B625A]">
                    support@trovella.in • +91 87072 38011
                  </p>
                </div>
                <div className="sm:text-right space-y-0.5">
                  <p className="font-mono font-bold text-sm text-[#1C1815]">
                    INVOICE / SLIP #{printOrder.id}
                  </p>
                  <p className="text-[#6B625A]">
                    Date: {formatOrderDate(printOrder.created_at, false)}
                  </p>
                  <p className="font-bold text-[#6E1630]">
                    Payment: {printOrder.payment_method || "Online"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF7F2] p-4 rounded-2xl border border-[#E7DFD1]">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D46]">
                    Deliver To
                  </span>
                  <p className="font-bold text-sm text-[#1C1815]">
                    {printOrder.customer_name || "Customer"}
                  </p>
                  <p className="text-[#4A423B]">
                    Phone: +91{" "}
                    {printOrder.phone || printOrder.customer_phone || "N/A"}
                  </p>
                  <p className="text-[#4A423B] leading-relaxed">
                    {printOrder.address
                      ? `${printOrder.address}${
                          printOrder.city ? `, ${printOrder.city}` : ""
                        }${
                          printOrder.pincode ? ` - ${printOrder.pincode}` : ""
                        }`
                      : printOrder.shipping_address || "No address provided"}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D46]">
                    Dispatch Details
                  </span>
                  <p className="font-bold text-[#1C1815]">
                    Status: {printOrder.status || "Order Placed"}
                  </p>
                  <p className="text-[#4A423B]">
                    Courier: {printOrder.courier_name || "Standard Tracked"}
                  </p>
                  <p className="font-mono text-[#4A423B]">
                    AWB:{" "}
                    {printOrder.tracking_awb ||
                      printOrder.tracking_number ||
                      "Pending assignment"}
                  </p>
                </div>
              </div>

              <div className="border border-[#E7DFD1] rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-[#F3EDE2] text-[10px] font-bold uppercase tracking-wider text-[#1C1815]">
                    <tr>
                      <th className="px-4 py-3">Item Description</th>
                      <th className="px-4 py-3 text-center">Qty</th>
                      <th className="px-4 py-3 text-right">Unit Price</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE8DC]">
                    {parseOrderItems(printOrder.items).length === 0 ? (
                      <tr>
                        <td className="px-4 py-3 text-[#6B625A]" colSpan={4}>
                          TROVELLA Fine Jewellery Order #{printOrder.id}
                        </td>
                      </tr>
                    ) : (
                      parseOrderItems(printOrder.items).map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-3 font-semibold text-[#1C1815]">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={resolveOrderItemImage(item, products)}
                                alt={item.title}
                                onError={(e) => {
                                  if (
                                    e.currentTarget.src !== DEFAULT_JEWEL_IMAGE
                                  ) {
                                    e.currentTarget.src = DEFAULT_JEWEL_IMAGE;
                                  }
                                }}
                                className="w-10 h-10 rounded-lg object-cover border border-[#E7DFD1] shrink-0 bg-[#F3EDE2]"
                              />
                              <span>{item.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-right">
                            ₹{item.price.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3 text-right font-bold">
                            ₹
                            {(item.price * item.quantity).toLocaleString(
                              "en-IN"
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col items-end space-y-1 text-xs pt-2">
                {printOrder.coupon_applied && (
                  <p className="text-emerald-700 font-bold">
                    Discount ({printOrder.coupon_applied}): -₹
                    {(
                      Number(printOrder.discount_amount) || 0
                    ).toLocaleString("en-IN")}
                  </p>
                )}
                <p className="text-base font-serif font-bold text-[#1C1815]">
                  Total Payable: ₹
                  {Number(
                    printOrder.total_amount || printOrder.total || 0
                  ).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmDelete && (
        <div
          onClick={() => !isDeletingItem && setConfirmDelete(null)}
          className="fixed inset-0 z-[70] bg-[#1C1815]/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-[#1C1815] rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E7DFD1] space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-xl text-[#1C1815]">
                Confirm Deletion
              </h3>
              <p className="text-xs text-[#5A5149] leading-relaxed">
                Are you sure you want to permanently delete{" "}
                <strong className="text-[#1C1815]">
                  {confirmDelete.label}
                </strong>
                ? This will update the live storefront immediately.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeletingItem}
                onClick={() => setConfirmDelete(null)}
                className="flex-1 min-h-[44px] rounded-full border border-[#E7DFD1] bg-[#FAF7F2] text-xs font-bold text-[#1C1815] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingItem}
                onClick={handleConfirmDelete}
                className="flex-1 min-h-[44px] rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
              >
                {isDeletingItem ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Add / Edit Modal */}
      {isProductModalOpen && (
        <div
          onClick={() => setIsProductModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#1C1815]/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E7DFD1]"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-[#1C1815]">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h3>
              <button
                type="button"
                aria-label="Close product modal"
                onClick={() => setIsProductModalOpen(false)}
                className="w-11 h-11 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="space-y-4 text-xs sm:text-sm"
            >
              <div>
                <label className="block font-bold text-[#4A423B] mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Heirloom Gold Necklace"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none"
                />
              </div>

              <div className="bg-[#FAF7F2] p-3.5 rounded-2xl border border-[#E7DFD1]">
                <label className="block font-bold text-[#1C1815] mb-1">
                  Product Photo
                </label>
                <p className="text-[11px] text-[#6B625A] mb-2">
                  Upload directly to Supabase Storage or paste an image URL
                </p>

                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingProductImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[44px] px-4 py-2 bg-white border border-[#E2D8C8] rounded-xl font-bold text-xs shadow-2xs hover:bg-[#F3EDE2] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4 text-[#6E1630]" />
                    <span>
                      {isUploadingProductImage ? "Uploading..." : "Upload Photo"}
                    </span>
                  </button>
                </div>

                <div className="mt-2.5">
                  <input
                    type="text"
                    placeholder="Or paste direct image URL (https://...)"
                    value={pImage}
                    onChange={(e) => {
                      setPImage(e.target.value);
                      setPImageError(false);
                    }}
                    className="w-full min-h-[44px] px-3 py-2 text-xs bg-white border border-[#E7DFD1] rounded-xl"
                  />
                </div>

                {pImage.trim() && (
                  <div className="mt-3 p-2.5 bg-white rounded-xl border border-[#E7DFD1] flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E7DFD1] bg-[#F3EDE2] shrink-0">
                      <img
                        src={pImage.trim()}
                        alt="Live product preview"
                        onLoad={() => setPImageError(false)}
                        onError={() => setPImageError(true)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C6D46]">
                        Live Image Preview
                      </p>
                      <p className="text-[11px] text-[#6B625A] truncate">
                        {pImageError
                          ? "Unable to load preview from this URL"
                          : pImage.trim()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPImage("");
                        setPImageError(false);
                      }}
                      className="min-h-[36px] px-2.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4A423B] mb-1">
                    Sale Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="899"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4A423B] mb-1">
                    Original Price / MRP (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="1499"
                    value={pOriginalPrice}
                    onChange={(e) => setPOriginalPrice(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4A423B] mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4A423B] mb-1">
                    Category
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none cursor-pointer"
                  >
                    <option value="Necklaces">Necklaces</option>
                    <option value="Earrings">Earrings</option>
                    <option value="Bracelets">Bracelets</option>
                    <option value="Rings">Rings</option>
                    <option value="Sets">Jewellery Sets</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#4A423B] mb-1">
                  Product Description
                </label>
                <textarea
                  rows={2}
                  placeholder="18K PVD gold over 316L stainless steel"
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EFE8DC]">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="min-h-[44px] px-4 py-2 font-bold text-[#6B625A] hover:bg-[#FAF7F2] rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProduct || isUploadingProductImage}
                  className="min-h-[44px] px-6 py-2.5 font-bold bg-[#6E1630] hover:bg-[#541024] text-white rounded-full shadow disabled:opacity-50 cursor-pointer"
                >
                  {isSavingProduct ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {isCouponModalOpen && (
        <div
          onClick={() => setIsCouponModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#1C1815]/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E7DFD1]"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-[#1C1815]">
                {editingCoupon ? "Edit Discount Coupon" : "Create Discount Coupon"}
              </h3>
              <button
                type="button"
                aria-label="Close coupon modal"
                onClick={() => {
                  setIsCouponModalOpen(false);
                  setEditingCoupon(null);
                }}
                className="w-11 h-11 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleSaveCoupon}
              className="space-y-4 text-xs sm:text-sm"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block font-bold text-[#4A423B]">
                    Coupon Code *
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomCouponCode}
                    className="text-xs font-bold text-[#6E1630] hover:underline cursor-pointer"
                  >
                    ⚡ Auto Generate
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. FESTIVE20"
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl uppercase font-mono tracking-wider focus:border-[#6E1630] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCType("percent")}
                  className={`min-h-[44px] py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    cType === "percent"
                      ? "bg-[#6E1630] text-white border-[#6E1630]"
                      : "bg-[#FAF7F2] text-[#4A423B] border-[#E7DFD1]"
                  }`}
                >
                  Percentage (%)
                </button>
                <button
                  type="button"
                  onClick={() => setCType("flat")}
                  className={`min-h-[44px] py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    cType === "flat"
                      ? "bg-[#6E1630] text-white border-[#6E1630]"
                      : "bg-[#FAF7F2] text-[#4A423B] border-[#E7DFD1]"
                  }`}
                >
                  Flat Amount (₹)
                </button>
              </div>

              <div>
                <label className="block font-bold text-[#4A423B] mb-1">
                  {cType === "percent"
                    ? "Discount Percentage (%) *"
                    : "Flat Discount (₹) *"}
                </label>
                <input
                  type="number"
                  required
                  placeholder={cType === "percent" ? "15" : "150"}
                  value={cDiscount}
                  onChange={(e) => setCDiscount(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#4A423B] mb-1">
                  Minimum Order Amount (₹)
                </label>
                <input
                  type="number"
                  placeholder="499"
                  value={cMinOrder}
                  onChange={(e) => setCMinOrder(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EFE8DC]">
                <button
                  type="button"
                  onClick={() => {
                    setIsCouponModalOpen(false);
                    setEditingCoupon(null);
                  }}
                  className="min-h-[44px] px-4 py-2 font-bold text-[#6B625A] hover:bg-[#FAF7F2] rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingCoupon}
                  className="min-h-[44px] px-6 py-2.5 font-bold bg-[#6E1630] hover:bg-[#541024] text-white rounded-full shadow disabled:opacity-50 cursor-pointer"
                >
                  {isSavingCoupon
                    ? editingCoupon
                      ? "Saving..."
                      : "Creating..."
                    : editingCoupon
                    ? "Save Changes"
                    : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Banner Add Modal */}
      {isBannerModalOpen && (
        <div
          onClick={() => setIsBannerModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#1C1815]/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E7DFD1] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-[#1C1815]">
                {editingBanner
                  ? "Edit Hero Slider Banner"
                  : "Add Hero Slider Banner"}
              </h3>
              <button
                type="button"
                aria-label="Close banner modal"
                onClick={() => {
                  setIsBannerModalOpen(false);
                  setEditingBanner(null);
                }}
                className="w-11 h-11 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleSaveBanner}
              className="space-y-4 text-xs sm:text-sm"
            >
              <div>
                <label className="block font-bold text-[#4A423B] mb-1">
                  Banner Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ROYAL NECKLACES"
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none font-bold text-[#1C1815]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#4A423B] mb-1">
                  Subtitle / Offer *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 18K PVD Gold • Festive Edit"
                  value={bSubtitle}
                  onChange={(e) => setBSubtitle(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none text-[#1C1815]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#4A423B] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Handcrafted 18K Gold Plated Masterpieces"
                  value={bDescription}
                  onChange={(e) => setBDescription(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none text-[#1C1815]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4A423B] mb-1">
                    Badge Tag
                  </label>
                  <input
                    type="text"
                    placeholder="Festive Special"
                    value={bTag}
                    onChange={(e) => setBTag(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none text-[#1C1815]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#4A423B] mb-1">
                    Target Category
                  </label>
                  <select
                    value={bCategoryTarget}
                    onChange={(e) => setBCategoryTarget(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#FAF7F2] border border-[#E7DFD1] rounded-xl focus:border-[#6E1630] outline-none text-[#1C1815] cursor-pointer"
                  >
                    <option value="Necklaces">Necklaces</option>
                    <option value="Earrings">Earrings</option>
                    <option value="Bracelets">Bracelets</option>
                    <option value="Rings">Rings</option>
                    <option value="All">All Jewels</option>
                  </select>
                </div>
              </div>

              {/* Banner Image Upload */}
              <div className="bg-[#FAF7F2] p-3.5 rounded-2xl border border-[#E7DFD1]">
                <label className="block font-bold text-[#1C1815] mb-1">
                  Banner Image *
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    ref={bannerFileInputRef}
                    onChange={handleBannerImageFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingBannerImage}
                    onClick={() => bannerFileInputRef.current?.click()}
                    className="min-h-[44px] px-4 py-2 bg-white border border-[#E2D8C8] rounded-xl font-bold text-xs shadow-2xs hover:bg-[#F3EDE2] cursor-pointer text-[#1C1815] disabled:opacity-50 inline-flex items-center gap-1.5"
                  >
                    <Camera className="w-4 h-4 text-[#6E1630]" />
                    <span>
                      {isUploadingBannerImage
                        ? "Uploading..."
                        : "Select Image File"}
                    </span>
                  </button>
                </div>
                <div className="mt-2.5">
                  <input
                    type="text"
                    placeholder="Or paste direct image URL (https://...)"
                    value={bImageUrl}
                    onChange={(e) => {
                      setBImageUrl(e.target.value);
                      setBImageError(false);
                    }}
                    className="w-full min-h-[44px] px-3 py-2 text-xs bg-white border border-[#E7DFD1] rounded-xl text-[#1C1815]"
                  />
                </div>

                {bImageUrl.trim() && (
                  <div className="mt-3 p-2.5 bg-white rounded-xl border border-[#E7DFD1] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C6D46]">
                        Live Banner Preview
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setBImageUrl("");
                          setBImageError(false);
                        }}
                        className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="w-full aspect-[16/7] rounded-xl overflow-hidden border border-[#E7DFD1] bg-[#F3EDE2]">
                      <img
                        src={bImageUrl.trim()}
                        alt="Live banner preview"
                        onLoad={() => setBImageError(false)}
                        onError={() => setBImageError(true)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {bImageError && (
                      <p className="text-[11px] text-rose-700 font-medium">
                        Unable to load preview from this image URL.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EFE8DC]">
                <button
                  type="button"
                  onClick={() => {
                    setIsBannerModalOpen(false);
                    setEditingBanner(null);
                  }}
                  className="min-h-[44px] px-4 py-2 font-bold text-[#6B625A] hover:bg-[#FAF7F2] rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingBanner || isUploadingBannerImage}
                  className="min-h-[44px] px-6 py-2.5 font-bold bg-[#6E1630] hover:bg-[#541024] text-white rounded-full shadow disabled:opacity-50 cursor-pointer"
                >
                  {isSavingBanner
                    ? "Saving..."
                    : editingBanner
                    ? "Save Banner"
                    : "Publish Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
