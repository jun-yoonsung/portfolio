import styled from "styled-components";
import { useState } from "react";
import { auth, db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 10px;
`;

const TextArea = styled.textarea`
    resize: none;
    padding: 10px;
    border-radius: 10px;
    border: 1px solid #ccc;
    font-size: 14px;
`;

const SubmitButton = styled.button`
    align-self: flex-end;
    background-color: #1d9bf0;
    color: white;
    border: none;
    padding: 8px 12px;
    border-radius: 10px;
    font-weight: bold;
    cursor: pointer;
    &:hover {
    opacity: 0.9;
    }
`;

export default function CommentForm({ tweetId, onCommentAdded }) {
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);

    const onSubmit = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || comment.trim() === "" || loading) return;

    setLoading(true);
    try {
        await addDoc(collection(db, "tweets", tweetId, "comments"), {
        text: comment,
        username: user.displayName || "Anonymous",
        userId: user.uid,
        createdAt: serverTimestamp(),
        });
    setComment("");
      if (onCommentAdded) onCommentAdded(); // 댓글 새로고침 트리거
    } catch (e) {
        console.log("댓글 업로드 실패:", e);
    } finally {
        setLoading(false);
    }
};

return (
    <Form onSubmit={onSubmit}>
        <TextArea
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="댓글을 입력하세요..."
        />
    <SubmitButton type="submit">
        {loading ? "업로드 중..." : "댓글 작성"}
    </SubmitButton>
    </Form>
);
}
