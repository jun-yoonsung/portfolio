"use client";

import { useAuth, Post } from "@/contexts/AuthContext";
import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BsHandThumbsUpFill } from "react-icons/bs";

// ▼▼▼ 날짜를 상대 시간으로 변환하는 함수 ▼▼▼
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

// --- 개별 포스트 UI 컴포넌트 ---
const PostItem: React.FC<{ post: Post }> = ({ post }) => {
  if (post.isHidden) {
    return ( <li className="py-3 px-4 text-sm text-gray-400 italic dark:text-gray-500"> 사용자들의 신고로 숨김 처리된 게시물입니다. </li> );
  }

  return (
    <li className="py-3 px-4">
      <div className="flex items-start justify-between gap-4">
        {/* 왼쪽: 제목, 작성자, 시간 */}
        <div className="flex-1 overflow-hidden min-w-0">
          <Link href={`/post/${post.id}`} className="text-base font-medium text-gray-800 dark:text-gray-200 hover:underline block truncate">
            {post.title}
          </Link>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span>{post.author}</span>
            <span className="ml-1">({post.major})</span>
            <span className="mx-1">·</span>
            <span>{formatRelativeTime(post.createdAt)}</span>
          </div>
        </div>
        {/* 오른쪽: 해결됨, 태그, 점수 */}
        <div className="flex items-center gap-3 flex-shrink-0 mt-0.5">
          {post.isSolved && ( <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-0.5 rounded-full dark:bg-green-900 dark:text-green-300"> 해결됨 </span> )}
          <span className="bg-gray-200 text-gray-600 text-xs font-semibold px-2 py-1 rounded-full dark:bg-gray-700 dark:text-gray-300"> {post.tag} </span>
          <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400"> <BsHandThumbsUpFill className="w-4 h-4 text-blue-500 dark:text-blue-400" /> <span className="font-bold w-6 text-right">{post.usefulScore.toFixed(1)}</span> </div>
        </div>
      </div>
    </li>
  );
};

// --- 게시판 섹션 UI 컴포넌트 ---
const BoardSection: React.FC<{
  title: string;
  posts: Post[];
  sortBy: 'latest' | 'useful';
  onSortChange: (sortBy: 'latest' | 'useful') => void;
}> = ({ title, posts, sortBy, onSortChange }) => {
  const router = useRouter();
  
  const SortButtons = ( <div className="flex items-center text-xs space-x-2"> <button onClick={() => onSortChange('latest')} className={sortBy === 'latest' ? 'font-bold text-blue-600' : 'text-gray-500 dark:text-gray-400'}>최신순</button> <span className="text-gray-300 dark:text-gray-600">|</span> <button onClick={() => onSortChange('useful')} className={sortBy === 'useful' ? 'font-bold text-blue-600' : 'text-gray-500 dark:text-gray-400'}>유용순</button> </div> );

  // ▼▼▼ 에러가 발생했던 'boardLink' 변수 정의를 여기에 추가합니다. ▼▼▼
  const boardLink = title === "최신 게시글" ? "/board/all" : `/board/${encodeURIComponent(title)}`;

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg">
      <div className="flex justify-between items-center gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-4">
            <h2 className="font-bold text-gray-800 dark:text-gray-100 flex-shrink-0">{title}</h2>
            {SortButtons}
        </div>
        <Link href={boardLink} className="text-xs text-gray-500 dark:text-gray-400 hover:underline flex-shrink-0">
          + 더보기
        </Link>
      </div>
      <ul className="divide-y divide-gray-200 dark:divide-gray-700">
        {posts.length > 0 ? ( posts.slice(0, 5).map(post => ( <PostItem key={post.id} post={post} /> )) ) : ( <li className="py-3 px-4 text-sm text-gray-400 italic dark:text-gray-500">게시글이 없습니다.</li> )}
      </ul>
    </div>
  );
};

// --- 메인 타임라인 컴포넌트 ---
export default function Timeline({ selectedTopic }: { selectedTopic: string }) {
  const { posts } = useAuth();
  const [sortOrders, setSortOrders] = useState({ latest: 'latest' as 'latest' | 'useful', freeBoard: 'latest' as 'latest' | 'useful', qaBoard: 'latest' as 'latest' | 'useful', studyNote: 'latest' as 'latest' | 'useful', });
  const handleSortChange = (boardKey: keyof typeof sortOrders, sortBy: 'latest' | 'useful') => { setSortOrders(prev => ({ ...prev, [boardKey]: sortBy })); };
  const filteredPosts = selectedTopic === "전체" ? posts : posts.filter(post => post.tag === selectedTopic);
  const sortPosts = (postsToSort: Post[], sortBy: 'latest' | 'useful') => { return [...postsToSort].sort((a, b) => { if (sortBy === 'useful') return b.usefulScore - a.usefulScore; const dateA = new Date(a.createdAt).getTime(); const dateB = new Date(b.createdAt).getTime(); return dateB - dateA; }); };
  const latestSorted = sortPosts(filteredPosts, sortOrders.latest);
  const freeBoardSorted = sortPosts(filteredPosts.filter(p => p.board === '자유게시판'), sortOrders.freeBoard);
  const qaBoardSorted = sortPosts(filteredPosts.filter(p => p.board === '질문/답변'), sortOrders.qaBoard);
  const studyNoteSorted = sortPosts(filteredPosts.filter(p => p.board === '스터디 노트'), sortOrders.studyNote);

  return (
    <div className="p-2 sm:p-0">
      <div className="space-y-8">
        <BoardSection title="최신 게시글" posts={latestSorted} sortBy={sortOrders.latest} onSortChange={(sort) => handleSortChange('latest', sort)} />
        <BoardSection title="자유게시판" posts={freeBoardSorted} sortBy={sortOrders.freeBoard} onSortChange={(sort) => handleSortChange('freeBoard', sort)} />
        <BoardSection title="질문/답변" posts={qaBoardSorted} sortBy={sortOrders.qaBoard} onSortChange={(sort) => handleSortChange('qaBoard', sort)} />
        <BoardSection title="스터디 노트" posts={studyNoteSorted} sortBy={sortOrders.studyNote} onSortChange={(sort) => handleSortChange('studyNote', sort)} />
      </div>
    </div>
  );
}