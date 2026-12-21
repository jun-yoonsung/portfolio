"use client";

import MainLayout from "@/component/MainLayout"; // 경로 수정
import { useAuth, Post } from "@/contexts/AuthContext";
import Link from "next/link";
import { useState, useMemo } from "react";
import { HiSearch } from "react-icons/hi";
import { BsCheckCircleFill } from "react-icons/bs";

// 날짜 변환 함수
const formatRelativeTime = (date: string | Date): string => {
  const now = new Date();
  const postDate = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - postDate.getTime()) / 1000);

  if (diffInSeconds < 60) return "방금 전";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}분 전`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}시간 전`;
  
  const year = postDate.getFullYear();
  const month = String(postDate.getMonth() + 1).padStart(2, '0');
  const day = String(postDate.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
};

// ▼▼▼ SearchResultItem 컴포넌트에 전공(major) 표시를 추가합니다. ▼▼▼
const SearchResultItem: React.FC<{ post: Post }> = ({ post }) => (
  <Link href={`/post/${post.id}`} className="block p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
    <div className="flex items-center gap-2">
      <span className="bg-gray-200 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full dark:bg-gray-700 dark:text-gray-300">
        {post.tag}
      </span>
      {post.isSolved && (
        <span className="flex items-center gap-1 text-xs font-semibold text-green-600 dark:text-green-400">
          <BsCheckCircleFill /> 해결됨
        </span>
      )}
    </div>
    <h3 className="font-bold text-lg mt-2 text-gray-900 dark:text-gray-100">{post.title}</h3>
    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 truncate">
      {/* HTML 태그 제거 (간단 버전) */}
      {post.text.replace(/<[^>]*>?/gm, '')}
    </p>
    <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
      <span>{post.author}</span>
      {/* ▼▼▼ 전공 표시 ▼▼▼ */}
      <span className="ml-1">({post.major})</span>
      <span className="mx-1">·</span>
      <span>{formatRelativeTime(post.createdAt)}</span>
    </div>
  </Link>
);


export default function SearchPage() {
  const { posts } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [query, setQuery] = useState(""); // 실제 검색 실행어

  const filteredPosts = useMemo(() => {
    if (!query) {
      return []; // 검색어가 없으면 결과 없음
    }
    
    const lowerCaseQuery = query.toLowerCase();
    
    return posts.filter(post => 
      !post.isHidden && ( // 숨김 처리된 글 제외
        post.title.toLowerCase().includes(lowerCaseQuery) ||
        post.text.toLowerCase().includes(lowerCaseQuery) ||
        post.author.toLowerCase().includes(lowerCaseQuery) ||
        post.tag.toLowerCase().includes(lowerCaseQuery) ||
        post.major.toLowerCase().includes(lowerCaseQuery) // 전공도 검색 대상에 포함
      )
    );
  }, [posts, query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(searchTerm); // 검색어 확정
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto w-full">
        {/* 검색 바 */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="제목, 내용, 작성자, 태그, 전공 검색..."
              className="w-full p-4 pl-12 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>
          <button type="submit" className="hidden">검색</button>
        </form>

        {/* 검색 결과 */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {query ? `"${query}" 검색 결과` : "검색"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {query ? `${filteredPosts.length}개의 결과를 찾았습니다.` : "검색어를 입력해주세요."}
            </p>
          </div>
          
          <div>
            {query && filteredPosts.length > 0 ? (
              filteredPosts.map(post => <SearchResultItem key={post.id} post={post} />)
            ) : (
              <li className="py-10 px-4 text-center text-gray-500 italic list-none">
                {query ? "검색 결과가 없습니다." : "검색어를 입력하고 Enter를 누르세요."}
              </li>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
