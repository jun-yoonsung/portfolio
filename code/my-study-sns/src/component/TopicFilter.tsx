"use client";

import { useState } from "react";

interface TopicFilterProps {
  activeTopic: string;
  setActiveTopic: (topic: string) => void;
}

const topics = ["전체", "React", "Next.js", "Python", "자료구조", "알고리즘", "CS", "기타"];

export default function TopicFilter({ activeTopic, setActiveTopic }: TopicFilterProps) {
  const handleTopicClick = (topic: string) => {
    setActiveTopic(topic);
  };

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      {/* ▼▼▼ 이 div의 여백(padding) 클래스를 수정했습니다. ▼▼▼ */}
      <div className="max-w-screen-xl mx-auto px-6 py-4">
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => handleTopicClick(topic)}
              className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-colors duration-200
                ${activeTopic === topic
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                }`
              }
            >
              {topic}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}