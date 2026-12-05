import ProductListSec from "@/components/common/ProductListSec";
import Brands from "@/components/homepage/Brands";
import DressStyle from "@/components/homepage/DressStyle";
import Header from "@/components/homepage/Header";
import Reviews from "@/components/homepage/Reviews";
import { Product } from "@/types/product.types";
import { Review } from "@/types/review.types";

export const newArrivalsData: Product[] = [
  {
    id: 1,
    title: "FallWinter Cotton Padded Jacket 1014",
    srcUrl: "https://cf.cjdropshipping.com/quick/product/6a2b566b-11fa-4b79-b12c-fa1c21c63e30.jpg",
    gallery: [
      "https://cf.cjdropshipping.com/quick/product/6a2b566b-11fa-4b79-b12c-fa1c21c63e30.jpg",
      "https://cf.cjdropshipping.com/ae2928b3-c1bb-4841-a3f3-ee6f77039e36.png",
    ],
    price: 55,
    discount: { amount: 0, percentage: 15 },
    rating: 4.8,
  },
  {
    id: 2,
    title: "Lamb Fleece Button Street Jacket",
    srcUrl: "https://cf.cjdropshipping.com/ae2928b3-c1bb-4841-a3f3-ee6f77039e36.png",
    gallery: [
      "https://cf.cjdropshipping.com/ae2928b3-c1bb-4841-a3f3-ee6f77039e36.png",
    ],
    price: 29,
    discount: { amount: 0, percentage: 20 },
    rating: 4.6,
  },
  {
    id: 3,
    title: "Ingenious Handmade Workshop Tote Bag",
    srcUrl: "https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg",
    gallery: [
      "https://oss-cf.cjdropshipping.com/product/2025/04/23/05/6885b4fa-7bc0-4279-a0ff-6219b03579db.jpg",
    ],
    price: 38,
    discount: { amount: 0, percentage: 0 },
    rating: 4.9,
  },
  {
    id: 4,
    title: "Flying Knit Mesh Casual Sneakers",
    srcUrl: "https://cf.cjdropshipping.com/0a73c385-e3b7-4e12-932e-c25e9915d477.jpg",
    gallery: [
      "https://cf.cjdropshipping.com/0a73c385-e3b7-4e12-932e-c25e9915d477.jpg",
      "https://cf.cjdropshipping.com/41fc1565-22cc-423e-8617-3646de340d64.jpg",
    ],
    price: 22,
    discount: { amount: 0, percentage: 25 },
    rating: 4.7,
  },
];

export const topSellingData: Product[] = [
  {
    id: 5,
    title: "Mechanical Business Casual Watch",
    srcUrl: "https://cf.cjdropshipping.com/20180914/1287587721970.png",
    gallery: [
      "https://cf.cjdropshipping.com/20180914/1287587721970.png",
      "https://cf.cjdropshipping.com/1618657006096.png",
    ],
    price: 95,
    discount: { amount: 0, percentage: 15 },
    rating: 5.0,
  },
  {
    id: 6,
    title: "Sneakers Air Cushion Sole Casual Shoes",
    srcUrl: "https://cf.cjdropshipping.com/41fc1565-22cc-423e-8617-3646de340d64.jpg",
    gallery: [
      "https://cf.cjdropshipping.com/41fc1565-22cc-423e-8617-3646de340d64.jpg",
    ],
    price: 34,
    discount: { amount: 0, percentage: 20 },
    rating: 4.8,
  },
  {
    id: 7,
    title: "Autumn Slim Casual Student Jacket",
    srcUrl: "https://cf.cjdropshipping.com/20210118/1532832500093.jpg",
    gallery: [
      "https://cf.cjdropshipping.com/20210118/1532832500093.jpg",
    ],
    price: 28,
    discount: { amount: 0, percentage: 0 },
    rating: 4.5,
  },
  {
    id: 8,
    title: "Wash Canvas Tote Extension Strap Bag",
    srcUrl: "https://oss-cf.cjdropshipping.com/product/2025/03/11/05/09c5a682-a5c1-4150-8e66-ee1b04f01f88.jpg",
    gallery: [
      "https://oss-cf.cjdropshipping.com/product/2025/03/11/05/09c5a682-a5c1-4150-8e66-ee1b04f01f88.jpg",
    ],
    price: 23,
    discount: { amount: 0, percentage: 0 },
    rating: 4.7,
  },
];

export const relatedProductData: Product[] = [
  {
    id: 12,
    title: "Square Hollow Automatic Mechanical Watch",
    srcUrl: "https://cf.cjdropshipping.com/1618657006096.png",
    gallery: ["https://cf.cjdropshipping.com/1618657006096.png"],
    price: 42,
    discount: { amount: 0, percentage: 18 },
    rating: 4.8,
  },
  {
    id: 13,
    title: "Sequin Women's Sport Sneakers",
    srcUrl: "https://cf.cjdropshipping.com/15709824/1727194120788.jpg",
    gallery: ["https://cf.cjdropshipping.com/15709824/1727194120788.jpg"],
    price: 26,
    discount: { amount: 0, percentage: 12 },
    rating: 4.6,
  },
  {
    id: 14,
    title: "Full Circle Sleep Monitoring Watch",
    srcUrl: "https://cf.cjdropshipping.com/1620095706598.jpg",
    gallery: ["https://cf.cjdropshipping.com/1620095706598.jpg"],
    price: 24,
    discount: { amount: 0, percentage: 25 },
    rating: 4.9,
  },
  {
    id: 15,
    title: "TUNE120TWS Wireless Earbuds",
    srcUrl: "https://cf.cjdropshipping.com/20200708/1428098650339.png",
    gallery: ["https://cf.cjdropshipping.com/20200708/1428098650339.png"],
    price: 22,
    discount: { amount: 0, percentage: 10 },
    rating: 4.8,
  },
];

export const reviewsData: Review[] = [
  {
    id: 1,
    user: "Alex K.",
    content: `"Stocking outerwear and accessories directly through Runnerflo Warehouse completely upgraded our storefront margin and dispatch speed."`,
    rating: 5,
    date: "April 02, 2026",
  },
  {
    id: 2,
    user: "Sarah M.",
    content: `"I'm blown away by the quality of the Lamb Fleece Jacket and Handmade Tote Bag sourced from Runnerflo Fashion. Every piece exceeded expectations."`,
    rating: 5,
    date: "April 05, 2026",
  },
  {
    id: 3,
    user: "Ethan R.",
    content: `"The Air Cushion Sneakers feel super light and accurate to sizing. Verified warehouse quality photos match 100% what arrives at the door."`,
    rating: 5,
    date: "April 07, 2026",
  },
  {
    id: 4,
    user: "Olivia P.",
    content: `"The Mechanical Watch adds real luxury appeal to our capsule catalog while keeping wholesale cost low."`,
    rating: 5,
    date: "April 08, 2026",
  },
  {
    id: 5,
    user: "Liam K.",
    content: `"Clean silhouettes, consistent packaging, and quick tracking sync via Runnerflo."`,
    rating: 5,
    date: "April 09, 2026",
  },
  {
    id: 6,
    user: "Samantha D.",
    content: `"My go-to store for minimalist everyday bags and urban sneakers curated through Runnerflo Warehouse."`,
    rating: 5,
    date: "April 10, 2026",
  },
];

export default function Home() {
  return (
    <>
      <Header />
      <Brands />
      <main className="my-[50px] sm:my-[72px]">
        <ProductListSec
          title="NEW ARRIVALS"
          data={newArrivalsData}
          viewAllLink="/shop#new-arrivals"
        />
        <div className="max-w-frame mx-auto px-4 xl:px-0">
          <hr className="h-[1px] border-t-black/10 my-10 sm:my-16" />
        </div>
        <div className="mb-[50px] sm:mb-20">
          <ProductListSec
            title="top selling"
            data={topSellingData}
            viewAllLink="/shop#top-selling"
          />
        </div>
        <div className="mb-[50px] sm:mb-20">
          <DressStyle />
        </div>
        <Reviews data={reviewsData} />
      </main>
    </>
  );
}
