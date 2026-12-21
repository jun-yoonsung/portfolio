import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { db } from "../firebase";
import Comment from "./comment";

const ListWrapper = styled.div`
    margin-top: 15px;
    padding-left: 10px;
    border-left: 2px solid ${({ theme }) => theme.border};
`;

export default function CommentList({ tweetId }) {
const [comments, setComments] = useState([]);

useEffect(() => {
    const q = query(
    collection(db, "tweets", tweetId, "comments"),
    orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
    const newComments = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
    setComments(newComments);
    });

    return () => unsubscribe();
}, [tweetId]);

return (
    <ListWrapper>
        {comments.map((comment) => (
        <Comment
            key={comment.id}
            id={comment.id}          // 댓글 ID 전달
            tweetId={tweetId}        // 트윗 ID 전달
            isReply={false}          // ✅ 일반 댓글임을 명시
            {...comment}             // username, text, createdAt 등 그대로
        />
        ))}
    </ListWrapper>
);
}
