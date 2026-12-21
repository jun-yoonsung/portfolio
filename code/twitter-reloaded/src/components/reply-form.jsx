// src/components/reply-form.jsx
import { useState } from "react";
import styled from "styled-components";
import { auth, db } from "../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
    padding-left: 20px;
`;

const TextArea = styled.textarea`
    resize: none;
    padding: 8px;
    border-radius: 8px;
    font-size: 14px;
    border: 1px solid #ccc;
`;

const SubmitButton = styled.button`
    align-self: flex-end;
    background-color: #1d9bf0;
    color: white;
    border: none;
    padding: 6px 10px;
    border-radius: 8px;
    font-weight: bold;
    cursor: pointer;
    &:hover {
        opacity: 0.9;
    }
`;

export default function ReplyForm({ tweetId, commentId }) {
const [reply, setReply] = useState("");
const [loading, setLoading] = useState(false);

const onSubmit = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || reply.trim() === "" || loading || !tweetId || !commentId) return;

    setLoading(true);
    try {
        await addDoc(
        collection(db, "tweets", tweetId, "comments", commentId, "replies"),
        {
            text: reply,
            username: user.displayName || "Anonymous",
            userId: user.uid,
            createdAt: serverTimestamp(),
        }
        );
    setReply("");
    } catch (e) {
        console.log("대댓글 업로드 실패:", e);
    } finally {
        setLoading(false);
    }
};

if (!tweetId || !commentId) return null; // ✅ 예외 방지

return (
    <Form onSubmit={onSubmit}>
    <TextArea
        rows={2}
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        placeholder="답글을 입력하세요..."
    />
    <SubmitButton type="submit">
        {loading ? "작성 중..." : "답글 작성"}
    </SubmitButton>
    </Form>
);
}
