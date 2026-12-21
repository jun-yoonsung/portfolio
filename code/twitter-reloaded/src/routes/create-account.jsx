// src/routes/create-account.jsx
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { useState } from "react";
import { auth } from "../firebase";
import { Link, useNavigate } from "react-router-dom";
import { FirebaseError } from "firebase/app";
import {
  Error,
  Form,
  Input,
  Switcher,
  Wrapper,
} from "../components/auth-components";
import GithubButton from "../components/github-btn";
import styled from "styled-components";

const Title = styled.h1`
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 20px;
  white-space: nowrap;
`;

export default function CreateAccount() {
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name === "name") setName(value);
    else if (name === "email") setEmail(value);
    else if (name === "password") setPassword(value);
  };

  const handleFirebaseError = (code) => {
    switch (code) {
      case "auth/invalid-email":
        alert("⚠️ 유효하지 않은 이메일 형식입니다.");
        break;
      case "auth/email-already-in-use":
        alert("⚠️ 이미 사용 중인 이메일입니다.");
        break;
      case "auth/weak-password":
        alert("⚠️ 비밀번호는 6자 이상이어야 합니다.");
        break;
      default:
        alert("⚠️ 계정 생성 중 오류가 발생했습니다.");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (isLoading || !name || !email || !password) return;

    try {
      setLoading(true);
      const credentials = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credentials.user, { displayName: name });
      navigate("/login"); // ✅ 로그인 화면으로 이동
    } catch (e) {
      if (e instanceof FirebaseError) {
        handleFirebaseError(e.code);
        setError(e.message);
      } else {
        alert("⚠️ 알 수 없는 오류가 발생했습니다.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Wrapper>
      <Title>Join Coding Book</Title>
      <Form onSubmit={onSubmit}>
        <Input name="name" value={name} onChange={onChange} placeholder="Name" type="text" required />
        <Input name="email" value={email} onChange={onChange} placeholder="Email" type="email" required />
        <Input name="password" value={password} onChange={onChange} placeholder="Password" type="password" required />
        <Input type="submit" value={isLoading ? "Loading..." : "계정 생성"} />
      </Form>
      {error && <Error>{error}</Error>}
      <GithubButton />
      <Switcher>
        계정을 이미 가지고 계신가요? <Link to="/login">로그인 →</Link>
      </Switcher>
    </Wrapper>
  );
}
