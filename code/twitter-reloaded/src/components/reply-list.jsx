// src/components/reply-list.jsx
import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import styled from "styled-components";
import { db } from "../firebase";
import Comment from "./comment";

const List = styled.div`
margin-top: 8px;
padding-left: 20px;
border-left: 2px solid ${({ theme }) => theme.border};  // ✅ 수정된 부분
`;

export default function ReplyList({ tweetId, commentId }) {
const [replies, setReplies] = useState([]);

useEffect(() => {
    if (!tweetId || !commentId) return;

    const q = query(
    collection(db, "tweets", tweetId, "comments", commentId, "replies"),
    orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
    const newReplies = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
    setReplies(newReplies);
    });

    return () => unsubscribe();
}, [tweetId, commentId]);

if (!tweetId || !commentId) return null;

return (
    <List>
    {replies.map((reply) => (
        <Comment
        key={reply.id}
        {...reply}
        tweetId={tweetId}
          isReply={true} // ✅ 대댓글임을 명시
        />
    ))}
    </List>
);
}
