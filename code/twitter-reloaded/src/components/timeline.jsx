// src/components/timeline.jsx
import { useEffect, useState } from "react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import Tweet from "./tweet";

export default function Timeline({ fetchRef }) {
  const [tweets, setTweets] = useState([]);

  // 🔄 트윗 목록 가져오는 함수
  const fetchInitialTweets = async () => {
    const tweetQuery = query(
      collection(db, "tweets"),
      orderBy("createdAt", "desc"),
      limit(25)
    );
    const snapshot = await getDocs(tweetQuery);
    const tweetList = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setTweets(tweetList);
  };

  // ✅ 외부 ref에서 fetch 함수 호출할 수 있도록 연결
  useEffect(() => {
    fetchInitialTweets();
    if (fetchRef) {
      fetchRef.current = fetchInitialTweets;
    }
  }, []);

  return (
    <div>
      {tweets.map((tweet) => (
        <Tweet
          key={tweet.id}
          {...tweet}
          onTweetUpdated={fetchInitialTweets}
          onTweetDeleted={fetchInitialTweets}
        />
      ))}
    </div>
  );
}
