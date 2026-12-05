"use client";

import React, { useState } from "react";
import CategoriesSection from "@/components/shop-page/filters/CategoriesSection";
import ColorsSection from "@/components/shop-page/filters/ColorsSection";
import DressStyleSection from "@/components/shop-page/filters/DressStyleSection";
import PriceSection from "@/components/shop-page/filters/PriceSection";
import SizeSection from "@/components/shop-page/filters/SizeSection";
import { Button } from "@/components/ui/button";

type FiltersProps = {
  onApplyPrice?: (range: [number, number]) => void;
  onReset?: () => void;
};

const Filters = ({ onApplyPrice, onReset }: FiltersProps) => {
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300]);

  return (
    <>
      <hr className="border-t-black/10" />
      <CategoriesSection />
      <hr className="border-t-black/10" />
      <PriceSection value={priceRange} onChange={setPriceRange} />
      <hr className="border-t-black/10" />
      <ColorsSection />
      <hr className="border-t-black/10" />
      <SizeSection />
      <hr className="border-t-black/10" />
      <DressStyleSection />
      <div className="space-y-2">
        <Button
          type="button"
          onClick={() => onApplyPrice?.(priceRange)}
          className="bg-black w-full rounded-full text-sm font-medium py-4 h-12"
        >
          Apply Filter
        </Button>
        {onReset && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setPriceRange([0, 300]);
              onReset();
            }}
            className="w-full rounded-full text-sm font-medium h-10"
          >
            Reset
          </Button>
        )}
      </div>
    </>
  );
};

export default Filters;
