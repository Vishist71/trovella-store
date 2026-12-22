-- ============================================================================
-- TROVELLA (Everyday Fine Jewellery) — Safe Idempotent Supabase RLS Script
-- ============================================================================
-- Authorized Admin Email: vishistagrahari379@gmail.com
--
-- ARCHITECTURE NOTES FROM CODEBASE AUDIT:
-- 1. All client storefront queries (src/app/page.tsx) and /api/orders/quote
--    currently use the public anon Supabase client (src/lib/supabase.ts).
--    Customers authenticate via Fast2SMS OTP + localStorage (NOT Supabase Auth).
-- 2. The slider banners table queried in src/app/page.tsx and src/app/admin/page.tsx
--    is `public.banners`. If `public.hero_banners` also exists, this script
--    safely applies the same policies to it inside a guarded DO block.
-- 3. Customer orders:
--    - Client checkout (COD & post-verify Razorpay) performs `orders` INSERT.
--    - Customer "My Orders" lookup queries `orders` SELECT filtered by phone.
--    - Therefore `orders` keeps SELECT and INSERT open while locking UPDATE
--      and DELETE strictly to the admin JWT email so order totals, statuses,
--      and AWB tracking cannot be altered by anon clients.
--    - IMPORTANT SIDE-EFFECT NOTES FOR FUTURE SERVER HARDENING:
--      a) Locking `products` UPDATE strictly to the admin email blocks the
--         unauthenticated client-side `deductStockInDatabase()` call in
--         src/app/page.tsx (orders still complete because that update error
--         is non-blocking, but stock won't auto-decrement on customer purchase
--         until stock deduction moves to a server route with SUPABASE_SERVICE_ROLE_KEY).
--      b) Locking `orders` UPDATE strictly to the admin email prevents anon
--         clients from tampering with orders, which also blocks client-side
--         self-serve `Cancel Order` / `Request Return` in `My Orders` until
--         those actions move to a server route with SUPABASE_SERVICE_ROLE_KEY.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PRODUCTS (Public SELECT; Admin-only INSERT / UPDATE / DELETE)
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read products" ON public.products;
DROP POLICY IF EXISTS "Admin insert products" ON public.products;
DROP POLICY IF EXISTS "Admin update products" ON public.products;
DROP POLICY IF EXISTS "Admin delete products" ON public.products;

CREATE POLICY "Public read products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin insert products"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

CREATE POLICY "Admin update products"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com')
  WITH CHECK (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

CREATE POLICY "Admin delete products"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

-- ----------------------------------------------------------------------------
-- 2. COUPONS (Public SELECT; Admin-only INSERT / UPDATE / DELETE)
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admin insert coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admin update coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admin delete coupons" ON public.coupons;

CREATE POLICY "Public read coupons"
  ON public.coupons
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin insert coupons"
  ON public.coupons
  FOR INSERT
  TO authenticated
  WITH CHECK (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

CREATE POLICY "Admin update coupons"
  ON public.coupons
  FOR UPDATE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com')
  WITH CHECK (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

CREATE POLICY "Admin delete coupons"
  ON public.coupons
  FOR DELETE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

-- ----------------------------------------------------------------------------
-- 3. BANNERS (Codebase queries `public.banners`; Public SELECT; Admin writes)
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.banners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read banners" ON public.banners;
DROP POLICY IF EXISTS "Admin insert banners" ON public.banners;
DROP POLICY IF EXISTS "Admin update banners" ON public.banners;
DROP POLICY IF EXISTS "Admin delete banners" ON public.banners;

CREATE POLICY "Public read banners"
  ON public.banners
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin insert banners"
  ON public.banners
  FOR INSERT
  TO authenticated
  WITH CHECK (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

CREATE POLICY "Admin update banners"
  ON public.banners
  FOR UPDATE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com')
  WITH CHECK (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

CREATE POLICY "Admin delete banners"
  ON public.banners
  FOR DELETE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

-- Optional guard in case `public.hero_banners` also exists in your project
DO $$
BEGIN
  IF to_regclass('public.hero_banners') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY';

    EXECUTE 'DROP POLICY IF EXISTS "Public read hero_banners" ON public.hero_banners';
    EXECUTE 'DROP POLICY IF EXISTS "Admin insert hero_banners" ON public.hero_banners';
    EXECUTE 'DROP POLICY IF EXISTS "Admin update hero_banners" ON public.hero_banners';
    EXECUTE 'DROP POLICY IF EXISTS "Admin delete hero_banners" ON public.hero_banners';

    EXECUTE 'CREATE POLICY "Public read hero_banners" ON public.hero_banners FOR SELECT TO anon, authenticated USING (true)';
    EXECUTE 'CREATE POLICY "Admin insert hero_banners" ON public.hero_banners FOR INSERT TO authenticated WITH CHECK (LOWER(COALESCE(auth.jwt() ->> ''email'', '''')) = ''vishistagrahari379@gmail.com'')';
    EXECUTE 'CREATE POLICY "Admin update hero_banners" ON public.hero_banners FOR UPDATE TO authenticated USING (LOWER(COALESCE(auth.jwt() ->> ''email'', '''')) = ''vishistagrahari379@gmail.com'') WITH CHECK (LOWER(COALESCE(auth.jwt() ->> ''email'', '''')) = ''vishistagrahari379@gmail.com'')';
    EXECUTE 'CREATE POLICY "Admin delete hero_banners" ON public.hero_banners FOR DELETE TO authenticated USING (LOWER(COALESCE(auth.jwt() ->> ''email'', '''')) = ''vishistagrahari379@gmail.com'')';
  END IF;
END
$$;

-- ----------------------------------------------------------------------------
-- 4. ORDERS (Preserves client checkout INSERT & My Orders SELECT; Admin UPDATE/DELETE)
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow storefront & admin read orders" ON public.orders;
DROP POLICY IF EXISTS "Allow storefront checkout insert orders" ON public.orders;
DROP POLICY IF EXISTS "Admin update orders" ON public.orders;
DROP POLICY IF EXISTS "Admin delete orders" ON public.orders;

-- Required so guest/OTP customers can view "My Orders" (.eq('phone', phone))
-- and admin can list all orders without breaking existing client queries.
CREATE POLICY "Allow storefront & admin read orders"
  ON public.orders
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Required so COD & post-Razorpay storefront checkout can save orders client-side.
CREATE POLICY "Allow storefront checkout insert orders"
  ON public.orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Strictly restrict status updates, courier/AWB edits, and deletions to Admin.
CREATE POLICY "Admin update orders"
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com')
  WITH CHECK (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');

CREATE POLICY "Admin delete orders"
  ON public.orders
  FOR DELETE
  TO authenticated
  USING (LOWER(COALESCE(auth.jwt() ->> 'email', '')) = 'vishistagrahari379@gmail.com');
