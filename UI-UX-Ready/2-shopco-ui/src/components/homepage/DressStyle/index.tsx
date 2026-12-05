import { cn } from "@/lib/utils";
import { integralCF } from "@/styles/fonts";
import React from "react";
import * as motion from "framer-motion/client";
import DressStyleCard from "./DressStyleCard";

const DressStyle = () => {
  return (
    <div className="px-4 xl:px-0">
      <section className="max-w-frame mx-auto bg-[#F0F0F0] px-6 pb-6 pt-10 md:p-[70px] rounded-[40px] text-center">
        <motion.h2
          initial={{ y: "100px", opacity: 0 }}
          whileInView={{ y: "0", opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={cn([
            integralCF.className,
            "text-[32px] leading-[36px] md:text-5xl mb-8 md:mb-14 capitalize",
          ])}
        >
          BROWSE BY dress STYLE
        </motion.h2>
        <motion.div
          initial={{ y: "100px", opacity: 0 }}
          whileInView={{ y: "0", opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="flex flex-col sm:flex-row md:h-[289px] space-y-4 sm:space-y-0 sm:space-x-5 mb-4 sm:mb-5"
        >
          <DressStyleCard
            title="Casual Outerwear"
            url="/shop?category=jacket"
            className="md:max-w-[260px] lg:max-w-[360px] xl:max-w-[407px] h-[190px] bg-cover bg-center bg-[url('https://cf.cjdropshipping.com/ae2928b3-c1bb-4841-a3f3-ee6f77039e36.png')]"
          />
          <DressStyleCard
            title="Executive Watches"
            url="/shop?category=watch"
            className="md:max-w-[684px] h-[190px] bg-cover bg-center bg-[url('https://cf.cjdropshipping.com/20180914/1287587721970.png')]"
          />
        </motion.div>
        <motion.div
          initial={{ y: "100px", opacity: 0 }}
          whileInView={{ y: "0", opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1, duration: 0.6 }}
          className="flex flex-col sm:flex-row md:h-[289px] space-y-5 sm:space-y-0 sm:space-x-5"
        >
          <DressStyleCard
            title="Street Sneakers"
            url="/shop?category=sneakers"
            className="md:max-w-[684px] h-[190px] bg-cover bg-center bg-[url('https://cf.cjdropshipping.com/41fc1565-22cc-423e-8617-3646de340d64.jpg')]"
          />
          <DressStyleCard
            title="Carry & Totes"
            url="/shop?category=bag"
            className="md:max-w-[260px] lg:max-w-[360px] xl:max-w-[407px] h-[190px] bg-cover bg-center bg-[url('https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg')]"
          />
        </motion.div>
      </section>
    </div>
  );
};

export default DressStyle;
