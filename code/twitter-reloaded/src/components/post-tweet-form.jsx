import { addDoc, collection, updateDoc, serverTimestamp } from "firebase/firestore";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { auth, db, storage } from "../firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

// 스타일 정의
const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const TextArea = styled.textarea`
  border: 2px solid ${({ theme }) => theme.border};
  padding: 20px;
  border-radius: 20px;
  font-size: 16px;
  color: ${({ theme }) => theme.text};
  background-color: ${({ theme }) => theme.inputBackground};
  width: 100%;
  resize: none;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
  &::placeholder {
    font-size: 16px;
    color: ${({ theme }) => theme.text};
  }
  &:focus {
    outline: none;
    border-color: #1d9bf0;
  }
`;

const AttachFileButton = styled.label`
  padding: 10px 0px;
  color: #1d9bf0;
  text-align: center;
  border-radius: 20px;
  border: 1px solid #1d9bf0;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
`;

const AttachFileInput = styled.input`
  display: none;
`;

const SubmitBtn = styled.input`
  background-color: ${({ theme }) => theme.button};
  color: white;
  border: none;
  padding: 10px 0px;
  border-radius: 20px;
  font-size: 16px;
  cursor: pointer;
  &:hover,
  &:active {
    opacity: 0.9;
  }
`;

export default function PostTweetForm({ onPostComplete }) {
  const [isLoading, setLoading] = useState(false);
  const [tweet, setTweet] = useState("");
  const [files, setFiles] = useState([]);
  const [attachment, setAttachment] = useState(null);
  const [user, setUser] = useState(null);
  const [submitStatus, setSubmitStatus] = useState("ready"); // ready | uploading | success

  useEffect(() => {
    setUser(auth.currentUser);
  }, []);

  const onChange = (e) => {
    setTweet(e.target.value);
    if (submitStatus === "success") {
      setSubmitStatus("ready"); // 입력 시작하면 다시 초기 상태로
    }
  };

  const onFileChange = (e) => {
    const { files } = e.target;
    if (files && files.length > 0) {
      const validFiles = Array.from(files).filter((file) => file.size >= 1024);
      if (validFiles.length !== files.length) {
        alert("⚠️ 너무 작은 이미지 파일은 제외되었습니다.");
      }
      setFiles(validFiles);
    }
  };

  const onAttachmentChange = (e) => {
    const { files } = e.target;
    if (files && files.length === 1) {
      setAttachment(files[0]);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!user || isLoading || tweet.trim() === "" || tweet.length > 180) {
      alert("⚠️ 트윗을 작성하거나 로그인 상태를 확인해주세요.");
      return;
    }

    try {
      setLoading(true);
      setSubmitStatus("uploading");

      const docRef = await addDoc(collection(db, "tweets"), {
        tweet: tweet.trim(),
        createdAt: serverTimestamp(),
        username: user.displayName || "Anonymous",
        userId: user.uid,
      });

      if (files.length > 0) {
        const photoUrls = [];
        for (let i = 0; i < files.length; i++) {
          const imageRef = ref(
            storage,
            `tweets/${user.uid}-${user.displayName}/${docRef.id}-image-${i}`
          );
          const result = await uploadBytes(imageRef, files[i]);
          const url = await getDownloadURL(result.ref);
          photoUrls.push(url);
        }
        await updateDoc(docRef, { photos: photoUrls });
      }

      if (attachment) {
        const fileRef = ref(
          storage,
          `tweets/${user.uid}-${user.displayName}/${docRef.id}-file`
        );
        const result = await uploadBytes(fileRef, attachment);
        const url = await getDownloadURL(result.ref);
        await updateDoc(docRef, {
          attachmentUrl: url,
          attachmentName: attachment.name,
        });
      }

      setTweet("");
      setFiles([]);
      setAttachment(null);
      setSubmitStatus("success"); // 전송 완료 상태
      if (onPostComplete) onPostComplete();
    } catch (error) {
      console.error("❌ 트윗 업로드 실패:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSubmitButtonText = () => {
    if (isLoading || submitStatus === "uploading") return "Uploading...";
    if (submitStatus === "success") return "✅ 게시물 공유 완료";
    return "게시물 공유";
  };

  return (
    <Form onSubmit={onSubmit}>
      <TextArea
        required
        rows={5}
        maxLength={180}
        onChange={onChange}
        value={tweet}
        placeholder="게시물 작성!!"
      />
      <AttachFileButton htmlFor="file">
        {files.length > 0 ? `사진 ${files.length}장 추가 ✅` : "사진 추가"}
      </AttachFileButton>
      <AttachFileInput
        onChange={onFileChange}
        type="file"
        id="file"
        accept="image/*"
        multiple
      />
      <AttachFileButton htmlFor="attachment">
        {attachment ? "파일 추가 ✅" : "파일 추가"}
      </AttachFileButton>
      <AttachFileInput
        onChange={onAttachmentChange}
        type="file"
        id="attachment"
      />
      <SubmitBtn type="submit" value={getSubmitButtonText()} />
    </Form>
  );
}
