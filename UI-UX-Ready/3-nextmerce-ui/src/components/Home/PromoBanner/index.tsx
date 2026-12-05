import React from "react";
import Image from "next/image";

const PromoBanner = () => {
  return (
    <section className="overflow-hidden py-20">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* <!-- promo banner big --> */}
        <div className="relative z-1 overflow-hidden rounded-lg bg-[#F5F5F7] py-12.5 lg:py-17.5 xl:py-22.5 px-4 sm:px-7.5 lg:px-14 xl:px-19 mb-7.5">
          <div className="max-w-[550px] w-full">
            <span className="block font-medium text-xl text-dark mb-3">
              61 Keys Digital Music Piano
            </span>

            <h2 className="font-bold text-xl lg:text-heading-4 xl:text-heading-3 text-dark mb-5">
              UP TO 30% OFF
            </h2>

            <p>
              Full-size portable digital synthesizer keyboard stocked in Runnerflo Warehouse with dynamic rhythm tones and fast global fulfillment.
            </p>

            <a
              href="#"
              className="inline-flex font-medium text-custom-sm text-white bg-blue py-[11px] px-9.5 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5"
            >
              Buy Now
            </a>
          </div>

          <Image
            src="https://cf.cjdropshipping.com/bda12b87-a99a-4cf1-ac78-42eb98aaf5c5.jpg"
            alt="61 Keys Digital Piano"
            className="absolute bottom-4 right-4 lg:right-26 -z-1 rounded-xl"
            width={274}
            height={274}
          />
        </div>

        <div className="grid gap-7.5 grid-cols-1 lg:grid-cols-2">
          {/* <!-- promo banner small --> */}
          <div className="relative z-1 overflow-hidden rounded-lg bg-[#DBF4F3] py-10 xl:py-16 px-4 sm:px-7.5 xl:px-10">
            <Image
              src="https://cf.cjdropshipping.com/20200806/1084144593179.jpg"
              alt="LED Cat Ear Headphones"
              className="absolute top-1/2 -translate-y-1/2 left-3 sm:left-10 -z-1 rounded-xl"
              width={210}
              height={210}
            />

            <div className="text-right">
              <span className="block text-lg text-dark mb-1.5">
                LED Cat Ear Wireless Headset
              </span>

              <h2 className="font-bold text-xl lg:text-heading-4 text-dark mb-2.5">
                Studio &amp; Gaming Audio
              </h2>

              <p className="font-semibold text-custom-1 text-teal">
                Flat 20% off
              </p>

              <a
                href="#"
                className="inline-flex font-medium text-custom-sm text-white bg-teal py-2.5 px-8.5 rounded-md ease-out duration-200 hover:bg-teal-dark mt-9"
              >
                Grab Now
              </a>
            </div>
          </div>

          {/* <!-- promo banner small --> */}
          <div className="relative z-1 overflow-hidden rounded-lg bg-[#FFECE1] py-10 xl:py-16 px-4 sm:px-7.5 xl:px-10">
            <Image
              src="https://cf.cjdropshipping.com/1618657006096.png"
              alt="Automatic Mechanical Watch"
              className="absolute top-1/2 -translate-y-1/2 right-3 sm:right-8.5 -z-1 rounded-xl"
              width={200}
              height={200}
            />

            <div>
              <span className="block text-lg text-dark mb-1.5">
                Square Hollow Mechanical Watch
              </span>

              <h2 className="font-bold text-xl lg:text-heading-4 text-dark mb-2.5">
                Up to <span className="text-orange">35%</span> off
              </h2>

              <p className="max-w-[285px] text-custom-sm">
                Exposed precision mechanical dial crafted for everyday casual and executive outfits.
              </p>

              <a
                href="#"
                className="inline-flex font-medium text-custom-sm text-white bg-orange py-2.5 px-8.5 rounded-md ease-out duration-200 hover:bg-orange-dark mt-7.5"
              >
                Buy Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
