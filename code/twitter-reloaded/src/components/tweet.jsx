// src/components/tweet.jsx
import styled from "styled-components";
import { auth, db, storage } from "../firebase";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { deleteObject, ref, getDownloadURL, uploadBytes } from "firebase/storage";
import { useState } from "react";
import dayjs from "../lib/dayjs";
import CommentForm from "./comment-form";
import CommentList from "./comment-list";

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  padding: 20px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 15px;
  margin-bottom: 20px;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const PhotoGroup = styled.div`
  display: flex;
  flex-direction: row;
  gap: 10px;
  flex-wrap: wrap;
`;

const Photo = styled.img`
  width: 100px;
  height: 100px;
  border-radius: 15px;
  object-fit: cover;
`;

const Username = styled.span`
  font-weight: 600;
  font-size: 15px;
`;

const TimeStamp = styled.span`
  font-size: 13px;
  color: #aaa;
`;

const Payload = styled.p`
  margin: 10px 0px;
  font-size: 18px;
`;

const ModifyPayload = styled.textarea`
  width: 95%;
  margin: 5px 0;
  padding: 5px;
  font-size: 16px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 5px;
  background-color: ${({ theme }) => theme.inputBackground};
  color: ${({ theme }) => theme.text};
`;

const ModifyButton = styled.button`
  background-color: #1d9bf9;
  color: white;
  font-weight: 600;
  border: 0;
  font-size: 12px;
  padding: 5px 10px;
  border-radius: 5px;
  cursor: pointer;
`;

const DeleteButton = styled.button`
  background-color: tomato;
  color: white;
  font-weight: 600;
  border: 0;
  font-size: 12px;
  padding: 5px 10px;
  border-radius: 5px;
  cursor: pointer;
`;

const BottomButtons = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 10px;
`;

export default function Tweet({
  username,
  photos,
  tweet,
  userId,
  id,
  attachmentUrl,
  attachmentName,
  createdAt,
  onTweetUpdated,
  onTweetDeleted,
}) {
  const user = auth.currentUser;
  const [isEditing, setIsEditing] = useState(false);
  const [newTweet, setNewTweet] = useState(tweet);
  const [newPhoto, setNewPhoto] = useState(null);

  const onDelete = async () => {
    const ok = confirm("게시물을 삭제하시겠습니까?");
    if (!ok || user?.uid !== userId) return;
    try {
      await deleteDoc(doc(db, "tweets", id));
      if (Array.isArray(photos)) {
        for (let i = 0; i < photos.length; i++) {
          const photoRef = ref(storage, `tweets/${user.uid}-${user.displayName}/${id}-image-${i}`);
          await deleteObject(photoRef);
        }
      }
      if (onTweetDeleted) onTweetDeleted(); // ✅ 삭제 후 콜백
    } catch (e) {
      console.log(e);
    }
  };

  const onEdit = () => setIsEditing(true);
  const onChangeTweet = (e) => setNewTweet(e.target.value);
  const onChangePhoto = (e) => {
    const file = e.target.files[0];
    if (file) setNewPhoto(file);
  };

  const onSubmitEdit = async (e) => {
    e.preventDefault();
    const tweetDoc = doc(db, "tweets", id);
    try {
      await updateDoc(tweetDoc, { tweet: newTweet });
      if (newPhoto) {
        const photoRef = ref(storage, `tweets/${user.uid}/${id}`);
        await deleteObject(photoRef);
        const result = await uploadBytes(photoRef, newPhoto);
        const url = await getDownloadURL(result.ref);
        await updateDoc(tweetDoc, { photo: url });
      }
      if (onTweetUpdated) onTweetUpdated(); // ✅ 수정 후 콜백
    } catch (e) {
      console.log(e);
    } finally {
      setIsEditing(false);
      setNewPhoto(null);
    }
  };

  let timeString = "";
  if (createdAt?.seconds) {
    const now = dayjs();
    const posted = dayjs.unix(createdAt.seconds);
    const diffInDays = now.diff(posted, "day");
    timeString = diffInDays >= 7 ? posted.format("YYYY.MM.DD") : posted.fromNow();
  }

  return (
    <Wrapper>
      <Column>
        <Username>{username}</Username>
        {timeString && <TimeStamp>{timeString}</TimeStamp>}

        {isEditing ? (
          <form onSubmit={onSubmitEdit}>
            <ModifyPayload
              value={newTweet}
              onChange={onChangeTweet}
              maxLength={180}
            />
            <ModifyButton type="submit">수정 완료</ModifyButton>
          </form>
        ) : (
          <>
            <Payload>{tweet}</Payload>
            {attachmentUrl && (
              <a
                href={attachmentUrl}
                download={attachmentName || "첨부파일"}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "#1d9bf0",
                  textDecoration: "underline",
                  marginBottom: "10px",
                }}
              >
                📎 {attachmentName || "첨부 파일 보기"}
              </a>
            )}
            {Array.isArray(photos) && photos.length > 0 && (
              <PhotoGroup>
                {photos.map((url, i) => (
                  <Photo key={i} src={url} alt={`tweet-photo-${i}`} />
                ))}
              </PhotoGroup>
            )}
            {user?.uid === userId && (
              <BottomButtons>
                <ModifyButton onClick={onEdit}>수정</ModifyButton>
                <DeleteButton onClick={onDelete}>삭제</DeleteButton>
              </BottomButtons>
            )}
          </>
        )}

        <CommentForm tweetId={id} />
        <CommentList tweetId={id} />
      </Column>
    </Wrapper>
  );
}
