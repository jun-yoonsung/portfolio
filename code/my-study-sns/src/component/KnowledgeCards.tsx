"use client";

import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
// Remove useRouter import as handleProtectedClick is removed
import React from "react";

export default function KnowledgeCards() {
  const { posts } = useAuth(); // isLoggedIn is no longer needed here

  const knowledgeCardPosts = posts.filter(post => post.isKnowledgeCard);

  // handleProtectedClick function is removed

  if (knowledgeCardPosts.length === 0) {
    return null;
  }

  return (
    <div className="p-5 bg-gray-100 dark:bg-gray-800">
      <div className="max-w-screen-xl mx-auto">
        <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">추천 지식카드</h2>
        <div className="flex space-x-4 overflow-x-auto pb-4">
          {knowledgeCardPosts.map(post => (
            // ▼▼▼ onClick handler removed from the Link component ▼▼▼
            <Link 
              key={post.id} 
              href={`/post/${post.id}`} 
              // onClick={handleProtectedClick} <-- This line is removed
              className="block flex-shrink-0 w-80 bg-white dark:bg-gray-700 rounded-lg shadow hover:shadow-lg transition-shadow"
            >
              <div className="p-4">
                <span className="text-xs font-semibold text-white bg-blue-500 px-2 py-1 rounded-full">{post.tag}</span>
                <h3 className="font-bold text-lg mt-2 truncate text-gray-900 dark:text-gray-50">{post.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 h-10 overflow-hidden text-ellipsis">
                  {/* Ensure summary exists before displaying */}
                  {post.summary || post.text.substring(0, 100) + "..."} 
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}