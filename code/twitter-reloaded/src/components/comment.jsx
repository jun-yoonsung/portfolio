import styled from "styled-components";
import { useState } from "react";
import { auth, db } from "../firebase";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import dayjs from "../lib/dayjs";
import ReplyList from "./reply-list";
import ReplyForm from "./reply-form";

const Wrapper = styled.div`
    margin-bottom: 12px;
    padding: 10px;
    border-radius: 10px;
    background-color: rgba(255, 255, 255, 0.05);
`;

const Info = styled.div`
    display: flex;
    justify-content: space-between;
`;

const Username = styled.span`
    font-weight: 600;
    font-size: 14px;
`;

const TimeStamp = styled.span`
    font-size: 12px;
    color: #ccc;
`;

const Text = styled.p`
    margin-top: 5px;
    font-size: 15px;
`;

const EditInput = styled.textarea`
    margin-top: 5px;
    width: 100%;
    font-size: 15px;
    padding: 6px;
    border-radius: 8px;
`;

const ButtonRow = styled.div`
    margin-top: 6px;
    display: flex;
    gap: 6px;
`;

const Button = styled.button`
    font-size: 12px;
    padding: 5px 10px;
    border-radius: 8px;
    font-weight: bold;
    cursor: pointer;
    border: none;
    color: white;
`;

const EditBtn = styled(Button)`
    background-color: #1d9bf0;
`;

const DeleteBtn = styled(Button)`
    background-color: tomato;
`;

const ReplyToggleBtn = styled(Button)`
    background-color: #444;
`;

export default function Comment({ tweetId, id, username, text, createdAt, userId }) {
const user = auth.currentUser;
const [isEditing, setIsEditing] = useState(false);
const [showReplyForm, setShowReplyForm] = useState(false);
const [editText, setEditText] = useState(text);

const timeString = createdAt?.seconds
    ? dayjs().diff(dayjs.unix(createdAt.seconds), "day") >= 7
    ? dayjs.unix(createdAt.seconds).format("YYYY.MM.DD")
    : dayjs.unix(createdAt.seconds).fromNow()
: "";

const handleDelete = async () => {
    const ok = confirm("댓글을 삭제하시겠습니까?");
    if (!ok || user?.uid !== userId) return;

    await deleteDoc(doc(db, "tweets", tweetId, "comments", id));
};

const handleEdit = async () => {
    if (editText.trim() === "") return;

    await updateDoc(doc(db, "tweets", tweetId, "comments", id), {
    text: editText,
    });
    setIsEditing(false);
};

return (
    <Wrapper>
        <Info>
        <Username>{username}</Username>
        <TimeStamp>{timeString}</TimeStamp>
        </Info>

        {isEditing ? (
        <>
            <EditInput value={editText} onChange={(e) => setEditText(e.target.value)} />
            <ButtonRow>
            <EditBtn onClick={handleEdit}>수정 완료</EditBtn>
            <DeleteBtn onClick={() => setIsEditing(false)}>취소</DeleteBtn>
            </ButtonRow>
        </>
        ) : (
        <>
            <Text>{text}</Text>

            {user?.uid === userId && (
            <ButtonRow>
                <EditBtn onClick={() => setIsEditing(true)}>수정</EditBtn>
                <DeleteBtn onClick={handleDelete}>삭제</DeleteBtn>
                <ReplyToggleBtn onClick={() => setShowReplyForm(!showReplyForm)}>
                {showReplyForm ? "답글 닫기" : "답글 달기"}
                </ReplyToggleBtn>
            </ButtonRow>
            )}

          {/* 대댓글 입력창 & 리스트 */}
            {showReplyForm && (
            <>
                <ReplyForm tweetId={tweetId} commentId={id} />
                <ReplyList tweetId={tweetId} commentId={id} />
            </>
            )}
        </>
        )}
    </Wrapper>
);
}
