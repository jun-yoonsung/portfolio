// src/routes/home.jsx
import styled from "styled-components";
import { useRef } from "react";
import PostTweetForm from "../components/post-tweet-form";
import Timeline from "../components/timeline";

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
`;

export default function Home() {
  const timelineRef = useRef(null);

  const handlePostComplete = () => {
    if (timelineRef.current) {
      timelineRef.current(); // ✅ 트윗 등록 후 갱신
    }
  };

  return (
    <Wrapper>
      <PostTweetForm onPostComplete={handlePostComplete} />
      <Timeline fetchRef={timelineRef} />
    </Wrapper>
  );
}
