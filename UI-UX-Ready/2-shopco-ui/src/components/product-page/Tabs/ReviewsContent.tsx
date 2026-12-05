"use client";

import { Button } from "@/components/ui/button";
import React, { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ReviewCard from "@/components/common/ReviewCard";
import { reviewsData } from "@/app/page";

const ReviewsContent = () => {
  const [reviews, setReviews] = useState(reviewsData);
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [sort, setSort] = useState("latest");

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sort === "most-relevant") return b.rating - a.rating;
    if (sort === "oldest") return a.id - b.id;
    return b.id - a.id;
  });

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.trim() || !content.trim()) return;
    setReviews([
      {
        id: Date.now(),
        user: user.trim(),
        content: content.trim(),
        rating,
        date: new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      },
      ...reviews,
    ]);
    setUser("");
    setContent("");
    setRating(5);
    setShowForm(false);
  };

  return (
    <section>
      <div className="flex items-center justify-between flex-col sm:flex-row mb-5 sm:mb-6">
        <div className="flex items-center mb-4 sm:mb-0">
          <h3 className="text-xl sm:text-2xl font-bold text-black mr-2">
            All Reviews
          </h3>
          <span className="text-sm sm:text-base text-black/60">({reviews.length})</span>
        </div>
        <div className="flex items-center space-x-2.5">
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="min-w-[120px] font-medium text-xs sm:text-base px-4 py-3 sm:px-5 sm:py-4 text-black bg-[#F0F0F0] border-none rounded-full h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">Latest</SelectItem>
              <SelectItem value="most-relevant">Most Relevant</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="sm:min-w-[166px] px-4 py-3 sm:px-5 sm:py-4 rounded-full bg-black font-medium text-xs sm:text-base h-12"
          >
            {showForm ? "Cancel" : "Write a Review"}
          </Button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleAddReview}
          className="mb-6 p-5 rounded-[20px] border border-black/10 bg-[#F9F9F9] space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Your name"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              className="flex-1 rounded-full border border-black/15 px-4 py-2 text-sm bg-white outline-none"
              required
            />
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-full border border-black/15 px-4 py-2 text-sm bg-white outline-none"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={3}
            placeholder="Share your thoughts on this item..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-2xl border border-black/15 p-3 text-sm bg-white outline-none"
            required
          />
          <Button type="submit" className="rounded-full bg-black px-6">
            Post Review
          </Button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5 sm:mb-9">
        {sortedReviews.map((review) => (
          <ReviewCard key={review.id} data={review} isAction isDate />
        ))}
      </div>
    </section>
  );
};

export default ReviewsContent;
