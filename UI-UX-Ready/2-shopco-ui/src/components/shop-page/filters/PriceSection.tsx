import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";

type PriceSectionProps = {
  value?: [number, number];
  onChange?: (range: [number, number]) => void;
};

const PriceSection = ({ value, onChange }: PriceSectionProps) => {
  return (
    <Accordion type="single" collapsible defaultValue="filter-price">
      <AccordionItem value="filter-price" className="border-none">
        <AccordionTrigger className="text-black font-bold text-xl hover:no-underline p-0 py-0.5">
          Price
        </AccordionTrigger>
        <AccordionContent className="pt-4" contentClassName="overflow-visible">
          <Slider
            defaultValue={value ?? [0, 300]}
            min={0}
            max={300}
            step={5}
            label="$"
            onValueChange={(vals) => {
              if (vals.length === 2) {
                onChange?.([vals[0], vals[1]]);
              }
            }}
          />
          <div className="mb-3" />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default PriceSection;
