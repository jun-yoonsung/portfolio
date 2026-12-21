// src/pages/Profile.jsx
import { styled } from "styled-components";
import { auth, db, storage } from "../firebase";
import { useEffect, useState } from "react";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { updateProfile } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import Tweet from "../components/tweet";

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 20px;
`;

const AvatarUpload = styled.label`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #1d9bf0;
  overflow: hidden;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const AvatarImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const AvatarInput = styled.input`
  display: none;
`;

const Name = styled.span`
  font-size: 22px;
  font-weight: bold;
`;

const Tweets = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
`;

const ProfileSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 100%;
`;

const Input = styled.input`
  width: 90%;
  max-width: 500px;
  padding: 10px;
  font-size: 14px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
`;

const SaveButton = styled.button`
  padding: 10px 0;
  width: 90%;
  max-width: 500px;
  background-color: #1d9bf0;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 10px;
  font-size: 14px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 10px;
  box-sizing: border-box;
`;

export default function Profile() {
  const [user, setUser] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [tweets, setTweets] = useState([]);
  const [filteredTweets, setFilteredTweets] = useState([]);
  const [search, setSearch] = useState("");

  const [bio, setBio] = useState("");
  const [frontendSkills, setFrontendSkills] = useState("");
  const [backendSkills, setBackendSkills] = useState("");
  const [showSaveButton, setShowSaveButton] = useState(false);

  useEffect(() => {
    const current = auth.currentUser;
    if (current) {
      setUser(current);
      setAvatar(current.photoURL);
    }
  }, []);

  const fetchTweets = async () => {
    if (!user) return;

    const tweetQuery = query(
      collection(db, "tweets"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(25)
    );

    const snapshot = await getDocs(tweetQuery);
    const tweetList = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setTweets(tweetList);
    setFilteredTweets(tweetList);
  };

  const fetchUserProfile = async () => {
    if (!user) return;
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      setBio(data.bio || "");
      setFrontendSkills(data.frontendSkills || "🖥️ ");
      setBackendSkills(data.backendSkills || "🗄️ ");
    } else {
      setFrontendSkills("🖥️ ");
      setBackendSkills("🗄️ ");
    }
  };

  const saveProfile = async () => {
    if (!user) return;
    await setDoc(
      doc(db, "users", user.uid),
      { bio, frontendSkills, backendSkills },
      { merge: true }
    );
    alert("✅ 프로필이 저장되었습니다!");
    setShowSaveButton(false);
  };

  const onAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;

    const locationRef = ref(storage, `avatars/${user.uid}`);
    const result = await uploadBytes(locationRef, file);
    const avatarUrl = await getDownloadURL(result.ref);
    setAvatar(avatarUrl);
    await updateProfile(user, { photoURL: avatarUrl });
  };

  const ensurePrefix = (value, emoji) => {
    return value.startsWith(emoji) ? value : `${emoji} ${value}`;
  };

  const handleFrontendChange = (e) => {
    const value = e.target.value.replace(/^🖥️\s*/, "");
    setFrontendSkills(ensurePrefix(value, "🖥️"));
    setShowSaveButton(true);
  };

  const handleBackendChange = (e) => {
    const value = e.target.value.replace(/^🗄️\s*/, "");
    setBackendSkills(ensurePrefix(value, "🗄️"));
    setShowSaveButton(true);
  };

  const handleSearchChange = (e) => {
    const keyword = e.target.value;
    setSearch(keyword);
    const filtered = tweets.filter((tweet) =>
      tweet.tweet?.toLowerCase().includes(keyword.toLowerCase())
    );
    setFilteredTweets(filtered);
  };

  useEffect(() => {
    if (user) {
      fetchTweets();
      fetchUserProfile();
    }
  }, [user]);

  return (
    <Wrapper>
      <AvatarUpload htmlFor="avatar">
        {avatar ? (
          <AvatarImg src={avatar} alt="avatar" />
        ) : (
          <svg fill="white" viewBox="0 0 20 20">
            <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
          </svg>
        )}
      </AvatarUpload>
      <AvatarInput
        id="avatar"
        type="file"
        accept="image/*"
        onChange={onAvatarChange}
      />
      <Name>{user?.displayName ?? "Anonymous"}</Name>

      <ProfileSection>
        <Input
          value={frontendSkills}
          onChange={handleFrontendChange}
          placeholder="🖥️ 프론트엔드 기술"
        />
        <Input
          value={backendSkills}
          onChange={handleBackendChange}
          placeholder="🗄️ 백엔드 기술"
        />
        {showSaveButton && <SaveButton onClick={saveProfile}>저장</SaveButton>}
      </ProfileSection>

      <Tweets>
        <h2 style={{ marginBottom: "10px" }}>📝 내가 쓴 게시물</h2>
        <SearchInput
          type="text"
          placeholder="🔍 게시물 검색..."
          value={search}
          onChange={handleSearchChange}
        />
        {filteredTweets.length === 0 ? (
          <p>아직 작성한 게시물이 없습니다.</p>
        ) : (
          filteredTweets.map((tweet) => <Tweet key={tweet.id} {...tweet} />)
        )}
      </Tweets>
    </Wrapper>
  );
}
