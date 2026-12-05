"use client";

import BreadcrumbShop from "@/components/shop-page/BreadcrumbShop";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MobileFilters from "@/components/shop-page/filters/MobileFilters";
import Filters from "@/components/shop-page/filters";
import { FiSliders } from "react-icons/fi";
import { newArrivalsData, relatedProductData, topSellingData } from "../page";
import ProductCard from "@/components/common/ProductCard";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Product } from "@/types/product.types";

const allProducts: Product[] = [
  ...newArrivalsData,
  ...topSellingData,
  ...relatedProductData,
];

function effectivePrice(p: Product) {
  if (p.discount.percentage > 0) {
    return Math.round(p.price - (p.price * p.discount.percentage) / 100);
  }
  if (p.discount.amount > 0) {
    return Math.round(p.price - p.discount.amount);
  }
  return p.price;
}

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const style = searchParams.get("style") || "";

  const [sortBy, setSortBy] = useState("most-popular");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300]);
  const [page, setPage] = useState(1);
  const perPage = 6;

  const filtered = useMemo(() => {
    let list = allProducts.filter((p) => {
      const price = effectivePrice(p);
      if (price < priceRange[0] || price > priceRange[1]) return false;
      if (search && !p.title.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (category) {
        const key = category.toLowerCase().replace(/s$/, "");
        if (!p.title.toLowerCase().includes(key)) return false;
      }
      return true;
    });

    if (sortBy === "low-price") {
      list = [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    } else if (sortBy === "high-price") {
      list = [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    } else {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [search, category, sortBy, priceRange]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const heading = category
    ? category
    : style
    ? style
    : search
    ? `Search: "${search}"`
    : "Casual";

  return (
    <main className="pb-20">
      <div className="max-w-frame mx-auto px-4 xl:px-0">
        <hr className="h-[1px] border-t-black/10 mb-5 sm:mb-6" />
        <BreadcrumbShop />
        <div className="flex md:space-x-5 items-start">
          <div className="hidden md:block min-w-[295px] max-w-[295px] border border-black/10 rounded-[20px] px-5 md:px-6 py-5 space-y-5 md:space-y-6">
            <div className="flex items-center justify-between">
              <span className="font-bold text-black text-xl">Filters</span>
              <FiSliders className="text-2xl text-black/40" />
            </div>
            <Filters
              onApplyPrice={(range) => {
                setPriceRange(range);
                setPage(1);
              }}
              onReset={() => {
                setPriceRange([0, 300]);
                setPage(1);
                router.push("/shop");
              }}
            />
          </div>
          <div className="flex flex-col w-full space-y-5">
            <div className="flex flex-col lg:flex-row lg:justify-between">
              <div className="flex items-center justify-between">
                <h1 className="font-bold text-2xl md:text-[32px] capitalize">
                  {heading}
                </h1>
                <MobileFilters />
              </div>
              <div className="flex flex-col sm:items-center sm:flex-row">
                <span className="text-sm md:text-base text-black/60 mr-3">
                  Showing {paginated.length} of {filtered.length} Products
                </span>
                <div className="flex items-center">
                  Sort by:{" "}
                  <Select value={sortBy} onValueChange={(v) => setSortBy(v)}>
                    <SelectTrigger className="font-medium text-sm px-1.5 sm:text-base w-fit text-black bg-transparent shadow-none border-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="most-popular">Most Popular</SelectItem>
                      <SelectItem value="low-price">Low Price</SelectItem>
                      <SelectItem value="high-price">High Price</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            {paginated.length === 0 ? (
              <div className="py-16 text-center border border-black/10 rounded-[20px]">
                <p className="text-black/60 mb-4">No products match your filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setPriceRange([0, 300]);
                    router.push("/shop");
                  }}
                  className="px-6 py-2 rounded-full bg-black text-white text-sm"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="w-full grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
                {paginated.map((product) => (
                  <ProductCard key={product.id} data={product} />
                ))}
              </div>
            )}
            <hr className="border-t-black/10" />
            <Pagination className="justify-between">
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="border border-black/10"
              />
              <PaginationContent>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <PaginationItem key={p}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setPage(p);
                      }}
                      className="text-black/50 font-medium text-sm"
                      isActive={currentPage === p}
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ))}
              </PaginationContent>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                className="border border-black/10"
              />
            </Pagination>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
