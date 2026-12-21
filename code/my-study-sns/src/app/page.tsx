"use client";

import MainLayout from "@/component/MainLayout";
import Timeline from "@/component/Timeline";
import TopicFilter from "@/component/TopicFilter";
import KnowledgeCards from "@/component/KnowledgeCards";
import { useState } from "react";

export default function Home() {
  const [selectedTopic, setSelectedTopic] = useState("전체");

  return (
    <MainLayout>
      {/* ▼▼▼ 이 div가 전체 콘텐츠의 너비와 중앙 정렬, 상하 간격을 제어합니다. ▼▼▼ */}
      <div className="max-w-screen-xl mx-auto w-full space-y-8 py-8 px-4">
        <KnowledgeCards />
        <TopicFilter activeTopic={selectedTopic} setActiveTopic={setSelectedTopic} />
        <Timeline selectedTopic={selectedTopic} />
      </div>
    </MainLayout>
  );
}