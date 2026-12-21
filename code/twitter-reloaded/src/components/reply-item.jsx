import { useState } from "react";
import styled from "styled-components";
import { auth, db } from "../firebase";
import { doc, deleteDoc, updateDoc } from "firebase/firestore";
import dayjs from "../lib/dayjs";

const Wrapper = styled.div`
    margin-bottom: 10px;
    padding: 10px;
    border-radius: 10px;
    background-color: rgba(255, 255, 255, 0.04);
`;

const Info = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
`;

const Username = styled.span`
    font-weight: bold;
`;

const TimeStamp = styled.span`
    font-size: 12px;
    color: #aaa;
`;

const Text = styled.p`
    margin-top: 5px;
    font-size: 15px;
`;

const ButtonGroup = styled.div`
    margin-top: 8px;
    display: flex;
    gap: 10px;
`;

const Button = styled.button`
    font-size: 12px;
    border: none;
    background-color: ${(props) => props.bg || "#1d9bf0"};
    color: white;
    padding: 4px 8px;
    border-radius: 6px;
    cursor: pointer;
`;

const TextArea = styled.textarea`
    width: 100%;
    margin-top: 6px;
    padding: 6px;
    border-radius: 6px;
    font-size: 14px;
    resize: none;
`;

export default function ReplyItem({ tweetId, commentId, id, username, userId, text, createdAt }) {
const [isEditing, setIsEditing] = useState(false);
const [newText, setNewText] = useState(text);
const currentUser = auth.currentUser;

const handleDelete = async () => {
    const ok = confirm("정말 삭제하시겠습니까?");
    if (!ok || currentUser?.uid !== userId) return;

    try {
        await deleteDoc(doc(db, "tweets", tweetId, "comments", commentId, "replies", id));
    } catch (e) {
        console.error("삭제 실패:", e);
    }
};

const handleEdit = async () => {
    try {
        await updateDoc(doc(db, "tweets", tweetId, "comments", commentId, "replies", id), {
        text: newText,
    });
    setIsEditing(false);
    } catch (e) {
        console.error("수정 실패:", e);
    }
};

const posted = dayjs.unix(createdAt?.seconds || 0);
const now = dayjs();
const diffDays = now.diff(posted, "day");
const timeStr = diffDays >= 7 ? posted.format("YYYY.MM.DD") : posted.fromNow();

return (
    <Wrapper>
        <Info>
        <Username>{username}</Username>
        <TimeStamp>{timeStr}</TimeStamp>
        </Info>
        {isEditing ? (
        <>
            <TextArea
                rows={2}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
            />
            <ButtonGroup>
                <Button onClick={handleEdit}>저장</Button>
                <Button bg="gray" onClick={() => setIsEditing(false)}>
                취소
                </Button>
            </ButtonGroup>
            </>
        ) : (
            <>
            <Text>{text}</Text>
            {currentUser?.uid === userId && (
            <ButtonGroup>
                <Button onClick={() => setIsEditing(true)}>수정</Button>
                <Button bg="tomato" onClick={handleDelete}>
                    삭제
                </Button>
            </ButtonGroup>
            )}
            </>
        )}
    </Wrapper>
);
}
